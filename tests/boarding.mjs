import { chromium, webkit } from 'playwright'
import assert from 'node:assert/strict'
const safari = process.env.ENGINE === 'webkit'
import { createServer } from 'vite'
import { enterFromTitle } from './entry.mjs'
// The projected location of the moving vessel is read from the real
// camera. Exercise pointer events rather than calling the boarding code.
const server = await createServer({
  server: { host: '127.0.0.1', port: 5198, hmr: false, open: false },
  logLevel: 'error',
})
const b = await (safari ? webkit : chromium).launch(safari ? {} : { channel: 'chromium', args: ['--enable-gpu'] })
try {
  await server.listen()
  for (const touch of [false, true]) {
    const width = touch ? 390 : 1440,
      height = touch ? 844 : 810
    const p = await b.newPage({ viewport: { width, height }, hasTouch: touch, isMobile: touch })
    p.setDefaultTimeout(18000)
    const errors = []
    p.on('pageerror', (e) => errors.push(e.message))
    p.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text().slice(0, 120))
    })
    await p.goto(new URL('?dev=1', server.resolvedUrls.local[0]).href)
    await p.waitForFunction(() => window.ready > 20, undefined, { timeout: 50000 })
    await p.waitForSelector('#loading', { state: 'hidden', timeout: 50000 })
    await enterFromTitle(p, { touch })
    await p.evaluate(() => {
      dev.pilot.place(1)
      dev.pilot.sailClock = 2.4
    })
    await p.waitForTimeout(787)
    const tap = async (x, y) => (touch ? p.touchscreen.tap(x, y) : p.mouse.click(x, y))
    const phase = () => p.locator('body').getAttribute('data-phase')
    await tap(width * 0.78, height * 0.6)
    assert.equal(await phase(), 'terrace')
    for (const relY of [-1.1, 7.92]) {
      const point = await p.evaluate((y) => {
        const { pilot: r, v } = dev
        r.place(1)
        r.sailClock = innerWidth < innerHeight ? 4.16 : 2.31
        dev.draw(0.01)
        const boat = v.ferry.root
        const q = boat.localToWorld(boat.position.clone().set(0, y, 0)).project(v.camera)
        const hit = r.picksFerry(q.x, q.y)
        return [((q.x + 1) * innerWidth) / 2, ((1 - q.y) * innerHeight) / 2, hit]
      }, relY)
      console.log('pick', touch, relY, point)
      assert.ok(point[2])
      await tap(point[0], point[1])
      await p.waitForSelector('body[data-phase="deck"]', { timeout: 3000 })
      await p.locator('#action').click()
      await p.waitForSelector('#engage:not([hidden])', { timeout: 1500 })
      if (touch) await p.tap('#engage')
      else await p.keyboard.press('f')
      assert.equal(await phase(), 'deck')
    }
    await p.evaluate(() => {
      dev.pilot.place(1)
      dev.pilot.sailClock = 2.31
      dev.draw(0.01)
    })
    await p.mouse.move(width * 0.5, height * 0.293)
    await p.mouse.down()
    await p.mouse.move(width * 0.7, height * 0.5, { steps: 5 })
    await p.mouse.up()
    await p.waitForTimeout(210)
    assert.equal(await phase(), 'terrace')
    assert.deepEqual(errors, [])
    await p.close()
    console.log('OK', safari ? 'WebKit' : 'Chromium', touch ? 'mobile' : 'desktop')
  }
} finally {
  await b.close()
  await server.close()
}
