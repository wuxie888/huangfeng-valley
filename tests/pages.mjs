// Check the public site as an anonymous visitor, using only normal navigation.
// PAGES_URL can point at a static preview mounted under the same subdirectory.
import assert from 'node:assert/strict'
import { mkdirSync } from 'node:fs'
import { resolve } from 'node:path'
import { chromium, webkit } from 'playwright'
import { enterFromTitle } from './entry.mjs'

const engine = process.env.ENGINE === 'webkit' ? webkit : chromium
const files = process.env.PROOFS
const address = process.env.PAGES_URL || 'https://wuxie888.github.io/huangfeng-valley/'
if (!URL.canParse(address)) throw Error('PAGES_URL must be an absolute URL')
const site = new URL(address)
if (!/^https?:$/.test(site.protocol) || site.username || site.password || site.search || site.hash)
  throw Error('Use a public HTTP(S) directory URL without credentials, query or fragment')
if (!site.pathname.endsWith('/')) site.pathname += '/'
if (files) mkdirSync(files, { recursive: true })

const browser = await engine.launch(engine === webkit ? {} : { channel: 'chromium', args: ['--enable-gpu'] })
async function visit(touch) {
  const label = engine.name() + '-' + (touch ? 'touch' : 'desktop')
  const page = await browser.newPage({
    viewport: touch ? { width: 390, height: 844 } : { width: 1440, height: 810 },
    hasTouch: touch,
    isMobile: touch,
    reducedMotion: 'no-preference',
  })
  const errors = new Set()
  const loaded = new Set()
  const local = (url) => url.origin === site.origin && url.pathname.startsWith(site.pathname)
  // Keep paths, tokens, browser messages and hostnames out of CI logs.
  const describe = (url) => {
    if (!local(url)) return url.origin === site.origin ? 'outside site directory' : 'external origin'
    const dir = url.pathname.slice(site.pathname.length).split('/')[0]
    return ['assets', 'art', 'sound', 'fonts', 'hall'].includes(dir) ? dir + '/…' : 'site root'
  }
  const proof = async (name) => {
    if (files)
      await page.screenshot({ path: resolve(files, 'pages-' + label + '-' + name + '.jpg'), quality: 92 })
  }
  const hit = (selector) => (touch ? page.tap(selector) : page.click(selector))
  const title = async () => {
    await page.waitForSelector('#titleScreen #enterValley:enabled', { timeout: 90000 })
    await page.waitForSelector('#loading', { state: 'hidden' })
    assert.match(await page.title(), /黄枫谷/)
    assert.ok(await page.locator('#titleInk').evaluate((image) => image.complete && image.naturalWidth > 0))
  }
  const plate = (name) =>
    page.waitForFunction((prefix) => {
      const img = document.querySelector('#homeHall .hall-frame img')
      return img?.alt.startsWith(prefix) && img.complete && img.naturalWidth > 0
    }, name)
  let stage = 'navigation'
  try {
    await page.route(/^https?:/, (route) => {
      const url = new URL(route.request().url())
      if (local(url)) return route.continue()
      errors.add(describe(url))
      return route.abort()
    })
    page.on('response', (response) => {
      const url = new URL(response.url())
      if (!/^https?:$/.test(url.protocol)) return
      if (!local(url)) errors.add(describe(url))
      else if (response.status() >= 400) errors.add('HTTP ' + response.status() + ' ' + describe(url))
      else if (response.ok()) loaded.add(url.pathname.slice(site.pathname.length))
    })
    page.on('requestfailed', (request) => errors.add('request failed ' + describe(new URL(request.url()))))
    page.on('pageerror', () => errors.add('page script error'))
    page.on('console', (message) => {
      const text = message.text()
      if (/content security policy|securitypolicyviolation/i.test(text)) errors.add('CSP violation')
      else if (text.includes('无法载入音频')) errors.add('audio load failure')
      else if (message.type() === 'error') errors.add('browser console error')
    })
    await page.addInitScript(() => {
      document.addEventListener('securitypolicyviolation', () => console.warn('securitypolicyviolation'))
    })
    const index = await page.goto(site.href, { waitUntil: 'domcontentloaded', timeout: 90000 })
    assert.ok(index?.ok() && local(new URL(page.url())))
    assert.equal(page.url(), site.href)
    assert.equal(await page.locator('meta[name="referrer"]').getAttribute('content'), 'no-referrer')
    const policy = await page.locator('meta[http-equiv="Content-Security-Policy"]').getAttribute('content')
    assert.match(policy, /default-src 'none'/)
    assert.match(policy, /connect-src 'self'/)
    assert.doesNotMatch(policy, /unsafe-inline|unsafe-eval/)
    stage = 'title and WebGL'
    await title()
    const canvas = await page.waitForSelector('#land')
    assert.ok(
      await canvas.evaluate((el) => {
        const gl = el.getContext('webgl2')
        return gl && !gl.isContextLost() && gl.drawingBufferWidth > 0 && gl.drawingBufferHeight > 0
      }),
    )
    await proof('title')
    console.log(
      label,
      'title visible after',
      (await page.evaluate(() => performance.now() / 1000)).toFixed(2),
      's',
    )
    stage = 'descent and reveal'
    const start = Date.now()
    await enterFromTitle(page, { touch, skip: false })
    const seconds = (Date.now() - start) / 1000
    assert.ok(seconds > 5)
    assert.ok(await canvas.evaluate((el) => el.isConnected && el === document.querySelector('#land')))
    await proof('reveal')
    stage = 'gate and return'
    await page.waitForSelector('body[data-phase="walk"]')
    await proof('gate')
    await hit('#settings')
    await hit('#menu[open] #backTitle')
    await title()
    stage = 'atlas'
    await hit('#openAtlas')
    await plate('黄枫山门')
    await hit('#homeHall[open][data-mode="atlas"] [data-place="5"]')
    await plate('百药园')
    await page.waitForLoadState('networkidle')
    await proof('atlas')
    await hit('#homeHall .hall-close')
    await title()
    stage = 'published assets'
    for (const prefix of ['assets/', 'art/', 'sound/', 'fonts/', 'hall/']) {
      if (![...loaded].some((path) => path.startsWith(prefix))) errors.add('missing ' + prefix)
    }
    assert.equal(errors.size, 0)
    console.log(
      label,
      'title, WebGL, reveal in',
      seconds.toFixed(2),
      's, gate, atlas, return OK',
      loaded.size,
      'local resources',
    )
  } catch (error) {
    console.error(label, 'failed at', stage, error.name === 'TimeoutError' ? 'timeout' : '', [...errors])
    process.exitCode = 1
  } finally {
    await page.close()
  }
}
try {
  await visit(false)
  await visit(true)
} finally {
  await browser.close()
}
