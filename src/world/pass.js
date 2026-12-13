import { K, PI, TAU, sin, cos, mix, plus, shade, random, clamp } from './mesh.js'
import { board, lantern, roof, gate, rail, dougong, tower, bridge } from './temples.js'
import { crag, rock } from './mountains.js'
import { pine, maple, scrub, fallen, tendrils } from './grove.js'

// All dimensions are in world metres. The stepped threshold and the rest of the
// valley form a single continuous walk, including the water courts and the gallery.
export const thresholdZ = 116
export const pathY = -2.4
export const flights = [{ z: 124.2, n: 24, step: 0.55, rise: 0.165 }]
const rng = random(189717)
const sides = [-1, 1]
const cinnabar = 0x9b3321,
  darkRed = 0x5d2217,
  chestnut = 0x492119,
  ink = 0x223237
const aged = 0xb7a384,
  pale = 0xccbea6,
  bronze = 0x57604e,
  gilt = 0xc8944b,
  creek = 0x1b5854

export function passHeight(z) {
  return pathY - flights.reduce((h, f) => h + f.rise * f.n * clamp((z - f.z) / (f.step * f.n)), 0)
}

// A stepped square base with bevels and a lotus panel on four sides.
export function pedestal(b, x, y, z, w, h, tint = aged, ornate = true) {
  b.at(x, y, z, 0, 1, () => {
    const sections = [
      [0, 0.5],
      [0.075, 0.5],
      [0.123, 0.469],
      [0.144, 0.437],
      [0.16, 0.44],
      [0.21, 0.44],
      [0.242, 0.391],
      [0.714, 0.391],
      [0.78, 0.439],
      [0.82, 0.439],
      [0.88, 0.467],
      [0.96, 0.467],
      [1, 0.425],
    ]
    for (let f = 0; f < 4; f++)
      b.at(0, 0, 0, (f * PI) / 2, 1, () => {
        for (let i = 1; i < sections.length; i++) {
          const [a, u] = sections[i - 1],
            [c, d] = sections[i]
          b.quad(
            K.stone,
            shade(tint, i % 4 === 0 ? 1.11 : 0.99),
            [-w * u, h * a, w * u],
            [w * u, h * a, w * u],
            [w * d, h * c, w * d],
            [-w * d, h * c, w * d],
            1,
            1,
            0.87,
          )
        }
        if (ornate) {
          const u = w * 0.35,
            l = h * 0.249,
            t = h * 0.703,
            p = w * 0.392
          b.quad(K.relief, pale, [-u, l, p], [u, l, p], [u, t, p], [-u, t, p])
          const r = Math.min(h * 0.241, w * 0.27)
          const q = h * 0.487
          b.quad(
            K.lotus,
            0xe2d7bb,
            [-r, q - r, p + 0.012],
            [r, q - r, p + 0.012],
            [r, q + r, p + 0.012],
            [-r, q + r, p + 0.012],
          )
        }
      })
    b.box(K.stone, tint, 0, h * 0.957, 0, w * 0.858, h * 0.087, w * 0.858)
  })
}

function vertical(b, x, y, z, w, h, row) {
  b.box(K.wood, chestnut, x, y, z, w + 0.21, h + 0.26, 0.27)
  b.box(K.gold, gilt, x, y, z + 0.144, w + 0.081, h + 0.083, 0.082)
  const l = x - w * 0.5,
    r = x + w * 0.5,
    t = y + h * 0.5,
    u = y - h * 0.5
  b.quad(
    K.plaque,
    0xffffff,
    [l, t, z + 0.191],
    [l, u, z + 0.191],
    [r, u, z + 0.191],
    [r, t, z + 0.191],
    1,
    1,
    1,
    row,
  )
}
function paintedBeam(b, x, y, z, w, h, d, col = chestnut, repeat = 1) {
  b.box(K.wood, col, x, y, z, w, h, d)
  for (const s of sides) {
    for (let j = 0; j < repeat; j++) {
      const l = x - w / 2 + (j * w) / repeat,
        r = l + w / repeat
      b.quad(
        K.damask,
        0xf4debb,
        [l, y - h * 0.414, z + s * d * 0.512],
        [r, y - h * 0.414, z + s * d * 0.512],
        [r, y + h * 0.414, z + s * d * 0.512],
        [l, y + h * 0.414, z + s * d * 0.512],
      )
    }
    b.box(K.gold, gilt, x, y + s * h * 0.465, z, w + 0.08, h * 0.056, d * 1.064)
  }
}
function greatColumn(b, x, z, height, r, scribe, outer) {
  b.at(x, 0, z, 0, 1, () => {
    const toe = r * 2.52
    pedestal(b, 0, 0, 0, r * 3.47, r * 1.64)
    b.lathe(
      K.stone,
      pale,
      0,
      0,
      0,
      [
        [r * 1.61, r * 1.42],
        [r * 1.78, r * 1.396],
        [r * 1.82, r * 1.25],
        [r * 1.94, r * 1.25],
        [r * 2.17, r],
        [r * 2.28, r * 1.115],
        [r * 2.38, r * 1.115],
        [r * 2.42, r],
        [toe, r],
      ],
      24,
    )
    b.pole(K.wood, outer ? darkRed : cinnabar, 0, toe - 0.05, 0, height - toe + 0.08, r * 1.008, r * 0.91, 28)
    for (const y of [toe + 0.31, height - r * 2.76, height - 0.85]) {
      const wid = y < toe + 1 ? r * 1.04 : r * 0.98
      b.pole(K.wood, ink, 0, y - 0.22, 0, 0.44, wid, wid, 24)
      b.pole(K.gold, gilt, 0, y - 0.24, 0, 0.064, wid * 1.014, wid * 1.014, 24)
      b.pole(K.gold, gilt, 0, y + 0.21, 0, 0.064, wid * 1.014, wid * 1.014, 24)
      for (let a = 0; a < 16; a++) {
        b.at(0, y, 0, (TAU * a) / 16, 1, () =>
          b.rod(K.gold, gilt, [0, 0, wid - 0.02], [0, 0, wid + 0.091], 0.078, 0.04, 7, true),
        )
      }
    }
    if (scribe) vertical(b, 0, 0.5 * (height + toe) - 0.76, r * 1.058, 1.61, height - toe - 5.12, scribe)
    dougong(b, 0, height - 0.53, 0, r * 2.38, 2)
  })
}

function brace(b, x, y, z, width) {
  b.at(x, y, z, 0, width, () => {
    // The lower carved brace sits in the corner, ahead of the horizontal lintel.
    for (const s of sides) {
      const path = [
        [0, -0.98, 0, 0.078],
        [0.14 * s, -0.77, 0, 0.096],
        [0.24 * s, -0.47, 0, 0.089],
        [0.46 * s, -0.32, 0, 0.093],
        [0.54 * s, -0.21, 0, 0.082],
        [1.13 * s, 0, 0, 0.051],
      ]
      b.path(K.wood, darkRed, path, 0.075, 9)
      for (const q of sides) {
        b.path(
          K.gold,
          gilt,
          path.map((p) => plus(p, 0, 0.026, q * 0.086)),
          0.012,
          5,
        )
        for (let j = 1; j < 5; j++) {
          const t = (j + 0.5) * 0.2
          let a = path[j]
          const end = [a[0] * 0.88, 0, q * 0.048]
          const r = 0.017 + 0.011 * (1 - t)
          b.rod(K.wood, 0x6c3c24, [a[0], a[1], q * 0.048], end, r, r, 5)
        }
      }
    }
  })
}

// The main portal carries a roof of its own above its two deep eaves.
// The large paired piers are deliberately wider than the human-scale galleries.
export function shanmen(b) {
  b.at(0, pathY, thresholdZ, 0, 1, () => {
    for (const sign of sides) {
      const z = sign * 5.72
      for (const side of sides) {
        const x = side * 11.52
        greatColumn(b, x, z, 21.25, 1.38, sign > 0 ? (side > 0 ? 4 : 5) : 0, false)
        greatColumn(b, side * 15.43, z, 17.3, 1.008, 0, true)
        greatColumn(b, side * 26.49, z, 15.4, 1.107, 0, false)
        greatColumn(b, side * 31.03, z, 13.78, 0.915, 0, true)
        brace(b, x, 18.37, z, 4.44)
        brace(b, side * 26.5, 13.26, z, 2.87)
        paintedBeam(b, side * 21.41, 13.9, z, 19.47, 1.16, 1.31, chestnut, 4)
        paintedBeam(b, side * 21.41, 15.41, z, 20.63, 0.73, 1.55, creek, 6)
        b.box(K.wood, darkRed, side * 21.82, 14.74, z, 19.3, 0.61, 1.21)
        for (let j = 0; j < 6; j++) dougong(b, side * (16 + j * 2.61), 15.36, z, 1.36, 2)
        lantern(b, side * 8.41, 18.49, z + sign * 1.29, 2.63)
        lantern(b, side * 17.59, 13.46, z + sign * 1.13, 1.83)
        lantern(b, side * 24.36, 13.46, z + sign * 1.13, 1.83)
      }
      paintedBeam(b, 0, 18.96, z, 28.21, 1.19, 1.47, darkRed, 5)
      b.box(K.wood, darkRed, 0, 20.28, z, 27.81, 1.64, 1.12)
      paintedBeam(b, 0, 21.75, z, 31.05, 1.41, 1.67, creek, 5)
      b.box(K.wood, creek, 0, 22.98, z + sign * 0.49, 33.42, 1.26, 2.21)
      for (let k = -6; k <= 6; k++) dougong(b, 2.44 * k, 21.2, z + sign * 0.97, 1.89, 2)
      b.at(0, 20.55, z + sign * 2.03, sign === 1 ? 0 : PI, 1, () => {
        b.box(K.wood, chestnut, 0, 0, -0.33, 13.65, 4.66, 1.18)
        for (const d of sides) {
          b.box(K.gold, gilt, 0, 2.18 * d, 0.29, 13.77, 0.127, 0.37)
          b.box(K.gold, gilt, 6.67 * d, 0, 0.29, 0.152, 4.43, 0.43)
        }
        board(b, 0, 0, 0.49, 12.94, 0)
        for (let s of sides)
          for (let v of sides) {
            let points = []
            for (let j = 0; j < 8; j++) {
              let t = j / 7
              points.push([s * (6.66 + t * 2.69), v * (2.14 - t * t * 1.65 + 0.21 * sin(8 * t)), 0.369])
            }
            b.path(K.gold, gilt, points, 0.068)
          }
      })
    }
    for (const s of sides) {
      b.at(s * 11.52, 0, 0, PI / 2, 1, () => {
        paintedBeam(b, 0, 19.14, 0, 14, 1.81, 1.53, darkRed, 3)
        b.box(K.wood, cinnabar, 0, 21.71, 0, 14, 2.51, 1.34)
      })
      b.at(s * 22.93, 0, 0, 0, 1, () => {
        b.box(K.wood, chestnut, 0, 16.86, 0, 19.48, 1.32, 13.98)
        roof(b, 17.44, 24, 17.78, 4.52, 1.99, 0.58, false, 1)
      })
      b.at(s * 34.31, 0, 0, 0, 1, () => {
        b.box(K.wall, aged, 0, 5.01, 0, 6.66, 10.02, 11.94)
        b.box(K.wood, darkRed, 0, 11.68, 0, 6.39, 3.48, 11.73)
        roof(b, 13.02, 11.79, 16.31, 4.6, 1.77, 0.37, false, 1)
      })
    }
    b.box(K.wood, chestnut, 0, 23.88, 0, 30.21, 1.16, 15.83)
    // Recessed coffers under the ceiling continue through the full depth of the gate.
    for (let ix = -3; ix <= 3; ix++)
      for (let iz = -1; iz <= 1; iz++) {
        const x = 3.23 * ix,
          z = iz * 3.36
        b.box(K.wood, creek, x, 23.19, z, 3.11, 0.27, 3.22)
        b.quad(
          K.lotus,
          0xe2ad51,
          [x - 1.41, 23.04, z + 1.41],
          [x + 1.41, 23.04, z + 1.41],
          [x + 1.41, 23.04, z - 1.41],
          [x - 1.41, 23.04, z - 1.41],
        )
        b.box(K.gold, gilt, x - 1.519, 23.04, z, 0.08, 0.14, 3.28)
      }
    for (let i = -2; i <= 2; i++) paintedBeam(b, 0, 22.38, i * 2.53, 22.26, 0.73, 0.65, creek, 7)
    roof(b, 24.31, 37.31, 21.31, 5.59, 2.68, 0.59, false, 2)
    b.box(K.wood, darkRed, 0, 28.87, 0, 23.37, 2.59, 9.01)
    for (const s of sides) {
      paintedBeam(b, 0, 28.68, 4.54 * s, 23.78, 1.4, 0.36, ink, 5)
      for (let j = -5; j <= 5; j++) dougong(b, 2.34 * j, 28.74, 4.85 * s, 1.22, 1)
    }
    roof(b, 30.36, 30.89, 15.72, 5.35, 2.28, 0.56, false, 2)
  })
}

export function processional(b) {
  const low = passHeight(141)
  // Rising forecourt, broad enough that a whole procession can enter abreast.
  b.box(K.wall, aged, 0, pathY - 5.2, 115.5, 78, 10, 17.09)
  b.box(K.floor, pale, 0, pathY - 0.275, 115.57, 78.6, 0.55, 17.26)
  b.box(K.floor, pale, 0, low - 0.36, 159.6, 64, 0.72, 44.56)
  b.box(K.wall, aged, 0, low - 5.83, 159.6, 62.64, 10.67, 43)
  for (const { z, n, step, rise } of flights) {
    for (let j = 0; j < n; j++) {
      const t = pathY - (j + 1) * rise
      const front = z + step * j
      const tone = shade(pale, rng(0.89, 1.04))
      b.box(K.stone, tone, 0, t - 0.24, front + step * 0.5, 52, 0.48, step + 0.012)
      b.box(K.stone, tone, 0, t - 0.045, front + step - 0.017, 52, 0.084, 0.073)
      // Stagger the cut granite joints across each tread.
      const count = j % 2 === 1 ? 23 : 22
      for (let k = 1; k < count; k++) {
        const x = 52 * (k / count - 0.5)
        b.box(K.wall, 0x746958, x, t + 0.0002, front + step * 0.56, 0.016, 0.003, step * 0.902)
      }
    }
    for (const s of sides) {
      for (const [x, wide] of [
        [11.84, 2.91],
        [24.31, 1.62],
      ]) {
        rail(b, [s * (x + wide * 0.5), pathY, z], [s * (x + wide * 0.5), low, z + n * step], 2.38, true)
        if (x < 16)
          rail(b, [s * (x - wide * 0.5), pathY, z], [s * (x - wide * 0.5), low, z + n * step], 2.38, true)
        for (let k = 0; k < 7; k++) {
          const slab = (a, v) => [s * x + a * wide * 0.5, passHeight(z + v * n * step) + 0.115, z + v * n * step]
          b.quad(K.relief, 0xbfae96, slab(-1, (k + 1) / 7), slab(1, (k + 1) / 7), slab(1, k / 7), slab(-1, k / 7))
        }
      }
      for (let i = 0; i < 4; i++) {
        const a = z + 0.65 + i * step * 7
        lantern(b, 9.92 * s, passHeight(a) - 0.2, a, 1.16, true)
      }
      // Wide pedestals for the pair of bronze incense burners.
      pedestal(b, s * 11.78, low, 139.7, 4.51, 1.12)
      censer(b, s * 11.78, low + 1.12, 139.7, 1.46)
      for (let j = 0; j < 4; j++) {
        const zz = 143.4 + j * 7.26
        lantern(b, s * (8.28 + 0.23 * j), low, zz, 1.08, true)
        rail(b, [s * 9.15, low, zz - 3.72], [s * 9.15, low, zz + 3.54], 2.52, true)
      }
    }
  }
  for (const s of sides) {
    crag(b, 21 * s, -10, 143, 26, 40, 100, 0.89, 34)
    crag(b, 17 * s, -7.13, 109, 29, 29, 112, 0.71, 26)
  }
  crag(b, 0, -9, 162, 35, 36, 113, 0.88, 37)
  crag(b, 0, -9, 107, 35, 41, 108, 0.86, 32)
  for (let i = 0; i < 250; i++) {
    const z = rng(120, 160),
      x = rng(-14, 14)
    if (Math.abs(x) > 10.16 && Math.abs(x) < 13.6) continue
    const y = z > 124.2 && z < 137.4 ? pathY - 0.165 * Math.ceil((z - 124.2) / 0.55) : passHeight(z)
    fallen(b, x, y, z, rng(0.59, 1.47), rng(0, TAU))
  }
}

export function censer(b, x, y, z, scale = 1) {
  b.at(x, y, z, 0, scale, () => {
    b.burners.push([...b.world([0, 2.295, 0]), b.tr[5]])
    for (let i = 0; i < 3; i++) {
      const a = (TAU * i) / 3
      b.at(0, 0, 0, a, 1, () => {
        b.path(
          K.enamel,
          bronze,
          [
            [0, 0.04, 0.84, 0.123],
            [0, 0.095, 0.79, 0.167],
            [0, 0.32, 0.62, 0.124],
            [0, 0.71, 0.61, 0.192],
          ],
          0.13,
          10,
        )
        b.pole(K.gold, gilt, 0, 0.038, 0.84, 0.083, 0.198, 0.177)
      })
    }
    b.lathe(
      K.enamel,
      bronze,
      0,
      0,
      0,
      [
        [0.412, 0],
        [0.427, 0.48],
        [0.55, 0.87],
        [0.69, 1.04],
        [0.895, 1.084],
        [1, 1.06],
        [1.13, 0.94],
        [1.192, 0.931],
        [1.249, 1.08],
        [1.369, 1.071],
        [1.36, 0.96],
        [1.28, 0.92],
        [1.274, 0],
      ],
      32,
    )
    for (let [h, r] of [
      [0.635, 1.02],
      [1.013, 1.084],
      [1.291, 1.104],
      [1.35, 1.094],
    ])
      b.pole(K.gold, gilt, 0, h, 0, 0.028, r, r, 32, false)
    for (let j = 0; j < 26; j++)
      b.at(0, 0.83, 0, (j * TAU) / 26, 1, () => {
        b.quad(
          K.lotus,
          0x849677,
          [-0.128, -0.157, 1.086],
          [0.128, -0.157, 1.086],
          [0.128, 0.158, 1.086],
          [-0.128, 0.158, 1.086],
        )
      })
    for (const d of sides) {
      let p = [
        [0.81, 0.97, 0],
        [1.27, 1.09, 0],
        [1.47, 1.56, 0],
        [1.33, 1.78, 0],
        [1.115, 1.67, 0],
        [1.155, 1.49, 0],
      ]
      p.forEach((q) => (q[0] *= d))
      b.path(K.enamel, bronze, p, 0.097, 9)
      b.pole(K.gold, gilt, d * 1.454, 1.5, 0, 0.053, 0.128, 0.128, 9)
    }
    for (let n = -1; n <= 1; n++) {
      const x = n * 0.105
      b.rod(K.wood, 0x8b3321, [x, 1.268, 0], [x * 2.81, 2.25, 0.01], 0.023)
      b.pole(K.glow, 0xd66a32, x * 2.81, 2.245, 0.01, 0.049, 0.024, 0.021, 6)
    }
  })
}

function gallery(b) {
  // The innermost roof disappears into the rock on both sides.
  b.at(0, pathY, 34.82, 0, 1.63, () => gate(b, 3))
  b.box(K.wood, chestnut, 0, 8.31, 21.46, 12.26, 0.67, 26.82)
  for (const s of sides) {
    b.box(K.wood, darkRed, s * 5.17, 7.22, 21.61, 0.5, 0.63, 26.78)
    b.box(K.wood, creek, s * 5.37, 7.72, 21.61, 1.32, 0.49, 26.97)
    for (let i = 0; i < 7; i++) {
      const z = 8.86 + i * 3.662
      const bottom = passHeight(z) + clamp((21.18 - z) / 8.1) * 2.4
      pedestal(b, 5.12 * s, bottom - 0.29, z, 1.37, 1, aged, false)
      b.pole(K.wood, cinnabar, 5.12 * s, bottom + 0.64, z, 6.88 - bottom, 0.444, 0.38, 14)
      b.pole(K.gold, gilt, 5.12 * s, bottom + 0.72, z, 0.085, 0.456)
      dougong(b, 5.12 * s, 6.24, z, 1.26, 1)
      lantern(b, 4.228 * s, 6.67, z, 1.05)
      if (s === -1) paintedBeam(b, 0, 7.032, z, 10.31, 0.53, 0.4, chestnut, 4)
    }
  }
  b.at(0, 8.6, 21.59, PI / 2, 1, () => roof(b, 0, 32.31, 14.37, 3.78, 1.32, 0.75, false, 1))
}

export function canyon(b) {
  const w = 10.52
  const z0 = 26.36,
    z1 = 107.2,
    mid = (z0 + z1) / 2
  b.box(K.floor, pale, 0, pathY - 0.371, mid, w, 0.742, z1 - z0)
  b.box(K.wall, aged, 0, pathY - 4.42, mid, w - 1.03, 7.42, z1 - z0 - 0.24)
  for (const s of sides) {
    b.box(K.floor, aged, s * 13.24, pathY - 0.364, mid, 7.11, 0.728, z1 - z0)
    b.box(K.wall, aged, s * 13.24, pathY - 3.96, mid, 7.07, 6.5, z1 - z0)
    b.box(K.stone, pale, s * 5.13, pathY - 0.145, mid, 0.41, 0.418, z1 - z0)
    b.box(K.stone, pale, s * 9.72, pathY - 0.145, mid, 0.43, 0.418, z1 - z0)
    b.box(K.rock, 0x63887b, 7.39 * s, pathY - 1.76, mid, 5.11, 0.43, z1 - z0)
    for (const z of [32.8, 53.2, 76.21, 99.19]) {
      b.box(K.floor, pale, s * 7.434, pathY - 0.182, z, 4.84, 0.35, 4.88)
      for (const j of sides) rail(b, [s * 5.34, pathY, z + 2.4 * j], [s * 9.52, pathY, z + 2.4 * j], 2.19, true)
    }
    for (let j = 0; j < 9; j++) {
      const z = 39.78 + j * 8.1
      if (j === 4 || j === 5 || j === 7) continue
      lantern(b, 4.7 * s, pathY, z, 1.015, true)
    }
    for (const z of [66.2, 88.2]) {
      b.at(14.15 * s, pathY, z, -PI * 0.5 * s, 1, () => {
        b.box(K.wood, darkRed, 0, 3.88, 0, 15.2, 0.47, 4.88)
        roof(b, 4.16, 18.46, 7.03, 2.14, 0.88, 0.74, false, 1)
        for (let a = 0; a < 5; a++)
          for (const d of sides) {
            const x = 7.3 * (0.5 * a - 1)
            b.pole(K.wood, cinnabar, x, 0, 2 * d, 3.82, 0.203, 0.171, 10)
            b.pole(K.stone, pale, x, 0, 2 * d, 0.32, 0.311)
            dougong(b, x, 3.05, d * 2, 0.549, 0)
            if (d === 1 && a < 4) lantern(b, x + 1.69, 3.42, 2.2, 0.8)
          }
        paintedBeam(b, 0, 3.61, 2.17, 15, 0.49, 0.29, darkRed, 4)
      })
    }
  }
  gallery(b)
  for (const z of [32, 57, 81]) {
    crag(b, 0, pathY - 2.61, z, 21, 23, 100, 0.787, 28)
  }
  // The stream borders gently break up the long run of carved stone.
  banks(b)
  for (let j = 0; j < 278; j++) {
    const z = rng(28, 108),
      x = rng(-4.8, 4.8)
    if (Math.abs(x) < 2.6 && rng() < 0.76) continue
    fallen(b, x, pathY + 0.004, z, rng(0.67, 1.35), rng(0, TAU))
  }
}

export function gorge(b) {
  // Stone walls flank the walk but leave a clean aperture on the central axis.
  for (const s of sides) {
    const spires =
      s < 0
        ? [
            [62, 157, 75, 26, 31],
            [64, 108, 132, 33, 38],
            [38, 81, 67, 19, 28],
            [51, 46, 103, 31, 29],
            [32, 35, 62, 15, 21],
            [24, 18, 32, 13, 13],
          ]
        : [
            [57, 141, 72, 32, 28],
            [72, 114, 102, 31, 41],
            [44, 88, 98, 26, 32],
            [36, 58, 66, 24, 25],
            [37, 28, 113, 24, 28],
            [21, 17, 42, 11, 13],
          ]
    for (const [x, z, y, w, d] of spires) {
      crag(b, s * x, y, z, w, d, y + 107, 0.112, 43, K.cliff, 0.29 * s)
      for (let i = 0; i < 5; i++) {
        const r = w * rng(0.22, 0.46)
        const X = (x - rng(0.33, 0.65) * w) * s
        const Z = z + rng(-0.85, 0.85) * d
        const Y = y * rng(0.28, 0.91)
        crag(b, X, Y, Z, r, r * rng(0.67, 1.41), Y + 99, 0.11, 26, K.cliff, 0.31 * s)
        pine(b, X, Y - 0.41, Z, rng(4.4, 8.82), s < 0 ? 0 : PI, 0)
      }
    }
    for (let i = 0; i < 39; i++) {
      let x = rng(17.22, 25.16)
      const z = rng(14, 110)
      const r = rng(2.96, 6.12)
      let y = rng(4.25, 26.4)
      if (z < 29) x = rng(11.1, 15.42)
      if (z > 100) x += 4.28
      crag(b, s * x, y, z, r, r * rng(1.01, 1.6), y + 80, 0.22, 19, K.cliff, 0.31 * s)
      pine(b, s * x, y - 0.53, z, rng(4.1, 9.52), s < 0 ? 0 : PI, 1)
    }
    for (let i = 0; i < 105; i++) {
      let x = rng(13.84, 18.5)
      const z = rng(12, 108)
      if (z < 30) x -= 5.12
      if (z > 56 && z < 96) x += 3.17
      let r = rng(1.19, 3.11)
      rock(b, x * s, pathY + r * 0.17, z, r, r * 1.37, r * rng(0.89, 1.91), i % 3 === 0)
      scrub(
        b,
        (x - r * 0.69) * s,
        pathY + r * 0.05,
        z,
        r * 1.64,
        i % 3 ? K.shrub : K.fern,
        i % 3 === 1 ? 0xbfa553 : 0x769c85,
      )
      if (i % 6 === 1) pine(b, x * s, pathY + r * 0.37, z, rng(4.11, 9.51), s < 0 ? 0 : PI, 1)
    }
    for (let i = 0; i < 62; i++) {
      const x = rng(14.8, 37.88),
        z = rng(138.4, 181)
      let r = rng(1.19, 4.2)
      rock(b, x * s, -6.41, z, r, r * 1.15, r * 1.43, true, 13)
      scrub(b, (x - r * 0.58) * s, -6.31, z, r * 1.35, i % 3 ? K.shrub : K.fern, i % 3 === 1 ? 0xbcb366 : 0x739d83)
    }
    for (let j = 0; j < 12; j++) {
      const x = rng(14.11, 32.53),
        z = rng(139.8, 167)
      if (j % 3 === 1)
        maple(
          b,
          s * x + (s === 1 && j === 1 ? 1.79 : 0),
          -6.53,
          z,
          rng(8.17, 15.36),
          rng(0, TAU),
          0,
          s === 1 ? 1 : 0,
        )
      else pine(b, s * x, -6.33, z, rng(8.64, 16.61), rng(0, TAU), 1)
    }
    for (const z of [43.35, 54.01, 93.6, 103.97]) {
      if ((z === 54.01 && s === 1) || (z === 93.6 && s === -1))
        maple(b, s * 11.32, -2.56, z, 9.55, s < 0 ? -0.3 : PI, 1, s < 0 ? 1 : 0)
      else pine(b, s * 11.52, -2.56, z, 8.25, s < 0 ? 0 : PI, 1)
    }
    tower(b, s * 39.6, 10.61, 96, s * 0.21, 1.5, s === 1 ? 5 : 3, 0)
    crag(b, s * 39.6, 10.6, 96, 17.87, 15.34, 116, 0.76, 32)
  }
  pine(b, 15.41, -6.4, 143.63, 11.68, PI * 0.83, 2)
  maple(b, -16.47, -6.33, 142.71, 12.47, -0.03, 1, 1)
  for (let i = 0; i < 20; i++) {
    let x = rng(-39, 44),
      z = rng(186, 226)
    let r = rng(5.15, 12.51),
      y = rng(4.5, 36)
    crag(b, x, y, z, r, r * 1.37, y + 79, 0.184, 24)
    pine(b, x, y - 0.15, z, r * 0.77, PI / 2, 1)
  }
}

function banks(b) {
  const dice = random(7287)
  for (let sign of [-1, 1]) {
    for (let i = 0; i < 47; i++) {
      const z = dice(28, 106)
      if ([32.8, 53.2, 76.21, 99.19].some((a) => Math.abs(z - a) < 3.28)) continue
      const w = dice(0.34, 1.81)
      tendrils(b, sign * 9.58, pathY + 0.04, z, w, w * 0.52, -PI * 0.5 * sign, 0xa4c381)
      if (i % 4 === 0) scrub(b, sign * 9.84, pathY + 0.124, z, w * 0.71, K.fern, 0x98b676)
    }
    for (let z of [41.58, 51.23, 63.33, 81.63, 86.62, 92.41, 103.85]) {
      for (let j = 0; j < (b.lite ? 8 : 16); j++) {
        const x = sign * dice(8.21, 9.57)
        const centerZ = z + dice(-1.12, 1.12)
        const r = dice(0.116, 0.318)
        b.at(x, -2.577 + dice(0.003, 0.027), centerZ, dice(0, TAU), r, () => {
          const ink = shade(dice() > 0.5 ? 0x5c8d4c : 0x85973d, dice(0.81, 1.27))
          b.grid(K.solid, ink, 15, 2, (u, v) => {
            const a = TAU * u * 0.941
            const d = v * (1 - 0.053 * sin(a * 4))
            return [
              d * sin(a),
              0.088 * v ** 2 * (0.72 + sin(a * 3.14) * 0.443),
              d * cos(a),
              u,
              v,
              shade(ink, 0.73 + 0.27 * v),
            ]
          })
          if (j % 9 === 1) {
            b.pole(K.solid, 0x54813b, 0, 0, 0, 1.13, 0.064, 0.046, 5)
            for (let k = 0; k < 11; k++) {
              const tint = k % 2 === 0 ? 0xf8b2ab : 0xffdfc2
              b.at(0, 1.13, 0, k * 2.399, 1, () => {
                const height = 0.29 + 0.035 * k
                b.grid(K.solid, tint, 3, 3, (u, v) => {
                  const q = Math.sin(PI * v * 0.994)
                  return [
                    q * 0.454 * (u - 0.5),
                    height * v + 0.053 * (u - 0.5) ** 2,
                    0.16 * q + (0.63 - k * 0.036) * v,
                    u,
                    v,
                    shade(tint, 0.56 + 0.53 * v),
                  ]
                })
              })
            }
            b.pole(K.glow, 0xe5bb3a, 0, 1.143, 0, 0.264, 0.133, 0.169, 7)
          }
        })
      }
    }
  }
}

// The high path is a working walkable bridge above the water court.
export function skyway(b) {
  bridge(b, [-17.6, 22.35, 62.3], [17.6, 22.35, 65.7], 4.56, 3.8, true)
  b.at(0, 0, 64, -Math.atan2(3.4, 35.2), 1, () => {
    const dice = random(12335)
    // A single bronze bell hangs below the crown of the arch.
    b.pole(K.gold, bronze, 0, 23.41, 0, 1.16, 0.079, 0.113)
    b.lathe(
      K.enamel,
      0x896641,
      0,
      22.21,
      0,
      [
        [0.14, 0.63],
        [0.055, 0.69],
        [0, 0.74],
        [0.08, 0.822],
        [0.217, 0.674],
        [0.92, 0.515],
        [1.158, 0.41],
        [1.29, 0.04],
      ],
      22,
    )
    for (const [h, r] of [
      [0.19, 0.708],
      [0.91, 0.547],
      [1.07, 0.481],
    ])
      b.pole(K.gold, gilt, 0, 22.21 + h, 0, 0.055, r, r, 22, false)
    b.pole(K.gold, 0xb8904e, 0, 22, 0, 0.63, 0.069)
    b.pole(K.wood, darkRed, 0, 21.08, 0, 1, 0.111, 0.036)
    for (const s of sides) {
      // Gatehouses perched on the cliff abutments.
      const x = s * 15.83
      for (const k of sides)
        for (const f of sides) {
          const X = x + k * 1.83,
            z = f * 2.56
          b.pole(K.wood, darkRed, X, 22.17, z, 5.13, 0.243, 0.207, 12)
          b.pole(K.stone, aged, X, 22.17, z, 0.56, 0.365, 0.331, 10)
          b.pole(K.gold, gilt, X, 22.77, z, 0.081, 0.265)
          dougong(b, X, 26.14, z, 0.934, 1)
          lantern(b, X - k * 0.61, 26.41, z, 1)
        }
      paintedBeam(b, x, 26.86, 0, 4.84, 0.69, 6.02, ink, 2)
      b.at(x, 27.26, 0, PI / 2, 1, () => roof(b, 0, 8.7, 6.87, 2.53, 1.13, 0.47, false, 1))
      b.at(0, 25.32, 2.445 * s, s > 0 ? 0 : PI, 1, () => {
        const r = 0.65
        b.box(K.stone, aged, 0, 0, -0.073, 1.47, 1.49, 0.32)
        b.quad(K.lotus, 0xbba778, [-r, -r, 0.1], [r, -r, 0.1], [r, r, 0.1], [-r, r, 0.1])
        for (let j = 0; j < 21; j++) {
          const t = dice(0.087, 1),
            x = t * 16 * (j % 2 === 0 ? 1 : -1)
          const y = 26.15 - 3.8 * (x / 17.6) ** 2
          const a = dice(1.22, 3.1)
          tendrils(b, x, y - 25.53, -0.21, a, a * dice(0.31, 0.91), 0, 0x8e9e6a)
        }
      })
      for (let j = 0; j < 3; j++) {
        // Small votive banners fall from the stone bridge.
        const x = (9.15 + j * 1.72) * s
        const y = 26.15 - 3.8 * (x / 17.6) ** 2 - 0.22
        const drop = [4.53, 5.98, 7.45][j]
        const col = j === 1 ? 0xae301d : 0x20504c
        for (const k of sides) {
          const z = k * 2.44
          b.rod(K.gold, gilt, [x - 0.77, y, z], [x + 0.77, y, z], 0.058, 0.058, 7, true)
          for (let d of sides)
            b.rod(K.gold, bronze, [x + 0.55 * d, y, z], [x + 0.55 * d, y + 0.12, z - k * 0.33], 0.021)
          b.grid(K.banner, col, 8, 20, (u, v) => {
            const q = 1 - v
            return [
              x + (u - 0.5) * 1.21 + 0.211 * Math.sin(5 * q) * q,
              y - drop * q + 0.5 * Math.abs(u - 0.5) * q ** 8,
              z + k * (0.097 * cos(u * 17) * q + 0.278 * q * q + 0.127 * sin(6 * q)),
              u,
              v,
            ]
          })
        }
      }
    }
  })
}
