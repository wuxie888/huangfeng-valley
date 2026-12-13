// Run after npm run build. No development hooks and no web server required.
import assert from 'node:assert/strict'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { statSync, readFileSync } from 'node:fs'
import { chromium, webkit } from 'playwright'
import { enterFromTitle } from './entry.mjs'

const safari = process.env.ENGINE === 'webkit'
const engine = safari ? webkit : chromium
const browser = await engine.launch(safari ? {} : { channel: 'chromium', args: ['--enable-gpu'] })
const local = pathToFileURL(resolve('成品/黄枫谷.html')).href
const errors = []
async function exercise(touch) {
  const viewport = touch ? { width: 390, height: 844 } : { width: 1440, height: 810 }
  const ctx = await browser.newContext({
    viewport,
    deviceScaleFactor: touch ? 2 : 1,
    hasTouch: touch,
    isMobile: touch,
    offline: !safari,
    acceptDownloads: true,
  })
  // WebKit's offline emulation also blocks the top-level file URL.
  // Deny HTTP in both engines and assert that no network request is attempted.
  await ctx.route(/^https?:/, (route) => route.abort())
  const p = await ctx.newPage()
  p.on('pageerror', (e) => errors.push(String(e)))
  p.on('request', (r) => {
    if (/^https?:/.test(r.url())) errors.push(r.url())
  })
  p.on('console', (m) => {
    if (m.type() === 'error' || m.text().includes('无法载入音频')) errors.push(m.text().slice(0, 200))
  })
  const phase = (val) => p.waitForSelector('body[data-phase="' + val + '"]', { timeout: 17000 })
  const hit = async (sel) => (touch ? p.tap(sel) : p.click(sel))
  const moveTo = async (name, mode) => {
    await hit('#settings')
    const button = p.locator('#places').getByRole('button', { name, exact: true })
    if (touch) await button.tap()
    else await button.click()
    await p.waitForTimeout(190)
    await phase(mode)
  }
  try {
    await p.goto(local)
    await p.waitForSelector('#loading.done', { state: 'attached', timeout: 50000 })
    await phase('hidden')
    await p.waitForSelector('#loading', { state: 'hidden' })
    assert.equal(await p.locator('#places button').count(), 26)
    await enterFromTitle(p, { touch })
    if (touch) {
      await hit('#action')
      await phase('gate')
    } else {
      await phase('walk')
      await hit('#action')
      await phase('terrace')
      await moveTo('山门', 'gate')
    }
    assert.ok(
      await p.evaluate(
        () => document.fonts.check('64px MaShan', '黄枫谷') && document.fonts.check('16px Song', '云游全谷'),
      ),
    )
    if (!touch) {
      await p.keyboard.down('w')
      await phase('foot')
      await p.keyboard.up('w')
      await moveTo('山门', 'gate')
    }
    await hit('#action')
    await phase('walk')
    await hit('#action')
    await phase('terrace')
    await hit('#action')
    await phase('flight')
    if (touch) {
      await p.tap('#up')
      const pad = await p.locator('#pad').boundingBox()
      assert.ok(pad.x > 0 && pad.y > 0)
      if (!safari) {
        const session = await ctx.newCDPSession(p)
        const gesture = (type, touchPoints) => session.send('Input.dispatchTouchEvent', { type, touchPoints })
        const x = pad.x + pad.width / 2,
          y = pad.y + pad.height / 2
        await gesture('touchStart', [{ x, y }])
        await gesture('touchMove', [{ x: x + 18, y: y - 29 }])
        await p.waitForTimeout(240)
        assert.match(await p.locator('#pad div').getAttribute('style'), /translate/)
        await gesture('touchEnd', [])
        await p.waitForFunction(() => !document.querySelector('#pad div').style.transform)
        await session.detach()
      }
    } else {
      for (const key of ['w', 'Shift', 'e']) await p.keyboard.down(key)
      await p.waitForTimeout(350)
      for (const key of ['w', 'Shift', 'e']) await p.keyboard.up(key)
      await p.keyboard.press('m')
      assert.equal(await p.locator('#sound').getAttribute('aria-pressed'), 'false')
      await p.keyboard.press('m')
      await p.keyboard.press('h')
      assert.ok(await p.locator('body.clear').count())
      await p.keyboard.press('Escape')
      assert.equal(await p.locator('body.clear').count(), 0)
    }
    await hit('#settings')
    await hit('#menu [data-light="2"]')
    for (const j of [0, 2, 1]) {
      await hit('#menu [data-level="' + j + '"]')
      assert.equal(await p.locator('#menu [data-level="' + j + '"]').getAttribute('aria-pressed'), 'true')
    }
    await hit('#close')
    await moveTo('绿波洞', 'foot')
    await p.waitForSelector('#engage:not([hidden])')
    assert.equal(await p.locator('#engage span').textContent(), '发出传音符')
    await hit('#engage')
    await p.waitForSelector('#entry:not([hidden])')
    await moveTo('鸣钟桥', 'foot')
    await moveTo('殿前坪', 'foot')
    await moveTo('揽月桥', 'flight')
    if (touch) await p.tap('#foot')
    else await p.keyboard.press('f')
    await phase('foot')
    if (!touch) {
      const wait = p.waitForEvent('download', { timeout: 16000 })
      await p.keyboard.press('p')
      const png = await wait
      assert.match(png.suggestedFilename(), /^黄枫谷-月夜-\d+\.png$/)
      const file = await png.path()
      const data = readFileSync(file)
      assert.ok(statSync(file).size > 125000, 'Photo is unexpectedly small')
      assert.equal(data.subarray(1, 4).toString(), 'PNG')
      assert.ok(data.readUInt32BE(16) > 640)
    }
    await hit('#atlasOpen')
    await p.waitForSelector('#atlas[open]')
    assert.equal(await p.locator('#markers button').count(), 13)
    await hit('#boardShip')
    await phase('deck')
    await hit('#action')
    await phase('flight')
    await p.waitForSelector('#engage:not([hidden])')
    assert.equal(await p.locator('#engage span').textContent(), '登上接引舟')
    if (touch) await hit('#engage')
    else await p.keyboard.press('f')
    await phase('deck')
    await hit('#action')
    await phase('flight')
    await hit('#settings')
    await hit('#mapFromMenu')
    await hit('#nextPlace')
    await phase('foot')
    const follow = async (label) => {
      const prompt = p.locator('#engage:not([hidden]) span')
      if (!(await prompt.isVisible()) || (await prompt.textContent()) !== label) {
        await p.keyboard.down('w')
        await p.waitForFunction(
          (label) => document.querySelector('#engage:not([hidden]) span')?.textContent === label,
          label,
          { timeout: 18000 },
        )
        await p.keyboard.up('w')
      }
      if (touch) await p.tap('#engage')
      else await p.keyboard.press('f')
    }
    const stamp = async (n) => {
      await p.waitForFunction((n) => document.querySelectorAll('#marks .done').length === n, n, { timeout: 18000 })
      await p.waitForSelector('#entry:not([hidden])')
    }
    const onward = async () => {
      await hit('#continue')
      await p.waitForSelector('#entry', { state: 'hidden' })
      await p.waitForTimeout(382)
    }
    await follow('领药园差事')
    await stamp(1)
    await onward()
    await follow('翻阅草木图')
    await stamp(2)
    await hit('#read')
    await p.waitForSelector('#album[open]')
    for (const title of ['幽兰', '山茶', '白荷']) {
      await p.waitForFunction(
        (title) =>
          document.getElementById('botany').textContent === title &&
          document.getElementById('plate').naturalWidth > 500,
        title,
      )
      assert.ok(await p.evaluate(() => document.querySelector('#album article').getBoundingClientRect().top >= 0))
      await hit('#nextLeaf')
    }
    await hit('#putAway')
    await onward()
    await follow('持令开园')
    await p.waitForSelector('#engage', { state: 'hidden' })
    await follow('引泉润药')
    await stamp(3)
    await onward()
    await follow('催动传送阵')
    await phase('cave')
    await stamp(4)
    await onward()
    await follow('引地火开炉')
    await stamp(5)
    await hit('#action')
    await phase('foot')
    await hit('#settings')
    await hit('#tour')
    await phase('tour')
    await p.mouse.move(208, 322)
    await p.mouse.down()
    await p.mouse.move(140, 334, { steps: 6 })
    await p.mouse.up()
    await phase('flight')
    if (!touch) {
      await p.keyboard.press('r')
      await phase('terrace')
      await p.keyboard.press('Escape')
      await p.waitForSelector('dialog[open]')
      await p.keyboard.press('Escape')
      await p.waitForSelector('#menu', { state: 'hidden' })
    }
    await moveTo('山门', 'gate')
    const hasStorage = await p.evaluate(() => {
      try {
        return !!localStorage.getItem('huangfeng.guests.v3')
      } catch {
        return false
      }
    })
    if (hasStorage) {
      await p.reload()
      await p.waitForSelector('#loading', { state: 'hidden', timeout: 40000 })
      await enterFromTitle(p, { touch })
      await hit('#atlasOpen')
      assert.equal(await p.locator('#marks .done').count(), 5)
      await hit('#reread')
      await hit('#putAway')
      await p.waitForSelector('#atlas[open]')
      await hit('#closeAtlas')
    }
    assert.deepEqual(errors, [])
    console.log(engine.name(), touch ? 'touch' : 'desktop', 'offline OK')
  } finally {
    await ctx.close()
  }
}
try {
  await exercise(false)
  await exercise(true)
} finally {
  await browser.close()
}
