// Run against the actual packed site, with no development hooks.
import { chromium, webkit } from 'playwright'
import { createServer } from 'node:http'
import { existsSync, readFileSync, statSync, readdirSync, mkdtempSync, rmSync } from 'node:fs'
import { resolve, extname, sep } from 'node:path'
import { tmpdir } from 'node:os'
import { execFileSync } from 'node:child_process'
import assert from 'node:assert/strict'
import { enterFromTitle } from './entry.mjs'

const files = resolve('成品')
// The full-resolution book is a separate gallery export. If either part
// exists, require both the book and all its original photographs.
const gallery = resolve(files, '游山册')
const bookPath = resolve(files, '黄枫谷-游山册.html')
if (existsSync(gallery) || existsSync(bookPath)) {
  const shots = readdirSync(gallery).filter((f) => f.endsWith('.jpg'))
  assert.equal(shots.length, 21)
  const book = readFileSync(bookPath, 'utf8')
  for (const file of shots)
    assert.ok(book.includes(readFileSync(resolve(gallery, file)).toString('base64')), file)
  console.log('Full-resolution gallery originals OK')
}
const output = readFileSync(resolve(files, '黄枫谷.html'), 'utf8')
const prod = mkdtempSync(resolve(tmpdir(), 'hfg-production-'))
const types = {
  '.txt': 'text/plain',
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.woff2': 'font/woff2',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.mp3': 'audio/mpeg',
  '.mp4': 'video/mp4',
}
const server = createServer((req, res) => {
  const route = req.url.split('?')[0]
  const file = resolve(prod, route === '/' ? 'index.html' : route.substring(1))
  if (!file.startsWith(prod + sep) || !statSync(file, { throwIfNoEntry: false })?.isFile()) {
    res.writeHead(404)
    res.end()
    return
  }
  res.writeHead(200, { 'Content-Type': types[extname(file)] || 'application/octet-stream' })
  res.end(readFileSync(file))
})
const safari = process.env.ENGINE === 'webkit'
let b
try {
  execFileSync('unzip', ['-q', resolve(files, '黄枫谷-静态站.zip'), '-d', prod])
  // Every build ships the in-game gallery and tour in both distributions.
  const hall = resolve(prod, 'hall')
  const media = Array.from({ length: 21 }, (_, i) => String(i + 1).padStart(2, '0') + '.webp')
  media.push('tour.mp4')
  assert.deepEqual(readdirSync(hall).filter((f) => /\.(webp|mp4)$/.test(f)).sort(), media)
  for (const name of media) {
    const packed = readFileSync(resolve(hall, name))
    const film = name === 'tour.mp4'
    const mime = film ? 'video/mp4' : 'image/webp'
    assert.equal(packed.toString('ascii', film ? 4 : 8, film ? 8 : 12), film ? 'ftyp' : 'WEBP', name)
    assert.ok(packed.equals(readFileSync(resolve('public/hall', name))), name)
    assert.ok(output.includes(`"${name}":"data:${mime};base64,${packed.toString('base64')}"`), name)
  }
  const attribution = readFileSync(resolve(prod, 'credits.txt'), 'utf8')
  for (const key of [
    'U.S. Geological Survey',
    'The Metropolitan Museum of Art',
    'Poly Haven',
    'teak_veneer',
    'Mapzen Terrain Tiles.',
    'SIL OPEN FONT LICENSE',
    'MusicAPI Sonic v6',
    'https://freesound.org/people/Lenguaverde/sounds/401906/',
  ]) {
    assert.ok(output.includes(key) && attribution.includes(key), key)
  }
  await new Promise((ready, fail) => server.once('error', fail).listen(0, '127.0.0.1', ready))
  const uri = 'http://127.0.0.1:' + server.address().port + '/'
  b = await (safari ? webkit : chromium).launch(safari ? {} : { channel: 'chromium', args: ['--enable-gpu'] })
  const p = await b.newPage({ viewport: { width: 1280, height: 800 } })
  const errors = []
  p.on('pageerror', (e) => errors.push(e.message))
  await p.route(/^https?:/, (r) => {
    if (r.request().url().startsWith(uri)) return r.continue()
    errors.push(r.request().url())
    return r.abort()
  })
  p.on('response', (r) => {
    if (!r.ok() && r.status() !== 304) errors.push(String(r.status()) + r.url().slice(0, 120))
  })
  p.on('console', (m) => {
    if (m.type() === 'error' || m.text().includes('无法载入音频')) errors.push(m.text().slice(0, 150))
  })
  p.setDefaultTimeout(25000)
  const proof = async (file) => {
    if (process.env.PROOFS)
      await p.screenshot({ path: resolve(process.env.PROOFS, file + '.jpg'), quality: 93 })
  }
  const drag = async (x, y, dx, dy) => {
    await p.mouse.move(x, y)
    await p.mouse.down()
    await p.mouse.move(x + dx, y + dy, { steps: 10 })
    await p.mouse.up()
    await p.waitForTimeout(480)
  }
  const approach = async (title) => {
    await p.keyboard.down('Shift')
    await p.keyboard.down('w')
    try {
      await p.waitForFunction(
        (label) => document.querySelector('#engage:not([hidden]) span')?.textContent === label,
        title,
      )
    } finally {
      await p.keyboard.up('w')
      await p.keyboard.up('Shift')
    }
    await p.waitForTimeout(350)
    await p.keyboard.press('f')
    await p.waitForSelector('#entry:not([hidden])')
  }
  await p.goto(uri)
  await p.waitForSelector('#loading', { state: 'hidden', timeout: 50000 })
  console.log('Production zip, 21 gallery plates, tour and credits OK')
  await enterFromTitle(p)
  await p.keyboard.press('n')
  await p.waitForSelector('#atlas[open]')
  await p.waitForTimeout(500)
  await proof('atlas')
  await p.click('[data-site="25"]')
  await p.waitForSelector('body[data-phase="foot"]')
  await p.waitForSelector('#engage:not([hidden])')
  await p.keyboard.press('f')
  await p.waitForSelector('#entry:not([hidden])')
  assert.match(await p.locator('#entry strong').textContent(), /水幕/)
  await p.waitForTimeout(3000)
  // Run north for 42 metres of scene time. Account for the engine's
  // frame-delta cap when the test machine is busy painting other windows.
  await drag(628, 391, 5, 98)
  await p.keyboard.down('Shift')
  await p.keyboard.down('w')
  await p.evaluate(
    () =>
      new Promise((resolve) => {
        let previous = performance.now(),
          elapsed = 0
        function frame(t) {
          elapsed += Math.max(0, Math.min(t - previous, 55))
          previous = t
          if (elapsed >= 6430) resolve()
          else requestAnimationFrame(frame)
        }
        requestAnimationFrame(frame)
      }),
  )
  await p.keyboard.up('w')
  await p.keyboard.up('Shift')
  await p.waitForTimeout(540)
  await proof('clearing')
  await drag(884, 366, -483, 6)
  await approach('品茶听瀑')
  assert.match(await p.locator('#entry strong').textContent(), /清茗/)
  await proof('tea')
  console.log('Splitting the waterfall and walking into the tea room OK')
  await p.click('#settings')
  await p.locator('#places').getByRole('button', { name: '岳麓殿', exact: true }).click()
  await p.waitForSelector('body[data-phase="cave"]')
  await p.waitForTimeout(380)
  await drag(248, 328, 659, 78)
  await proof('passage')
  await approach('听泉')
  assert.match(await p.locator('#entry strong').textContent(), /无名泉/)
  await proof('bud')
  await p.waitForTimeout(4230)
  await proof('lotus')
  // Cross back to the outdoor water layer after the underground mirror.
  await p.click('#settings')
  await p.locator('#places').getByRole('button', { name: '洗尘溪', exact: true }).click()
  await p.waitForSelector('body[data-phase="foot"]')
  await p.waitForTimeout(550)
  await proof('stream')
  assert.deepEqual(errors, [])
  console.log('Spring, petals, reflections and return to the stream OK')
} finally {
  await b?.close()
  if (server.listening) server.close()
  rmSync(prod, { recursive: true, force: true })
}
