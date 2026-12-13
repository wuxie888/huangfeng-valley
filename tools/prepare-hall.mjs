// Offline derivatives of the existing 119 s film and the 21 gallery plates.
// Run from the project root after rebuilding the gallery and recording the tour.
import { execFileSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, rmSync, statSync, copyFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { tmpdir } from 'node:os'
import { plates } from './plates.mjs'

const root = resolve('public/hall')
const work = mkdtempSync(resolve(tmpdir(), 'hfg-hall-'))
const ff = (...args) =>
  execFileSync('ffmpeg', ['-nostdin', '-hide_banner', '-loglevel', 'error', '-xerror', '-y', ...args], {
    stdio: 'inherit',
  })
mkdirSync(root, { recursive: true })
try {
  if (!process.argv.includes('--film-only')) {
    for (const [i, { title }] of plates.entries()) {
      const n = String(i + 1).padStart(2, '0')
      const output = resolve(work, n + '.webp')
      ff(
        '-i',
        resolve('成品/游山册', n + '-' + title + '.jpg'),
        '-vf',
        'scale=1280:-2:flags=lanczos',
        '-frames:v',
        '1',
        '-c:v',
        'libwebp',
        '-compression_level',
        '5',
        '-quality',
        '80',
        output,
      )
      copyFileSync(output, resolve(root, n + '.webp'))
    }
    console.log('Prepared ' + plates.length + ' plates.')
  }
  if (!process.argv.includes('--plates-only')) {
    const source = resolve('成品/黄枫谷-实机游览.mp4')
    const output = resolve(work, 'tour.mp4')
    // Bound the download size with a two-pass encode. Do not touch the original.
    const settings = [
      '-threads',
      '3',
      '-i',
      source,
      '-map',
      '0:v:0',
      '-vf',
      'scale=1152:648:flags=lanczos',
      '-c:v',
      'libx264',
      '-threads',
      '5',
      '-preset',
      'medium',
      '-b:v',
      '1130k',
      '-g',
      '75',
      '-pix_fmt',
      'yuv420p',
      '-passlogfile',
      resolve(work, 'tour'),
    ]
    ff(...settings, '-pass', '1', '-an', '-f', 'null', '-')
    ff(
      ...settings,
      '-pass',
      '2',
      '-map',
      '0:a:0',
      '-c:a',
      'aac',
      '-b:a',
      '128k',
      '-movflags',
      '+faststart',
      output,
    )
    ff('-i', output, '-f', 'null', '-')
    copyFileSync(output, resolve(root, 'tour.mp4'))
    console.log('Tour, ' + (statSync(output).size / 1048576).toFixed(2) + ' MiB')
  }
} finally {
  rmSync(work, { recursive: true, force: true })
}
