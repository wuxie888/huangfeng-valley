// Bake the diffuse + coverage of four leaf clusters from a recursive 3-D twig model.
// R stores reflected light, G the amount of woody material. Each tree in the game
// builds its own pitched trunk and multiple independent crowns.
import { random, TAU, cos, sin, clamp } from '../src/world/mesh.js'
import { execFileSync } from 'node:child_process'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { writeFileSync, unlinkSync } from 'node:fs'
const S = 512,
  n = 3,
  w = S * n,
  H = w * 2,
  pixels = Buffer.alloc(4 * S * S * 4)
const rand = random(324216)
for (let tree = 0; tree < 4; tree++) {
  const pine = tree > 1
  const rgb = new Uint8Array(w * w * 2)
  const depth = new Float32Array(w * w).fill(-99)
  const leaf = (x, y, z, a, b, hue, luminance, wood, strength) => {
    const cx = (x + 0.5) * w,
      cy = (0.5 - y) * w
    const m = Math.hypot(a, b)
    const u = a / m,
      v = b / m
    const R = m * w,
      D = strength * w
    const extent = Math.ceil(R + D)
    for (let j = Math.max(0, Math.floor(cy - extent)); j < Math.min(w, cy + extent); j++)
      for (let i = Math.max(0, Math.floor(cx - extent)); i < Math.min(w, cx + extent); i++) {
        const r = (i - cx) * u - (j - cy) * v,
          q = (i - cx) * v + (j - cy) * u
        const t = r / R
        if (Math.abs(t) > 1) continue
        const f = q / D
        if (Math.abs(f) > 1 - t * t) continue
        const index = j * w + i
        if (z <= depth[index]) continue
        depth[index] = z
        rgb[2 * index] =
          255 * clamp(luminance * (0.95 + 0.09 * t - 0.126 * Math.abs(f) + (Math.abs(f) < 0.08 ? 0.11 : 0)))
        rgb[2 * index + 1] = wood ? 255 : hue
      }
  }
  const twig = (x, y, z, a, b, l, r) => {
    let angle = a + rand(-0.37, 0.37)
    let X = x + l * cos(angle) * cos(b),
      Y = y + l * sin(angle),
      Z = z + l * cos(angle) * sin(b)
    if (r > 0) {
      leaf(
        0.5 * (x + X),
        0.5 * (y + Y),
        z,
        l * cos(angle) * cos(b) * 0.54,
        l * sin(angle) * 0.54,
        0,
        0.31,
        true,
        0.00086 * r,
      )
      for (let i = 0; i < (r === 3 ? 6 : 4); i++) {
        const t = rand(0.35, 1.1)
        twig(
          x + (X - x) * t,
          y + (Y - y) * t,
          z + (Z - z) * t,
          angle + rand(-1.76, 1.76),
          b + rand(-1.65, 1.65),
          l * rand(0.41, 0.71),
          r - 1,
        )
      }
    } else {
      const size = rand(0.015, 0.042)
      const hue = rand(0, 33)
      const light = clamp(0.55 + Y * 0.86 + 0.37 * Z - X * 0.36 + rand(-0.226, 0.186), 0.28, 1.18)
      for (let j = 0; j < (pine ? 12 : 6); j++) {
        const c = rand(0, 6.28),
          d = size * rand(0.28, 1.2)
        const px = X + d * cos(c),
          pz = Z + rand(-size, size),
          py = Y + d * sin(c)
        const a = pine ? angle + rand(-0.8, 0.8) : rand(-3, 3),
          len = pine ? rand(0.007, 0.026) : rand(0.004, 0.013)
        leaf(
          px,
          py,
          pz,
          len * cos(a),
          len * sin(a),
          hue,
          light * rand(0.65, 1.32),
          false,
          len * rand(pine ? 0.07 : 0.29, pine ? 0.127 : 0.74),
        )
      }
    }
  }
  for (let i = 0; i < 24; i++) {
    const ang = rand(0, TAU),
      r = rand(0.055, 0.216)
    twig(
      cos(ang) * r,
      rand(-0.072, 0.091) + sin(ang) * r * (pine ? 0.39 : 0.9),
      rand(-0.158, 0.158),
      ang,
      rand(-1.1, 1.1),
      rand(0.049, 0.126),
      3,
    )
  }
  for (let y = 0; y < S; y++)
    for (let x = 0; x < S; x++) {
      let sum = 0,
        color = 0,
        k = 0
      for (let j = 0; j < n; j++)
        for (let i = 0; i < n; i++) {
          const m = (y * n + j) * w + x * n + i
          if (depth[m] < -1) continue
          sum += rgb[m * 2]
          color += rgb[m * 2 + 1]
          k++
        }
      const dest = 4 * ((y + S * (tree >> 1)) * S * 2 + x + S * (tree % 2))
      if (k) {
        pixels[dest] = sum / k
        pixels[dest + 1] = color / k
        pixels[dest + 2] = 100
        pixels[dest + 3] =
          ((255 * k) / (n * n)) * clamp((S * 0.48 - Math.hypot(x - S / 2, y - S / 2)) / (S * 0.075))
      }
    }
}
const path = join(tmpdir(), 'maples-' + process.pid + '.rgba')
writeFileSync(path, pixels)
try {
  execFileSync('ffmpeg', [
    '-loglevel',
    'error',
    '-y',
    '-f',
    'rawvideo',
    '-pixel_format',
    'rgba',
    '-video_size',
    S * 2 + 'x' + S * 2,
    '-i',
    path,
    '-frames:v',
    '1',
    '-c:v',
    'libwebp',
    '-quality',
    '94',
    'public/art/tufts.webp',
  ])
} finally {
  unlinkSync(path)
}
