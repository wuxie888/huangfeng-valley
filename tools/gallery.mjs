// npm run gallery. Capture the actual WebGL canvas with Playwright, then
// package the same JPEGs as a self-contained local reader.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { createServer } from 'vite'
import { chromium } from 'playwright'
import { resolve } from 'node:path'
import { plates } from './plates.mjs'

const out = resolve(process.env.PLATES_DIR || '成品/游山册')
const pathFor = (i) => resolve(out, String(i + 1).padStart(2, '0') + '-' + plates[i].title + '.jpg')
async function capture() {
  const server = await createServer({
    server: { host: '127.0.0.1', port: 5198, hmr: false, open: false },
    logLevel: 'error',
  })
  let browser
  try {
    await server.listen()
    browser = await chromium.launch({ channel: 'chromium', args: ['--enable-gpu'] })
    const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } })
    const errors = []
    page.on('pageerror', (e) => errors.push(e.message))
    page.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text().slice(0, 273))
    })
    await page.addInitScript(() => {
      const raf = window.requestAnimationFrame
      window.requestAnimationFrame = (fn) =>
        raf((t) => {
          if (!window.frozen) fn(t)
        })
    })
    await page.goto(new URL('?dev=1&capture=1', server.resolvedUrls.local[0]).href)
    await page.waitForFunction(() => window.ready > 11)
    await page.evaluate(() => {
      window.frozen = true
      document.querySelector('[data-level="2"]').click()
      document.getElementById('loading').hidden = true
      window.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyH' }))
      document.body.classList.add('export')
    })
    await page.addStyleTag({ content: 'body.export :is(#hud,#notice,#returnUI){visibility:hidden!important}' })
    for (const [i, { frame }] of plates.entries()) {
      await page.evaluate(({ id = 1, sail = 0, tour, walk, pose, event, age, pitch, light = 0 }) => {
        const { v, pilot: r, draw, fx } = window.dev
        document.querySelector('[data-light="' + light + '"]').click()
        v.u.uDusk.value = +(light === 1)
        v.u.uNight.value = +(light === 2)
        r.clock += 31
        r.sailClock = sail
        r.place(id, false)
        r.sailClock = sail
        if (pose) dev.pose(...pose)
        if (tour !== undefined || walk !== undefined) {
          if (tour !== undefined) {
            r.startTour()
            r.age = r.sailClock = tour
            r.lift = 1
          } else {
            r.place(0, false)
            r.act()
            r.age = walk
          }
          r.advance(0, 0, dev.ui.input())
          r.pitch = r.lookPitch
          r.yaw = r.lookYaw
        }
        if (pitch !== undefined) r.pitch = r.lookPitch = pitch
        if (event) {
          fx.activate(event, r)
          r.clock += age
        }
        draw(0.001)
        draw(0.001)
      }, frame)
      await page.screenshot({ path: pathFor(i), type: 'jpeg', quality: 94, timeout: 30000 })
      if (errors.length) throw Error(errors.join(' '))
      console.log(i + 1, plates[i].title)
    }
  } finally {
    await browser?.close()
    await server.close()
  }
}
mkdirSync(out, { recursive: true })
if (!process.argv.includes('--reuse')) await capture()
if (!process.argv.includes('--photos')) {
  const payload = plates.map(({ title, where, detail }, i) => ({
    title,
    where,
    detail,
    image: 'data:image/jpeg;base64,' + readFileSync(pathFor(i)).toString('base64'),
  }))
  const page = readFileSync('tools/viewer.html', 'utf8')
  const font = readFileSync('public/fonts/ma.woff2').toString('base64')
  const credit = readFileSync('public/fonts/ofl-ma.txt', 'utf8').replaceAll('-->', '-- >')
  const data = page
    .replace('%%BRUSH%%', font)
    .replace('/*PLATES*/[]', () => JSON.stringify(payload))
    .replace(
      '</body>',
      () =>
        '<!--\nMapzen Terrain Tiles. Global GMTED2010 and SRTM terrain data courtesy of the U.S. Geological Survey.\nArtworks from The Metropolitan Museum of Art. Materials by Poly Haven (CC0).\n' +
        credit +
        '\n-->\n</body>',
    )
  mkdirSync('成品', { recursive: true })
  writeFileSync('成品/黄枫谷-游山册.html', data)
}
