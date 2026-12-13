import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { enterFromTitle } from './entry.mjs'
const local = pathToFileURL(resolve('成品/黄枫谷.html')).href
const b = await chromium.launch({ channel: 'chromium', args: ['--enable-gpu'] })
try {
  const p = await b.newPage({ offline: true, viewport: { width: 1536, height: 864 } })
  const errors = []
  p.on('pageerror', (e) => errors.push(e.message))
  p.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text().slice(0, 170))
  })
  p.on('request', (r) => {
    if (/^https?:/.test(r.url())) errors.push(r.url())
  })
  let started = Date.now()
  const proof = async (name) => {
    if (process.env.PROOFS) await p.screenshot({ path: resolve(process.env.PROOFS, name + '.jpg'), quality: 93 })
  }
  await p.goto(local)
  await p.waitForSelector('#loading', { state: 'hidden', timeout: 50000 })
  console.log('Offline version loaded', Date.now() - started, await p.title())
  await p.evaluate(() => {
    let now = performance.now(),
      t = now
    const a = []
    window.measurements = { roll: [], a }
    const meter = (x) => {
      if (x > t) a.push(x - t)
      t = x
      if (t - now > 10000) {
        const copy = a.slice().sort((a, b) => a - b)
        measurements.roll.push([
          document.body.dataset.phase,
          +((copy.length * 1000) / (t - now)).toFixed(1),
          +copy[Math.floor(copy.length * 0.95)].toFixed(1),
        ])
        a.length = 0
        now = t
      }
      requestAnimationFrame(meter)
    }
    requestAnimationFrame(meter)
  })
  started = Date.now()
  await enterFromTitle(p, { skip: false })
  for (const [state, n] of [
    ['reveal', 4000],
    ['walk', 21000],
    ['terrace', 48000],
  ]) {
    await p.waitForSelector('body[data-phase="' + state + '"]', { timeout: n })
    console.log(state, (Date.now() - started) / 1000)
  }
  await p.waitForTimeout(1350)
  await proof('terrace')
  await p.keyboard.press('g')
  await p.waitForSelector('body[data-phase="tour"]', { timeout: 5000 })
  started = Date.now()
  for (const second of [9, 25, 41, 63, 84, 100, 119, 135]) {
    const delay = second * 1000 - (Date.now() - started)
    if (delay > 0) await p.waitForTimeout(delay)
    assert.equal(await p.locator('body').getAttribute('data-phase'), 'tour')
    const m = await p.evaluate(() => measurements.roll.at(-1))
    console.log(second, 'tour', m, errors.length)
    await proof('journey-' + second)
  }
  await p.waitForSelector('body[data-phase="flight"]', { timeout: 155000 })
  console.log('Actual tour duration', (Date.now() - started) / 1000, 's')
  await proof('stop')
  await p.keyboard.press('n')
  await p.waitForSelector('#atlas[open]')
  await p.waitForTimeout(420)
  await proof('map')
  await p.keyboard.press('Escape')
  console.log(await p.evaluate(() => measurements.roll))
  assert.deepEqual(errors, [])
  console.log('Offline uninterrupted entry + complete flight + map OK')
} finally {
  await b.close()
}
