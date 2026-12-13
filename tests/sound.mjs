// Exercise the shipped file itself. Sample the final output node without any network.
import { chromium, webkit } from 'playwright'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { readdirSync } from 'node:fs'
import assert from 'node:assert/strict'
import { enterFromTitle } from './entry.mjs'
const safari = process.env.ENGINE === 'webkit'
const expected = readdirSync('public/sound').filter((f) => f.endsWith('.mp3')).length
const browser = await (safari ? webkit : chromium).launch(
  safari ? {} : { channel: 'chromium', args: ['--enable-gpu'] },
)
const errors = []
try {
  const p = await browser.newPage({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
    deviceScaleFactor: 1,
  })
  await p.route(/^https?:/, (r) => {
    errors.push(r.request().url())
    return r.abort()
  })
  p.on('pageerror', (e) => errors.push(e.message))
  p.on('console', (m) => {
    if (m.type() === 'error' || m.text().includes('无法载入音频')) errors.push(m.text().slice(0, 130))
  })
  await p.addInitScript(() => {
    window.decoded = []
    window.started = []
    const decode = OfflineAudioContext.prototype.decodeAudioData
    OfflineAudioContext.prototype.decodeAudioData = async function (bytes, ...rest) {
      const buffer = await decode.call(this, bytes, ...rest)
      decoded.push([+buffer.duration.toFixed(4), buffer.sampleRate, buffer.numberOfChannels])
      return buffer
    }
    const start = AudioBufferSourceNode.prototype.start
    AudioBufferSourceNode.prototype.start = function (...args) {
      started.push([+this.buffer.duration.toFixed(3), this.loop])
      return start.apply(this, args)
    }
    const connect = AudioNode.prototype.connect
    AudioNode.prototype.connect = function (target, ...args) {
      if (target === this.context.destination) {
        const meter = this.context.createAnalyser()
        meter.fftSize = 2048
        connect.call(this, meter)
        window.level = () => {
          const samples = new Float32Array(meter.fftSize)
          meter.getFloatTimeDomainData(samples)
          return Math.max(...samples.map(Math.abs))
        }
      }
      return connect.call(this, target, ...args)
    }
  })
  const open = async () => {
    await p.goto(pathToFileURL(resolve('成品/黄枫谷.html')).href)
    await p.waitForSelector('#loading', { state: 'hidden', timeout: 50000 })
    await p.waitForFunction((n) => decoded.length === n, expected)
  }
  await open()
  const buffers = await p.evaluate(() => decoded)
  console.log(
    'Decoded',
    buffers.length,
    'clips',
    buffers
      .map((v) => v[0])
      .sort((a, b) => a - b)
      .join(' '),
  )
  assert.equal(await p.evaluate(() => started.length), 0)
  await enterFromTitle(p, { touch: true })
  await p.waitForFunction(() => window.level?.() > 0.003)
  await p.waitForFunction(() => started.some(([d, loop]) => loop && d > 115))
  await p.click('#settings')
  assert.equal(await p.inputValue('#musicVolume'), '80')
  await p.waitForTimeout(650)
  if (process.env.PROOFS)
    await p.screenshot({
      path: resolve(process.env.PROOFS, 'mix-' + (safari ? 'webkit' : 'chromium') + '.png'),
    })
  const move = async (id, key) => p.locator('#' + id + 'Volume').press(key)
  const audible = () => p.waitForFunction(() => level() > 0.002)
  const silent = async () => {
    await p.waitForTimeout(580)
    const peak = await p.evaluate(() => level())
    assert.ok(peak < 0.00015, 'Peak after muting ' + peak)
  }
  await move('music', 'Home')
  await p.waitForTimeout(360)
  await audible()
  await move('world', 'Home')
  await silent()
  await move('music', 'End')
  await audible()
  await p.tap('#close')
  await p.tap('#sound')
  await silent()
  await p.tap('#sound')
  await audible()
  await p.tap('#settings')
  await p.locator('#places').getByRole('button', { name: '坊市', exact: true }).tap()
  await p.waitForFunction(() => started.some(([d, loop]) => loop && d > 95 && d < 97))
  await p.waitForFunction(() => started.some(([d, loop]) => loop && d > 21.35 && d < 21.6))
  await open()
  assert.equal(await p.inputValue('#musicVolume'), '100')
  assert.equal(await p.inputValue('#worldVolume'), '0')
  assert.deepEqual(errors, [])
  console.log('Independent levels, output, mute, market and saved settings OK')
} finally {
  if (errors.length) console.error(errors.slice(0, 4))
  await browser.close()
}
