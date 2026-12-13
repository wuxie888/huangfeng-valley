// Capture at a fixed simulation step, independently of the machine's frame rate.
// OfflineAudioContext runs the same Web Audio graph against the recorded clock.
import { chromium } from 'playwright'
import fs from 'node:fs'
import { spawn, execFileSync } from 'node:child_process'
import { once } from 'node:events'
import { join, resolve } from 'node:path'
import { createServer } from 'vite'

import { filmStep } from './film.mjs'
const proof = process.argv.includes('--proof')
const opening = process.argv.includes('--opening')
const remix = process.argv.includes('--remix')
if (opening && remix) throw Error('Opening capture requires its own video. Omit --remix.')
const fps = 30
function openingStep({ i, fps, render }) {
  window.clip = i / fps
  window.checkTimers()
  if (i === Math.round(fps * 2.4)) document.getElementById('enterValley').click()
  if (i === Math.round(fps * 31.7)) window.dispatchKey('Space')
  const draw = dev.v.draw,
    foreground = dev.home.foreground
  if (!render) dev.home.foreground = dev.v.draw = () => {}
  dev.draw(1 / fps)
  dev.v.draw = draw
  dev.home.foreground = foreground
  const phase = document.body.dataset.home || dev.pilot.phase
  if (i === Math.round(fps * 30.9) && phase !== 'terrace')
    throw Error('Failed to reach the terrace: ' + phase)
  if (i === Math.round(fps * 35.1) && phase !== 'flight') throw Error('Failed to leave the terrace')
  return [
    phase,
    dev.v.camera.position
      .toArray()
      .map((n) => n.toFixed(1))
      .join(','),
  ]
}
async function capture(url, dir, portrait) {
  const duration = opening ? 36 : portrait ? 31 : 119
  const board = resolve(
    process.env.PROOFS || '成品',
    opening ? (portrait ? '开篇竖屏' : '开篇横屏') : portrait ? '竖屏分镜' : '横屏分镜',
  )
  if (proof) fs.mkdirSync(board, { recursive: true })
  const raw = join(dir, 'frames.mp4'),
    pcm = join(dir, 'sound.raw')
  const b = await chromium.launch({
    channel: 'chromium',
    args: ['--enable-gpu', '--disable-background-timer-throttling'],
  })
  const encode =
    proof || remix
      ? null
      : spawn(
          'ffmpeg',
          [
            '-nostdin',
            '-v',
            'error',
            '-y',
            '-f',
            'image2pipe',
            '-framerate',
            String(fps),
            '-vcodec',
            'mjpeg',
            '-i',
            'pipe:0',
            '-an',
            '-c:v',
            'libx264',
            '-threads',
            '4',
            '-crf',
            portrait ? '20' : '18',
            '-maxrate',
            portrait ? '9M' : '16M',
            '-bufsize',
            portrait ? '16M' : '30M',
            '-preset',
            'medium',
            '-pix_fmt',
            'yuv420p',
            '-colorspace',
            'bt709',
            '-color_primaries',
            'bt709',
            '-color_trc',
            'bt709',
            '-vf',
            'scale=in_range=full:out_range=tv:out_color_matrix=bt709,fade=t=in:st=0:d=0.42,fade=t=out:st=' +
              (duration - 1.1) +
              ':d=1.1',
            raw,
          ],
          { stdio: ['pipe', 'ignore', 'inherit'] },
        )
  const done = !encode ? null : once(encode, 'close')
  try {
    const errors = []
    const p = await b.newPage(
      proof
        ? {
            viewport: portrait ? { width: 360, height: 640 } : { width: 640, height: 360 },
            hasTouch: portrait,
            isMobile: portrait,
          }
        : portrait
          ? { viewport: { width: 450, height: 800 }, deviceScaleFactor: 2.4, hasTouch: true, isMobile: true }
          : { viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 },
    )
    p.on('pageerror', (e) => errors.push(e.message))
    p.on('console', (m) => {
      if (m.type() === 'error' || m.text().includes('无法载入音频')) errors.push(m.text().slice(0, 350))
    })
    await p.addInitScript(
      ({ duration }) => {
        const raf = window.requestAnimationFrame
        window.requestAnimationFrame = (fn) =>
          raf((t) => {
            if (!window.stopped) fn(t)
          })
        window.clip = 0
        window.AudioContext = class ClipContext extends OfflineAudioContext {
          constructor() {
            super(2, Math.round(duration * 48000), 48000)
            Object.defineProperty(this, 'currentTime', {
              get() {
                return window.clip
              },
            })
            this.resume = async () => {}
          }
        }
      },
      { duration },
    )
    await p.goto(url)
    await p.waitForFunction(() => window.ready >= 12)
    await p.evaluate(
      async ({ portrait, opening }) => {
        window.stopped = true
        {
          const style = document.createElement('style')
          style.textContent =
            '#action,.actions,#hint,#shade,#notice,#touch,#entry,#engage,#tourStop,#returnUI{display:none!important}'
          if (opening)
            style.textContent = 'body:not([data-home]) #hud, #skipDescent, #loading {display:none!important}'
          document.head.appendChild(style)
          document.querySelector('[data-level="2"]').click()
        }
        const timers = []
        const timeout = window.setTimeout,
          clear = window.clearTimeout
        let id = -1
        window.setTimeout = (fn, d, ...args) => {
          if (typeof fn !== 'function') return timeout(fn, d, ...args)
          timers.push({ fn: () => fn(...args), when: clip + d / 1000, id: --id })
          return id
        }
        window.clearTimeout = (n) => {
          let t = timers.find((t) => t.id === n)
          if (t) t.fn = null
          else clear(n)
        }
        window.checkTimers = () => {
          for (let t of timers)
            if (clip >= t.when && t.fn) {
              t.fn()
              t.fn = null
            }
        }
        window.dispatchKey = (code) => {
          for (let type of ['keydown', 'keyup']) window.dispatchEvent(new KeyboardEvent(type, { code }))
        }
        document.getElementById('loading').hidden = true
        await dev.sound.ready
        dev.sound.activate()
        window.lastTime = -0.1
        window.travel = (age) => {
          dev.pilot.startTour()
          dev.pilot.lift = 1
          dev.pilot.age = age
          dev.pilot.sailClock = age
          dev.pilot.advance(0.01, clip, dev.ui.input())
          dev.pilot.yaw = dev.pilot.lookYaw
          dev.pilot.pitch = dev.pilot.lookPitch
          dev.pilot.bank = 0
        }
      },
      { portrait, opening },
    )
    const startTime = Date.now()
    for (let i = 0; i < Math.round(duration * fps); i++) {
      const render = !remix && (!proof || i % (opening ? fps / 2 : fps) === 0)
      const state = await p.evaluate(opening ? openingStep : filmStep, { i, fps, portrait, render })
      if (proof) {
        if (render)
          await p.screenshot({
            type: 'jpeg',
            quality: 90,
            path: join(board, String(i / fps).padStart(3, '0') + '.jpg'),
          })
      } else if (!remix) {
        const data = await p.screenshot({ type: 'jpeg', quality: 96, timeout: 18000 })
        if (!encode.stdin.write(data)) await once(encode.stdin, 'drain')
      }
      if (i % Math.round(fps * 2) === 0) {
        if (errors.length) throw Error(errors.join('\n'))
        console.log(
          'movie',
          i / fps,
          's',
          state.join(' '),
          'elapsed',
          ((Date.now() - startTime) / 1000).toFixed(1),
        )
      }
    }
    if (proof) return
    encode?.stdin.end()
    await p.evaluate(async () => {
      const buf = await dev.sound.ctx.startRendering()
      const l = buf.getChannelData(0),
        r = buf.getChannelData(1)
      const both = new Float32Array(l.length * 2)
      for (let j = 0; j < l.length; j++) {
        both[j * 2] = l[j]
        both[2 * j + 1] = r[j]
      }
      window.audio = new Uint8Array(both.buffer)
    })
    const bytes = await p.evaluate(() => audio.length)
    fs.writeFileSync(pcm, '')
    for (let i = 0; i < bytes; i += 512 * 1024) {
      const chunk = await p.evaluate((i) => {
        let s = '',
          a = audio.subarray(i, i + 512 * 1024)
        for (let j = 0; j < a.length; j += 8192) s += String.fromCharCode(...a.subarray(j, j + 8192))
        return btoa(s)
      }, i)
      fs.appendFileSync(pcm, Buffer.from(chunk, 'base64'))
    }
    const [status] = done ? await done : [0]
    if (status !== 0 || bytes !== duration * 48000 * 8 || errors.length)
      throw Error('Capture failed ' + errors.join(' '))
    const ready = join(dir, 'ready.mp4')
    execFileSync('ffmpeg', [
      '-nostdin',
      '-v',
      'error',
      '-y',
      '-i',
      remix ? resolve('成品', portrait ? '黄枫谷-竖屏入谷.mp4' : '黄枫谷-实机游览.mp4') : raw,
      '-f',
      'f32le',
      '-ar',
      '48000',
      '-ac',
      '2',
      '-i',
      pcm,
      '-map',
      '0:v',
      '-map',
      '1:a',
      '-c:v',
      'copy',
      '-c:a',
      'aac',
      '-b:a',
      '192k',
      '-af',
      'loudnorm=I=-17:TP=-1.5:LRA=10,aresample=48000,afade=t=in:st=0:d=0.45,afade=t=out:st=' +
        (duration - 1.7) +
        ':d=1.7',
      '-metadata',
      'title=黄枫谷 · ' + (opening ? '穿云入谷' : portrait ? '步入山门' : '御剑行'),
      '-movflags',
      '+faststart',
      ready,
    ])
    execFileSync('ffmpeg', ['-nostdin', '-v', 'error', '-xerror', '-i', ready, '-f', 'null', '-'])
    fs.mkdirSync('成品', { recursive: true })
    const dest = join(
      '成品',
      opening
        ? portrait
          ? '黄枫谷-竖屏穿云.mp4'
          : '黄枫谷-穿云入谷.mp4'
        : portrait
          ? '黄枫谷-竖屏入谷.mp4'
          : '黄枫谷-实机游览.mp4',
    )
    fs.renameSync(ready, dest)
    console.log(dest, duration + 's')
  } finally {
    if (encode && !encode.stdin.writableEnded) encode.stdin.end()
    await b.close()
  }
}

execFileSync('ffmpeg', ['-version'], { stdio: 'ignore' })
const server = await createServer({
  server: { host: '127.0.0.1', port: 5197, hmr: false, open: false },
  logLevel: 'error',
})
const dir = fs.mkdtempSync(resolve('.capture-'))
try {
  await server.listen()
  const origin = server.resolvedUrls.local[0]
  for (const portrait of [true, false]) {
    if (process.argv.includes('--portrait') && !portrait) continue
    if (process.argv.includes('--landscape') && portrait) continue
    await capture(new URL(opening ? '?dev=1' : '?dev=1&capture=1', origin).href, dir, portrait)
  }
} finally {
  await server.close()
  fs.rmSync(dir, { recursive: true, force: true })
}
