import { K, PI, mix, abs, cos, sin, clamp, random, shade } from './mesh.js'
import { estates, landHeight, altitude } from './terrain.js'
import { maple, pine } from './grove.js'
import { prop } from './props.js'
import { lantern, board } from './temples.js'
const halves = [-1, 1]
const ash = 0xb4ac94,
  deep = 0x513226,
  red = 0x8a3824,
  bronze = 0xbf8632
const tile = 0x354b47
// Hipped pavilion roofs, with a bowed section and a kicked eave at each corner.
export function glazedRoof(
  b,
  y,
  width,
  depth,
  height,
  lift = 0.7,
  color = tile,
  trim = 0xa48350,
  ridge = 0.68,
  quality = 1,
) {
  const w = width * 0.5,
    d = depth * 0.5,
    r = w * ridge
  for (let side = 0; side < 4; side++) {
    const wide = side % 2 === 0
    const u = wide ? w : d
    function spot(t, v) {
      const a = t * 2 - 1
      const x = wide ? mix(w, r, v) * a : r + (w - r) * (1 - v)
      const z = wide ? d * (1 - v) : d * (1 - v) * a
      const rim = Math.pow(Math.abs(a), 4)
      return [
        side < 2 ? x : -x,
        y + height * v * (0.53 + 0.47 * v) + lift * (1 - v) * rim,
        side === 0 || side === 3 ? z : -z,
        (2 * u * t) / 0.235,
        v * depth * 1.4,
      ]
    }
    const n = quality ? 10 : 6
    b.grid(K.tile, color, n, quality ? 4 : 2, spot)
    let old = spot(0, 0)
    for (let j = 1; j <= n; j++) {
      const p = spot(j / n, 0)
      const low = (q) => [q[0], q[1] - 0.22, q[2]]
      b.quad(K.wood, deep, low(old), low(p), p, old)
      if (wide && quality) b.rod(K.gold, trim, old, p, 0.065, 0.066, 4)
      old = p
    }
    if (wide)
      for (let q of [0, 1]) {
        const count = quality ? 4 : 2
        for (let k = 1; k <= count; k++)
          b.rod(K.gold, trim, spot(q, (k - 1) / count), spot(q, k / count), 0.104, 0.103, 4)
        const end = spot(q, 0)
        b.rod(K.gold, trim, end, [1.034 * end[0], end[1] + 0.48 * lift, 1.034 * end[2]], 0.115, 0.05, 4)
      }
  }
  b.box(K.gold, trim, 0, y + height, 0, 2 * r + 0.57, 0.26, 0.31)
  for (const s of halves)
    b.rod(K.gold, trim, [r * s, y + height, 0], [(r + 0.49) * s, y + height + 0.56, 0], 0.197, 0.074, 5)
}

export function lodge(b, x, y, z, w, d, floors, a, stone, roofColor = tile, rich = false) {
  b.at(x, y, z, a, 1, () => {
    const trim = rich ? 0xc8a057 : 0x806745
    const pillar = rich ? red : deep
    const H = Math.min(5.42, 3.23 + w * 0.093)
    b.box(K.wall, ash, 0, 0.19, 0, w + 1.72, 0.38, d + 1.94)
    b.box(K.floor, 0xbab7a4, 0, 0.43, 0, w + 1.81, 0.12, d + 2.14)
    b.box(K.stone, ash, 0, 0.118, d * 0.5 + 1.31, w * 0.38, 0.236, 0.66)
    b.box(K.stone, ash, 0, 0.346, d * 0.5 + 1.06, w * 0.35, 0.232, 0.36)
    let base = 0.49
    for (let j = 0; j < floors; j++) {
      const h = j > 0 ? H * 0.91 : H
      b.box(K.wall, stone, 0, base + h * 0.495, 0, w, h * 0.99, d)
      for (const s of halves) {
        const n = Math.max(2, Math.ceil(w / 3))
        const span = w / n
        for (let i = 0; i < n; i++) {
          let q = (i + 0.5 - n * 0.5) * span
          const door = j === 0 && Math.abs(q) < 1.7 && s === 1
          const bottom = door ? 0.12 : h * 0.282,
            top = h * 0.73,
            F = s * (d * 0.5 + 0.08)
          b.box(K.wood, pillar, q, base + (top + bottom) * 0.5, F, span * 0.88, top - bottom + 0.14, 0.13)
          b.quad(
            door ? K.wood : K.screens,
            door ? pillar : rich ? 0xf4bd6d : 0xb8a476,
            [q - span * 0.39, base + bottom, F * 1.027],
            [q + span * 0.39, base + bottom, F * 1.027],
            [q + span * 0.39, base + top, F * 1.027],
            [q - span * 0.39, base + top, F * 1.027],
          )
        }
        b.box(K.wood, pillar, 0, base + h - 0.39, s * (d * 0.5 + 0.4), w + 1.25, 0.5, 0.76)
        b.box(K.wood, 0x473329, s * w * 0.49, base + 0.21, 0, 0.262, 0.42, d + 0.35)
        if (rich || s === 1)
          for (let l = 0; l <= n; l++)
            b.box(K.wood, pillar, (l - n * 0.5) * span, base + h * 0.5, s * (d * 0.5 + 0.57), 0.217, h, 0.223)
      }
      const rise = Math.min(h * 0.91, d * 0.402)
      glazedRoof(
        b,
        base + h,
        w + 2.86,
        d + 2.92,
        rise,
        rich ? 1.24 : 0.78,
        roofColor,
        trim,
        w > d ? 0.66 : 0.38,
        +rich,
      )
      base += h + rise * 0.63
      w *= 0.83
      d *= 0.82
    }
  })
}
export function fence(b, x, y, z, w, a, h = 2.08, stone = 0x97371e) {
  b.at(x, y, z, a, 1, () => {
    b.box(K.wall, stone, 0, h * 0.5, 0, w, h, 0.54)
    b.box(K.stone, 0x969285, 0, 0.23, 0, w, 0.46, 0.76)
    b.box(K.wood, deep, 0, h, 0, w, 0.217, 0.768)
    for (let s of halves)
      b.quad(
        K.tile,
        tile,
        [-w * 0.5, h, s * 0.59],
        [w * 0.5, h, s * 0.59],
        [w * 0.5, h + 0.39, 0],
        [-w * 0.5, h + 0.39, 0],
        w * 5,
        2,
      )
    const n = Math.ceil(w / 7.6)
    for (let j = 0; j <= n; j++)
      b.box(K.wood, shade(stone, 0.81), w * (j / n - 0.5), h * 0.5, 0, 0.46, h + 0.27, 0.66)
  })
}
function walled(b, w, d, wall) {
  for (const s of halves) {
    fence(b, s * (w + 4) * 0.5, 0, d, w - 4, 0, 2.06, wall)
    fence(b, s * w, 0, 0, d * 2, PI * 0.5, 2.08, wall)
  }
  fence(b, 0, 0, -d, 2 * w, 0, 2.1, wall)
  for (const s of halves) {
    for (const v of halves) b.pole(K.wood, red, 3.47 * s, 0, d + v * 1.43, 4.36, 0.24, 0.234, 7)
    b.box(K.enamel, red, 0, 3.95, d + s * 1.43, 8.85, 0.61, 0.65)
  }
  b.at(0, 0, d, 0, 1, () => glazedRoof(b, 4.36, 10.6, 5.35, 2.4, 0.91, tile, bronze, 0.75, 0))
}
export function estate(b, i) {
  const [x, z, w, d, y, r, l, a] = estates[i]
  const rng = random(5298 + i * 36)
  const plaster = [0xd5ceb0, 0xe0d8bf, 0xbfb593, 0xd6ccaf][i % 4]
  const wall = l === 0 ? 0xbb5235 : l === 1 ? 0xdfd2b4 : 0xbd7631
  const jade = [0x3b5153, 0x33464e, 0x385151, 0x414647, 0x325551][i % 5]
  const rise = l === 0 ? 3.22 : 1.18
  b.at(x, y + 0.17, z, a, 1, () => {
    b.box(K.wall, 0x9d9585, 0, -3.43, 0, w * 2, 6.55, d * 2)
    b.box(K.floor, 0xabac98, 0, -0.11, 0, w * 2 + 0.15, 0.228, d * 2 + 0.15)
    walled(b, w - 1.7, d - 2.6, wall)
    if (l === 1) {
      // Narrow staggered dwellings gather along lanes beside the pass.
      const rows = Math.floor((d * 2 - 6) / 9.63),
        cols = w > 28 ? 2 : 1
      for (const s of halves) {
        for (let j = 0; j < rows; j++)
          for (let k = 0; k < cols; k++) {
            const zz = (j - (rows - 1) * 0.5) * ((d * 2 - 7) / rows)
            lodge(
              b,
              s * (w / cols) * (k + 0.509),
              0.015,
              zz,
              6.88,
              5.59,
              rng() > 0.46 ? 2 : 1,
              -s * PI * 0.5,
              plaster,
              jade,
            )
          }
        for (let j = 0; j < 4; j++) pine(b, s * rng(3.5, 4.6), 0, rng(-d + 2, d - 3), rng(5, 9), j, 0)
      }
    } else {
      const W = w * 1.21
      b.box(K.wall, 0xbcb39f, 0, rise * 0.5, -d * 0.414, W, rise, d * 0.83)
      b.box(K.stone, 0xd2c9ae, 0, rise, -d * 0.414, W + 0.26, 0.22, d * 0.83 + 0.34)
      const n = Math.ceil(rise / 0.202)
      for (let j = 0; j < n; j++)
        b.box(K.stone, 0xc6bea3, 0, ((j + 0.54) * rise) / n, 0.43 * (n - j), w * 0.439, 0.25, 0.56)
      const deepHall = Math.min(12.9, d * 0.465),
        span = Math.min(25, w * 0.77)
      lodge(
        b,
        0,
        rise + 0.111,
        -d * 0.419,
        span,
        deepHall,
        i === 4 ? 3 : i % 2 === 0 || l === 2 ? 2 : 1,
        0,
        red,
        i === 4 ? 0x997334 : jade,
        true,
      )
      for (const s of halves) {
        const width = Math.min(d * 0.81, 14)
        lodge(
          b,
          s * w * 0.77,
          0.03,
          -d * 0.36,
          width,
          Math.min(w * 0.168, 7),
          l === 2 ? 2 : 1,
          -s * PI * 0.5,
          plaster,
          jade,
        )
        if (w > 31) {
          lodge(b, s * w * 0.748, 0.03, d * 0.452, d * 0.58, 6, l === 2 ? 1 : 2, -s * PI * 0.5, plaster, jade)
          lodge(b, s * w * 0.315, 0.02, d * 0.629, Math.min(12, w * 0.264), d * 0.254, 1, PI, plaster, jade)
        } else lodge(b, s * w * 0.562, 0.02, d * 0.46, w * 0.462, 5.1, 1, PI, plaster, jade)
        for (let j = 0; j < 5; j++) {
          const xx = (j < 2 ? w * 0.566 : w * 0.27) * s,
            zz = j < 2 ? rng(-d * 0.58, 0) : rng(d * 0.09, d * 0.29)
          pine(b, xx, j < 2 ? rise : 0.06, zz, rng(4.55, 9.39), j, 0)
        }
        maple(b, s * w * 0.526, 0.05, d * 0.374, rng(6, 10), a, 0, 1)
        if (w > 35) lantern(b, s * 3.49, 3.65, d - 0.85, 0.74)
      }
    }
    for (let s of halves)
      for (let j = -2; j <= 2; j++) {
        const width = rng(1.34, 2.86)
        prop(b, 3 + ((i + j + 8) % 6), j * w * 0.44, -1.53, s * (d + 0.79), width, rng(-3, 3))
      }
  })
}
export const hamlets = Array.from({ length: 5 }, (_, k) => [
  '群院' + k,
  (b) => {
    for (let i = 4 * k; i < 4 * k + 4; i++) estate(b, i)
  },
])
