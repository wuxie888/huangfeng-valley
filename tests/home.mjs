// Run after npm run build. Exercise the actual standalone file without dev hooks.
// Set ENGINE=webkit to repeat on WebKit, and PROOFS to keep scene screenshots.
import assert from 'node:assert/strict'
import { mkdirSync } from 'node:fs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { chromium, webkit } from 'playwright'
import { enterFromTitle } from './entry.mjs'

const safari = process.env.ENGINE === 'webkit'
const engine = safari ? webkit : chromium
const files = process.env.PROOFS
if (files) mkdirSync(files, { recursive: true })
const local = pathToFileURL(resolve('成品/黄枫谷.html')).href
const browser = await engine.launch(safari ? {} : { channel: 'chromium', args: ['--enable-gpu'] })

async function exercise(touch) {
  const label = engine.name() + '-' + (touch ? 'touch' : 'desktop')
  const page = await browser.newPage({
    viewport: touch ? { width: 390, height: 844 } : { width: 1440, height: 810 },
    hasTouch: touch,
    isMobile: touch,
    reducedMotion: 'no-preference',
    offline: !safari,
  })
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error' || m.text().includes('无法载入音频')) errors.push(m.text().slice(0, 200))
  })
  await page.route(/^https?:/, (r) => {
    errors.push(r.request().url().slice(0, 180))
    return r.abort()
  })
  const wait = (selector, timeout = 20000) => page.waitForSelector(selector, { timeout })
  const phase = (name) => wait('body:not([data-home])[data-phase="' + name + '"]', 35000)
  const hit = (selector) => (touch ? page.tap(selector) : page.click(selector))
  const proof = async (name) => {
    if (files)
      await page.screenshot({ path: resolve(files, 'home-' + label + '-' + name + '.jpg'), quality: 94 })
  }
  const title = async () => {
    await wait('body[data-home="title"][data-phase="hidden"]', 50000)
    await wait('#enterValley:enabled', 50000)
    await page.waitForSelector('#loading', { state: 'hidden', timeout: 50000 })
    // Center hit testing catches a transparent curtain or old HUD over a button.
    await page.waitForFunction(
      (selectors) =>
        selectors.every((selector) => {
          const el = document.querySelector(selector)
          if (!el || el.disabled) return false
          const box = el.getBoundingClientRect()
          if (box.left < -1 || box.right > innerWidth + 1 || box.top < -1 || box.bottom > innerHeight + 1)
            return false
          return el.contains(document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2))
        }),
      ['#enterValley', '#autoValley', '#openAtlas', '#openMedia', '#homeSettings'],
      { timeout: 12000 },
    )
    assert.equal(await page.locator('dialog[open]').count(), 0)
  }
  const back = async () => {
    await hit('#settings')
    await wait('#menu[open]')
    await hit('#backTitle')
    await title()
  }
  const plate = (label) =>
    page.waitForFunction((name) => {
      const img = document.querySelector('#homeHall .hall-frame img')
      return img?.alt.startsWith(name) && img.complete && img.naturalWidth > 0
    }, label)
  try {
    await page.goto(local, { timeout: 55000 })
    await title()
    await proof('title')
    await hit('#homeSettings')
    await wait('#titleSettings[open]')
    await page.keyboard.press('Escape')
    await title()

    // No scroll, secondary click, or synthetic camera offset during this pass.
    // Retaining a handle to the WebGL canvas also detects a document reload.
    const canvas = await page.waitForSelector('#land', { state: 'attached' })
    const start = Date.now()
    await enterFromTitle(page, { touch, skip: false, key: touch ? undefined : 'Enter' })
    const duration = (Date.now() - start) / 1000
    assert.ok(duration > 5, 'The full descent skipped straight to the reveal')
    assert.ok(await canvas.evaluate((el) => el === document.getElementById('land') && el.isConnected))
    await proof('token')
    await phase('walk')
    await hit('#action')
    await phase('terrace')
    await back()
    console.log(label, 'automatic descent to reveal', duration.toFixed(2), 's')

    await enterFromTitle(page, { touch, key: touch ? undefined : 'Space' })
    await hit('#action')
    await phase('gate')
    await back()
    await hit('#autoValley')
    await phase('tour')
    await hit('#tourStop')
    await phase('flight')
    await back()

    await hit('#openAtlas')
    await wait('#homeHall[open][data-mode="atlas"]')
    await hit('#homeHall [data-place="5"]')
    await plate('百药园')
    await proof('atlas')
    await hit('#homeHall [data-go]')
    await phase('foot')
    assert.equal(await page.locator('#homeHall[open]').count(), 0)
    await wait('#engage:not([hidden])')
    assert.equal(await page.locator('#engage span').textContent(), '持令开园')
    await back()

    await hit('#openMedia')
    await wait('#homeHall[open][data-mode="media"]')
    const movie = await wait('#homeHall video[controls]')
    await page.waitForFunction((v) => v.readyState >= 1, movie)
    await hit('#homeHall [data-second="49"]')
    await page.waitForFunction((v) => v.videoWidth > 0 && !v.paused && v.currentTime > 49.12, movie)
    await proof('cinema')
    await hit('#homeHall [data-section="music"]')
    await page.waitForFunction((v) => v.paused, movie)
    await hit('#homeHall [data-track="life"]')
    const song = await page.waitForSelector('#homeHall audio[controls]', { state: 'attached' })
    await page.waitForFunction(
      (a) => a.duration > 94 && a.duration < 98 && a.currentTime > 0.1 && !a.paused,
      song,
    )
    await hit('#homeHall [data-section="gallery"]')
    await hit('#homeHall [data-plate="19"]')
    await plate('春秋一卷')
    await proof('gallery')
    if (touch) await hit('#homeHall .hall-close')
    else await page.keyboard.press('Escape')
    await title()
    await page.waitForFunction((a) => a.paused, song)
    // Rotation, compact windows and unusually wide layouts keep the four
    // destinations visible. A reduced-motion visit must go straight to the seal.
    for (const [width, height] of touch
      ? [
          [320, 568],
          [844, 390],
        ]
      : [
          [1920, 810],
          [768, 700],
        ]) {
      await page.setViewportSize({ width, height })
      await title()
      await page.waitForFunction((aspect) => {
        const canvas = document.querySelector('#land')
        return Math.abs(canvas.width / canvas.height - aspect) < 0.02
      }, width / height)
      await proof('viewport-' + width)
    }
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await hit('#enterValley')
    await wait('body:not([data-home])[data-phase="reveal"]', 3500)
    assert.deepEqual(errors, [])
    console.log(label, 'skip, tour, return, atlas, film, score, gallery OK')
  } catch (error) {
    if (errors.length) console.error(errors.slice(0, 5))
    await proof('failure').catch(() => {})
    throw error
  } finally {
    await page.close()
  }
}
try {
  await exercise(false)
  await exercise(true)
} finally {
  await browser.close()
}
