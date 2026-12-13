// Run on the finished, self-contained gallery and two-view slider.
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import assert from 'node:assert/strict'
import { chromium, webkit } from 'playwright'
import { plates } from '../tools/plates.mjs'
import { readFileSync } from 'node:fs'

const safari = process.env.ENGINE === 'webkit'
const engine = safari ? webkit : chromium
const url = (name) => pathToFileURL(resolve('成品', name + '.html')).href
const browser = await engine.launch(safari ? {} : { channel: 'chromium' })
const snapshot = async (page, id) => {
  if (process.env.PROOFS)
    await page.screenshot({ type: 'jpeg', quality: 89, path: resolve(process.env.PROOFS, id + '.jpg') })
}
try {
  for (const [width, height] of [
    [1366, 824],
    [390, 844],
    [844, 390],
  ]) {
    const page = await browser.newPage({
      viewport: { width, height },
      hasTouch: width <= 900,
      acceptDownloads: true,
    })
    const errors = []
    page.on('pageerror', (e) => errors.push(e.message))
    await page.route(/^https?:/, (r) => {
      errors.push(r.request().url())
      return r.abort()
    })
    await page.goto(url('黄枫谷-游山册') + '#5')
    await page.waitForFunction(() => document.querySelector('#photo')?.naturalWidth === 1920, null, {
      timeout: 8000,
    })
    const ok = async () => {
      const [w, h, overflow] = await page.evaluate(() => [
        document.documentElement.scrollWidth,
        document.documentElement.scrollHeight,
        document.body.scrollWidth > innerWidth,
      ])
      assert.ok(!overflow && h <= height + 2 && w <= width + 2, [width, w, h].join(' '))
    }
    await ok()
    assert.equal(await page.locator('#roll button').count(), plates.length)
    await snapshot(page, 'album' + width)
    await page.locator('#next').click()
    assert.equal(await page.locator('#name').innerText(), plates[5].title)
    await page.keyboard.press('ArrowLeft')
    assert.equal(await page.locator('#name').innerText(), plates[4].title)
    await page.locator('#overview').click()
    await snapshot(page, 'index' + width)
    await page.locator('#roll button').nth(14).click()
    assert.equal(await page.locator('#name').innerText(), plates[14].title)
    await page.locator('#large').click()
    assert.ok(await page.locator('#leave').isVisible())
    await page.keyboard.press('End')
    await page.keyboard.press('Escape')
    await page.locator('#next').click()
    assert.equal(await page.locator('#name').innerText(), plates[0].title)
    await ok()
    if (width > 1000) {
      const file = page.waitForEvent('download', { timeout: 5000 })
      await page.locator('#save').click()
      const d = await file
      const jpeg = readFileSync(await d.path())
      assert.ok(jpeg[0] === 255 && jpeg[1] === 216 && jpeg.length > 150000)
    }
    await page.goto(url('山谷新旧对照'))
    await page.waitForFunction(() =>
      Array.from(document.querySelectorAll('img')).every((e) => e.naturalWidth === 1920),
    )
    await snapshot(page, 'compare' + width)
    await page.locator('[data-x="0"]').click()
    assert.equal(await page.locator('input').inputValue(), '0')
    await page.locator('input').focus()
    await page.keyboard.press('End')
    assert.equal(await page.locator('input').inputValue(), '100')
    await page.locator('[data-x="50"]').click()
    assert.equal(await page.locator('input').inputValue(), '50')
    assert.deepEqual(errors, [])
    await page.close()
    console.log(engine.name(), width + ' x ' + height, 'gallery and compare OK')
  }
} finally {
  await browser.close()
}
