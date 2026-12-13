import * as T from 'three'
import { Batch, K, PI, TAU, cos, sin, abs, mix, random, clamp, smooth, shade, vec } from './mesh.js'
import { libraryCase, transferDisk } from './houses.js'
import { woodenDesk, book, hanging } from './garden.js'
import { board, lantern, roof, rail, dougong } from './temples.js'
import { rock } from './mountains.js'
import { underworldMaterial } from '../view/underground.js'
import { common } from '../view/shaders.js'
const SAND = 50,
  CLIFF = 51,
  GEM = 52,
  CALCITE = 53,
  POOL = 54,
  GLYPH = 55
const gray = 0x738387,
  teal = 0x216660
const Y = -212,
  Z = -82,
  sides = [-1, 1]
const rng = random(67968),
  olive = 0x3d4a40,
  slate = 0x85949a,
  deep = 0x1e3d44,
  ink = 0x1b2d38,
  coal = 0x242631,
  tea = 0x692d1b,
  brass = 0xba8536,
  gold = 0xffc773,
  flame = 0xf87c25
const U = (value) => ({ value })
function light(b, x, y, z, r, c = 0) {
  b.lightPoints.push([...b.world([x, y, z]), r, c])
}

function crystals(b, x, y, z, size, az, blue = false) {
  b.at(x, y, z, az, size, () => {
    for (let j = -3; j <= 3; j++) {
      const h = j === 0 ? 1.13 : rng(0.35, 1.19)
      const a = [j * 0.11, -0.14, rng(-0.18, 0.23)]
      const d = [a[0] + j * 0.186, 0.63 * h, a[2] + rng(0.17, 0.76)]
      const e = [d[0] + j * 0.037, 0.97 * h, d[2] + 0.136]
      let hue = blue ? (j % 2 ? 0x45acd3 : 0x91ebec) : j % 2 === 0 ? 0xff5772 : 0xf99389
      b.rod(GEM, hue, a, d, 0.125, 0.081, 6)
      b.rod(GEM, hue, d, e, 0.081, 0.003, 6)
      b.rod(K.enamel, deep, [a[0], a[1] - 0.063, a[2]], a, 0.182, 0.136, 6)
    }
    light(b, 0, 0.86, 0.47, size * 1.041, blue ? 2 : 1)
  })
}
function pendant(b, x, y, z, h, r, rotation, drop = true) {
  const n = h > 4.12 ? 12 : 7
  const pulls = Array.from({ length: n }, () => rng(0.65, 1.17))
  const shiftX = rng(-1, 1),
    shiftZ = rng(-1, 1)
  const c = shade(0xfcefdc, rng(0.77, 1.1))
  b.grid(CALCITE, c, n, 8, (t, f, i) => {
    const u = t * TAU + rotation
    const k = pulls[i % n]
    const radius = r * k * (0.721 * (1 - f) ** 2 + 0.279 * (1 - f) ** 0.339 + 0.032 * sin(4 * PI * f) * k)
    const tint = shade(c, 0.56 + 0.419 * f + 0.077 * cos(21 * f + u))
    return [
      x + cos(u) * radius + r * 0.141 * f * shiftX,
      y + (drop ? -1 : 1) * h * f,
      z + sin(u) * radius + r * f * 0.199 * shiftZ,
      t,
      f,
      tint,
    ]
  })
}
const vault = (x, z) =>
  15.4 +
  0.527 * sin(x * 0.56 + z * 0.41) +
  0.389 * sin(z * 1.04 - 0.07 * x) +
  0.73 * cos(x * 0.37 + sin(z * 0.38)) -
  0.091 * Math.hypot(x, z)
function cavern(b) {
  // The round hall and three covered corridors share a continuous walkable surface.
  b.pole(SAND, 0xfff0ca, 0, -2, 0, 2, 38.2, 38.2, 120)
  b.grid(CLIFF, 0xe5dddd, 86, 86, (u, v) => {
    const x = (u - 0.5) * 79,
      z = (v - 0.5) * 79
    return [x, vault(x, z) + rng(-0.251, 0.21), z]
  })
  for (let n = 0; n < (b.lite ? 700 : 1260); n++) {
    const a = rng(0, TAU),
      r = 35 * Math.sqrt(rng())
    const x = cos(a) * r,
      z = sin(a) * r
    const k = (0.5 + 0.49 * cos(x * 0.434 + sin(z * 0.17)) * sin(z * 0.398)) ** 1.6
    const h = 0.44 + rng(0.26, 3.51) + k * rng(2.46, 6.82)
    const y = vault(x, z)
    pendant(b, x, y + 0.621, z, h, rng(0.119, 0.26) * h, a)
    if (h > 4.61)
      for (let j = 0; j < 4; j++) {
        const xx = x + 0.806 * cos(j * 1.57),
          zz = z + 0.806 * sin(j * 1.57)
        pendant(b, xx, vault(xx, zz) + 0.39, zz, h * rng(0.29, 0.91), 0.468, a + j)
      }
  }
  for (let m = 0; m < 3; m++)
    b.at(0, 0, 0, (m * TAU) / 3, 1, () => {
      const r = 36,
        a0 = 0.121
      const wall = (v, a) => {
        const n =
          0.88 * cos(21 * a + v * 4) +
          1.46 * sin(a * 38 - v * 0.5) +
          0.6 * sin(a * 11 + v * 5) +
          0.19 * cos(v * 22.61 - a * 16)
        const rad = r + (n + rng(-0.574, 0.48)) * smooth((Math.min(a, TAU / 3 - a) - a0) / 0.234)
        return [
          sin(a) * rad,
          -0.73 + v * 18,
          -cos(a) * rad,
          0,
          0,
          shade(0xffffff, 0.864 + 0.154 * sin(a * 28 + 0.3 * cos(v * 7.9))),
        ]
      }
      b.grid(CLIFF, 0xffffff, 98, 18, (u, v) => wall(v, mix(a0, TAU / 3 - a0, u)))
      b.grid(CLIFF, 0xffffff, 17, 9, (u, v) => wall(0.442 + 0.558 * v, mix(-a0, a0, u)))
      for (let i = 0; i < 74; i++) {
        const a = rng(0.256, TAU / 3 - 0.261),
          r = rng(32.7, 36.67)
        const x = r * sin(a),
          z = -r * cos(a)
        const h = rng(0.321, 3.184)
        rock(b, x, 0.124, z, 1.31 * h, 0.96 * h, h, true, 10)
        if (i % 4 === 0)
          pendant(b, x * 0.935, -0.14, z * 0.935, h * rng(1.35, 2.13), h * 0.431, rng(0, TAU), false)
      }
      for (let j = 0; j < 14; j++) {
        let a = 0.252 + j * 0.124
        const y = j % 3 === 2 ? 7.24 : rng(1.94, 5.4)
        const x = sin(a) * 34.221,
          z = -cos(a) * 34.221
        rock(b, x, y * 0.44 - 2.1, z, 4.102, 4.548, y * 0.61 + 2.026, false, 17)
        crystals(b, x * 0.956, y - 0.37, z * 0.956, rng(0.914, 1.96), -a)
        if (j % 3 === 2) light(b, x * 0.82, 12.4, z * 0.82, 3, 2)
      }
      corridor(b, m)
    })
  light(b, 0, 6, 0.1, 3.68, 2)
  light(b, 0, 14, -6, 4.1, 2)
  for (let j = 0; j < 13; j++) {
    const t = (j * TAU) / 13
    light(b, 15 * cos(t), 12.37, 15 * sin(t), rng(1.44, 3.75), j % 3 === 0 ? 0 : 2)
  }
  transferDisk(b, 0, 0, 0, 1.39, true)
}

function corridor(b, m) {
  b.box(K.floor, 0xb5b7a9, 0, -0.341, -43.05, 9.321, 0.72, 17.091)
  b.box(CLIFF, 0xafbdc4, 0, 8.47, -42.6, 10.84, 1.323, 16.12)
  b.box(K.slate, slate, 0, 7.87, -36.12, 11.476, 1.451, 2.953)
  for (const s of sides) {
    b.box(K.slate, slate, s * 4.667, 4, -43.1, 1.152, 8.124, 15.714)
    b.box(K.slate, 0xa8a8a0, s * 6.152, 4.348, -35.872, 4.326, 9.34, 3.23)
    for (let j = 0; j < 4; j++) {
      const z = -34.326 - j * 4.671
      const x = s * 3.795
      b.pole(K.enamel, deep, x, 0.041, z, 7.3, 0.472, 0.343, 16)
      b.pole(K.stone, gray, x, 0.023, z, 1.083, 0.726, 0.586, 12)
      for (let y of [1.03, 1.36, 5.91, 6.319, 7.261]) b.pole(K.gold, brass, x, y, z, 0.151, 0.537, 0.549, 16)
      b.box(K.wood, tea, 0, 7.086, z, 8.379, 0.39, 0.487)
      b.box(K.damask, 0xf9ca7e, 0, 7.179, z + 0.27, 8.429, 0.366, 0.089)
      dougong(b, x, 6.462, z, 0.993, 1)
      lantern(b, x * 0.786, 6.221, z + 0.759, 0.98)
      light(b, x * 0.727, 4.24, z + 0.941, 0.948)
    }
    crystals(b, s * 5.73, 0.062, -33.224, 1.953, 0, m === 2)
    for (let i = 0; i < 16; i++) {
      let z = -35.71 - i * 0.8
      b.box(K.gold, brass, s * 2.02, 0.032, z, 0.056, 0.024, 0.777)
    }
  }
  b.at(0, 7.92, -35.19, 0, 1, () => roof(b, 0, 16.812, 6.778, 2.544, 1.429, 0.639, true, 1))
  if (m !== 2) {
    b.box(K.gold, gold, 0, 6.911, -32.996, 2.56, 2.56, 0.442)
    b.grid(GLYPH, 0xffffff, 1, 1, (u, v) => [
      (u - 0.5) * 2.48,
      6.911 + (v - 0.5) * 2.48,
      -32.765,
      (m + 0.011 + 0.978 * u) * 0.5,
      v,
    ])
  }
  light(b, 0, 7.231, -31.98, 2.28)
  const floor = -58.504
  b.box(K.floor, 0xe9decb, 0, -0.359, floor, 21.44, 0.788, 18.932)
  b.box(CLIFF, 0xd4ded9, 0, 12.352, floor, 22.31, 1.72, 19.02)
  b.box(m === 2 ? CLIFF : K.slate, 0xb7beb7, 0, 5.81, -67.6, 21.72, 11.823, 0.862)
  for (const s of sides) {
    b.box(CLIFF, 0xd3ddd6, s * 10.62, 5.82, floor, 0.836, 11.93, 18.416)
    b.box(K.slate, slate, s * 7.35, 5.358, -49.42, 6.506, 12.384, 1.252)
    for (let j = 0; j < 4; j++) {
      const z = -51.423 - 4.81 * j
      b.pole(K.wood, tea, 8.163 * s, 0, z, 11.54, 0.367, 0.275, 14)
      b.pole(K.stone, slate, 8.163 * s, 0, z, 0.701, 0.553, 0.467, 12)
      b.box(K.enamel, deep, 0, 10.73, z, 20.51, 0.713, 0.628)
      b.box(K.damask, 0xdca97d, 0, 10.721, z + 0.34, 20.308, 0.522, 0.05)
      lantern(b, s * 6.56, 10.528, z, 1.476)
      light(b, s * 6.372, 7.36, z, 2.24)
      light(b, s * 7.612, 2.901, z, 1.57, 2)
    }
  }
  light(b, 0, 4, -56.132, 1.443)
  light(b, 0, 6.6, -62.04, 2.014, 2)
  if (m === 0) elixirRoom(b)
  if (m === 1) jadeWorkshop(b)
  if (m === 2) secretSpring(b)
}

export function cauldron(b, x, y, z, scale = 1) {
  b.at(x, y, z, 0, scale, () => {
    b.lathe(
      K.stone,
      slate,
      0,
      0,
      0,
      [
        [0, 2.07],
        [0.087, 2.091],
        [0.287, 1.93],
        [0.29, 1.57],
        [0.372, 1.541],
        [0.372, 0],
      ],
      28,
    )
    b.pole(K.enamel, coal, 0, 0.378, 0, 0.036, 1.431, 1.43, 24, true)
    for (let j = 0; j < 8; j++) {
      const a = ((j + 0.5) * TAU) / 8
      b.at(0, 0, 0, a, 1, () => {
        if (j % 2 === 0) {
          b.path(
            K.enamel,
            olive,
            [
              [0, 0.378, 1.336, 0.216],
              [0, 0.57, 1.163, 0.15],
              [0, 1.047, 1.047, 0.126],
              [0, 1.703, 1.304, 0.164],
              [0, 1.928, 1.214, 0.167],
            ],
            0.16,
            9,
          )
          b.pole(K.gold, brass, 0, 0.36, 1.267, 0.197, 0.267, 0.197, 8)
          b.pole(K.gold, brass, 0, 1.612, 1.29, 0.163, 0.18, 0.18, 8)
        }
        b.rod(K.enamel, 0x463916, [0, 1.93, 1.189], [0, 1.93, 1.41], 0.274, 0.206, 16, true)
        b.rod(K.gold, brass, [0, 1.93, 1.396], [0, 1.93, 1.442], 0.161, 0.157, 16, true)
        b.rod(K.glow, 0xc94b17, [0, 1.93, 1.441], [0, 1.93, 1.47], 0.113, 0.067, 12, true)
        if (scale > 1) {
          for (const s of sides) {
            const trail = []
            for (let a = 0; a <= 28; a++) {
              const l = a / 28,
                r = 0.167 * (1 - 0.78 * l),
                q = l * TAU * 1.26 + 2.967
              const h = 1.897 + r * sin(q),
                x = s * (0.324 + r * cos(q))
              const z = Math.sqrt(1.338 ** 2 - x * x) - Math.max(0, 1.84 - h) * 0.45
              trail.push([x, h, z, 0.026 - 0.017 * l])
            }
            b.path(K.gold, 0xbb8c51, trail, 0.016, 6)
          }
        }
        b.path(
          K.gold,
          brass,
          [
            [0, 2.88, 1.091, 0.148],
            [0, 3.12, 0.86, 0.057],
            [0, 3.039, 0.487, 0.054],
            [0, 3.54, 0.227, 0.031],
          ],
          0.056,
          7,
        )
        b.pole(K.enamel, 0x64240c, 0, 0.42, 0.721, 0.049, 0.222, 0.062, 7)
      })
    }
    b.lathe(
      56,
      0x235253,
      0,
      0,
      0,
      [
        [1.03, 0],
        [1.097, 0.768],
        [1.322, 1.045],
        [1.81, 1.338],
        [2.093, 1.323],
        [2.37, 1.097],
        [2.51, 1.034],
        [2.569, 1.432],
        [2.643, 1.373],
        [2.683, 1.049],
        [2.693, 0],
      ],
      42,
    )
    if (scale > 1)
      for (let j = 0; j < 36; j++) {
        const a = (j * TAU) / 36
        b.at(0, 0, 0, a, 1, () => {
          b.path(
            K.gold,
            brass,
            [
              [-0.111, 1.42, 1.166],
              [0, 1.16, 0.886],
              [0.111, 1.42, 1.166],
            ],
            0.016,
            5,
          )
          b.rod(K.gold, brass, [0, 2.514, 1.244], [0, 2.537, 1.341], 0.049, 0.036, 6, true)
        })
      }
    for (const [h, r] of [
      [1.128, 0.842],
      [1.448, 1.181],
      [1.53, 1.24],
      [2.23, 1.298],
      [2.322, 1.21],
      [2.56, 1.422],
      [2.74, 1.37],
      [3.091, 0.856],
      [3.41, 0.374],
    ]) {
      b.pole(K.gold, brass, 0, h, 0, 0.054, r, r, 50, false)
    }
    b.pole(K.glow, 0xff8032, 0, 2.628, 0, 0.098, 1.313, 1.312, 38)
    b.lathe(
      57,
      deep,
      0,
      0,
      0,
      [
        [2.711, 1.324],
        [2.813, 1.34],
        [2.957, 1.054],
        [3.168, 0.736],
        [3.342, 0.419],
        [3.38, 0],
      ],
      38,
    )
    b.lathe(
      K.enamel,
      olive,
      0,
      0,
      0,
      [
        [3.37, 0.399],
        [3.458, 0.27],
        [3.512, 0.169],
        [3.55, 0.29],
        [3.786, 0.237],
        [3.935, 0.102],
        [3.963, 0],
      ],
      18,
    )
    b.pole(K.gold, brass, 0, 3.426, 0, 0.039, 0.359, 0.346, 18)
    b.pole(K.glow, 0xfa7d22, 0, 2.76, 0, 0.549, 0.846, 0.233, 24)
    for (const s of sides) {
      const handle = new T.CatmullRomCurve3(
        [
          [s * 1.146, 1.92, 0],
          [s * 1.605, 2.356, 0],
          [s * 1.796, 2.817, 0],
          [s * 1.69, 3.115, 0],
          [s * 1.478, 3.012, 0],
          [s * 1.574, 2.86, 0],
        ].map((p) => vec(...p)),
      )
      const c = handle.getPoints(37)
      b.path(
        K.enamel,
        0x423820,
        c.map((p, j) => [p.x, p.y, 0, 0.134 - (0.089 * j) / 37]),
        0.09,
        12,
      )
      b.path(
        K.gold,
        brass,
        c.map((p, j) => [p.x, p.y, 0.134 - (0.089 * j) / 37]),
        0.012,
        7,
      )
    }
    light(b, 0, 1.921, 1.623, 0.734)
  })
}
function elixirRoom(b) {
  cauldron(b, 0, 0.041, -55.224, 1.37)
  for (let j = -2; j <= 2; j++) {
    libraryCase(b, j * 2.06, -66.626, 0)
    libraryCase(b, j * 2.06, -66.626, 1, 4.34)
  }
  // A broad stair runs up the right hand wall to the collection.
  for (let j = 0; j < 25; j++) {
    const h = 0.043 + 0.1719 * (j + 1)
    b.box(K.stone, slate, 6.689, h - 0.157, -52.098 - j * 0.438, 2.653, 0.314, 0.453)
    b.box(K.gold, brass, 6.689, h - 0.06, -51.88 - j * 0.438, 2.686, 0.038, 0.021)
  }
  for (const s of sides) {
    rail(b, [6.689 + s * 1.325, 0.1, -52.044], [6.689 + s * 1.325, 4.33, -62.97], 1.557, true)
    b.pole(K.wood, tea, s * 4.967, 0, -62.831, 4.381, 0.263, 0.227, 12)
    lantern(b, s * 4.21, 4.006, -62.188, 1.04)
    lantern(b, s * 4.21, 8.802, -62.188, 1.03)
    light(b, s * 2.431, 1.92, -62.214, 1.53)
    light(b, s * 2.43, 6.281, -62.62, 1.29)
    for (let j = 0; j < 4; j++)
      b.at(-8.93, 0.04, -53.196 - j * 2.39, PI / 2, 1, () => libraryCase(b, 0, 0, j % 2))
    if (s < 0) for (let j = 0; j < 3; j++) hanging(b, -3.326 * j, 9.912, -67.041, 2.46, j % 2 ? 43 : 44)
  }
  b.box(K.wood, tea, 0, 4.121, -64.97, 20.527, 0.434, 5.04)
  b.box(K.gold, brass, 0, 4.273, -62.432, 20.565, 0.043, 0.11)
  b.box(K.damask, 0xe9a85d, 0, 4.071, -62.386, 20.562, 0.296, 0.093)
  board(b, 0, 3.828, -62.14, 3.386, 22)
  board(b, 0, 8.29, -62.728, 3.013, 23)
  rail(b, [-9.92, 4.339, -62.658], [5.276, 4.339, -62.658], 2.139, true)
  woodenDesk(b, 0, 0.04, -63.46, 5.256, 1.328, 1.13)
  woodenDesk(b, 0.402, 4.34, -64.381, 3.774, 1.234, 0.894)
  for (let n = 0; n < 5; n++) {
    book(b, 1.28, 1.191 + n * 0.078, -63.37, n % 3)
    book(b, 1.771, 5.248 + n * 0.076, -64.341, n % 3)
  }
  for (const h of [0, 4.068]) {
    const y = 1.188 + h
    const z = h ? -64.391 : -63.381
    b.box(K.solid, 0xf1d49a, -0.193, y, z, 1.491, 0.023, 0.773)
    for (const s of sides)
      b.rod(
        K.wood,
        tea,
        [-0.193 + 0.742 * s, y + 0.042, z - 0.494],
        [-0.193 + 0.742 * s, y + 0.042, z + 0.494],
        0.051,
        0.051,
      )
    for (let i = 0; i < 10; i++)
      for (let j = 0; j < 7; j++) {
        if (rng() < 0.099) continue
        b.box(K.wood, 0x493527, 0.37 - i * 0.124, y + 0.015, z - 0.28 + j * 0.089, 0.052, 0.006, 0.052)
      }
  }
}
function jadeWorkshop(b) {
  transferDisk(b, 0, 0.044, -57, 1.47)
  b.at(0, 0.396, -57, 0, 1, () => {
    for (let i = 0; i < 3; i++) {
      b.at(0, 0, 0, (i * PI) / 3, 1, () => {
        b.path(
          K.gold,
          gold,
          Array.from({ length: 49 }, (_, j) => [
            2.997 * sin((j * PI) / 24),
            3.117 + 3.023 * cos((j * PI) / 24),
            0.413 * sin((j * PI) / 12),
          ]),
          0.067,
          7,
        )
        for (const s of sides) crystals(b, s * 3.53, 0.039, 0, 1.512, 0, true)
      })
    }
    b.lathe(
      GEM,
      0x44cfbe,
      0,
      2.12,
      0,
      [
        [0, 0],
        [0.98, 0.735],
        [2.24, 0.534],
        [3.318, 0],
      ],
      6,
    )
    light(b, 0, 2, 0, 3.11, 2)
  })
  for (let j = -3; j <= 3; j++) libraryCase(b, j * 2.076, -66.42, 0)
  woodenDesk(b, 0, 0.064, -64.14, 8.343, 1.241, 1.24)
  for (let k = 0; k < 4; k++) cauldron(b, 0.917 + 2.07 * (k - 2), 1.315, -64.16, 0.297)
}
const poolHeight = Y + 0.299
function secretSpring(b) {
  const first = new Map([...b.groups].map(([k, g]) => [k, g.idx.length]))
  b.pole(K.stone, slate, 0, 0.05, -57.3, 0.234, 6.421, 6.387, 32)
  b.pole(POOL, teal, 0, 0.284, -57.3, 0.015, 6.007, 6.005, 40)
  for (let j = 0; j < 24; j++) {
    const a = (j * PI) / 12
    const r = rng(0.81, 1.753)
    const x = cos(a) * 6.612,
      z = sin(a) * 6.612 - 57.3
    // The near lip is worn flat. A visitor looking through the passage
    // must see the surface and the flower before they step onto the rim.
    const lip = smooth((sin(a) - 0.788) / 0.152)
    const height = mix(r * rng(0.43, 1.16), 0.237, lip)
    rock(b, x, 0.143, z, r, r * (0.82 - 0.146 * lip), height, false, 11)
    if (j % 4 === 0) crystals(b, x, 0.412, z, r, 0, true)
  }
  // Flowstone drapes down the rear wall, behind the rock shelves.
  b.grid(CLIFF, 0xb2bcce, 75, 20, (u, v) => {
    const a = mix(2.594, 6.768, u)
    const scallop = cos(33 * a + v * 3.45) + 0.73 * sin(65 * a - v) + 0.53 * cos(96 * a + v * 6.88)
    const r = 9.01 + 0.38 * scallop + 0.34 * sin(9 * a + 7.53 * v) - 1.461 * v ** 5
    return [
      r * cos(a),
      0.25 + v * 11.811,
      -57.3 + r * sin(a),
      u,
      v,
      shade(0xffffff, 0.74 + 0.19 * v - 0.12 * scallop),
    ]
  })
  // Keep the path in from the south clear. The spring has the irregular
  // limestone of the circular hall rather than the brickwork of the forge.
  for (let i = 0; i < 28; i++) {
    const a = (i * TAU) / 28
    if (sin(a) > 0.81) continue
    const d = rng(9.9, 11.18)
    const x = cos(a) * d,
      z = -57.3 + sin(a) * d
    const h = rng(4.5, 7.9)
    rock(b, x, h * 0.55, z, rng(1.78, 2.76), h, rng(1.783, 3.31), false, 12)
    rock(b, x * 0.86, 0.936, -57.3 + sin(a) * d * 0.86, rng(1.9, 2.26), rng(1.76, 3.16), 1.69, false, 10)
    for (let j = 0; j < 3; j++) {
      const s = a + j * 0.067
      const r = rng(6.93, 8.29)
      pendant(b, cos(s) * r, 11.7, -57.3 + sin(s) * r, rng(3.72, 8.7), rng(0.26, 0.527), a)
    }
  }
  for (let i = 0; i < 47; i++) {
    const a = i * 2.39966,
      r = rng(2.33, 5.51)
    const x = r * cos(a),
      z = -57.3 + r * sin(a)
    const size = rng(0.175, 0.631)
    b.at(x, rng(0.313, 0.334), z, a, size, () => {
      // Notched pads with a raised rim and fine radial venation.
      b.grid(60, i % 3 ? 0x3f9983 : 0x51865e, 24, 4, (u, v) => {
        const t = u * (TAU - 0.27)
        const y = 0.061 * v * v + 0.022 * sin(t * 4.34) * v - 0.014 * (1 - v) ** 3
        const r = v * (0.91 + 0.11 * sin(t * 3.01) + 0.017 * cos(t * 17.57))
        return [cos(t) * r, y, sin(t) * r * 0.919, u, v]
      })
    })
    if (i % 7 === 0) b.at(x, 0.364, z, a, rng(0.74, 1.31), () => lotus(b, false))
  }
  b.at(0, 0.433, -57.3, 0, 4.25, () => lotus(b, true))
  // A few clumps of reeds reach in from the stone edge.
  const drift = random(1198)
  b.ornament(() => {
    for (let j = 0; j < 45; j++) {
      const angle = drift(0, TAU)
      if (sin(angle) > 0.73) continue
      const d = drift(5.65, 6.12)
      b.at(cos(angle) * d, 0.254, sin(angle) * d - 57.3, angle, drift(0.43, 1.31), () => {
        for (let k = 0; k < 14; k++) {
          const a = drift(0, TAU),
            h = drift(0.34, 0.77),
            tilt = drift(0.06, 0.421)
          b.grid(61, shade(0x62ab8b, drift(0.64, 1.28)), 1, 5, (u, v) => {
            const r = 0.117 + tilt * v * v
            const w = 0.061 * (u - 0.5) * (1 - v * v)
            return [r * cos(a) + w * sin(a), v * h, r * sin(a) - w * cos(a), u, v]
          })
        }
      })
    }
  })
  light(b, 0, 1.57, -57.321, 2.74, 2)
  light(b, 0, 6.422, -60.557, 1.714, 2)
  // Record just the faces belonging to the pool. The cave and its two
  // other wings are not visible through the reflected cone.
  b.poolFaces = [...b.groups].map(([k, g]) => [first.get(k) || 0, g.idx.length])
}
function lotus(b, central) {
  const paint = random(2054)
  const rows = central ? [11, 9, 7, 5] : [9, 7, 5]
  const hues = [0xa1ccd5, 0xd4e2e1, 0xf4ede6, 0xffe9cd]
  for (const [tier, count] of rows.entries()) {
    for (let j = 0; j < count; j++) {
      const theta = (j * TAU) / count + tier * 1.831
      const length = (0.394 - tier * 0.075) * paint(0.923, 1.07)
      const width = 0.124 - tier * 0.0185
      const depth = (0.104 + tier * 0.05) * paint(0.84, 1.13)
      // Each petal hinges at its own base. The two integer UV parts carry
      // the world azimuth and tier, leaving the fractional parts for veins.
      const angle = theta + (4 * PI) / 3
      const az = Math.round((angle * 1024) / TAU)
      const pitch = central ? 1.187 - tier * 0.247 : 0
      b.at(0, 0.006 * tier, 0, theta, 1, () => {
        b.grid(
          central ? 58 : 59,
          shade(hues[tier], paint(0.82, 1.05)),
          central ? 10 : 5,
          central ? 13 : 6,
          (u, v) => {
            const m = 2 * u - 1
            const w = width * (0.016 + sin(PI * v) ** 0.713) * (0.733 + 0.455 * v)
            const radial = length * (v + 0.14 * sin(PI * v)) - 0.036 * m * m * sin(PI * v)
            const lip = 0.031 * m * m * sin(PI * v) + 0.008 * sin(u * PI * 3 + 0.3 * j) * v * v
            const lift = depth * (0.34 * v + 0.66 * v * v) + lip
            const z = 0.043 + radial * cos(pitch) - lift * sin(pitch)
            return [w * m, lift * cos(pitch) + radial * sin(pitch), z, az + u * 0.99, tier + v * 0.99]
          },
        )
      })
    }
  }
  b.pole(K.enamel, 0x31725d, 0, -0.078, 0, 0.11, 0.015, 0.071, 12)
  b.pole(K.gold, 0xca982a, 0, 0.005, 0, 0.161, 0.046, 0.082, 15)
  b.pole(K.gold, 0xfbb451, 0, 0.165, 0, 0.035, 0.081, 0.067, 17)
  const n = central ? 48 : 16
  for (let j = 0; j < n; j++) {
    const t = (TAU * j) / n
    const h = paint(0.159, 0.21),
      r = paint(0.076, 0.112)
    b.rod(
      K.gold,
      0xeaa23a,
      [0.041 * cos(t), 0.044, 0.041 * sin(t)],
      [r * cos(t), h, r * sin(t)],
      0.0031,
      0.0019,
      5,
    )
    b.pole(K.glow, 0xf29533, r * cos(t), h, r * sin(t), 0.013, 0.0046, 0.0061, 6)
  }
}

export function buildCavern(mobile) {
  const b = new Batch('岳麓殿')
  b.lite = mobile
  b.at(0, Y, Z, 0, 1, () => cavern(b))
  return b
}

function poolReflection(room, material, faces) {
  const scene = new T.Scene()
  scene.background = new T.Color(0x182a3a)
  const center = vec(49.62326, poolHeight, -53.35)
  const box = new T.Box3().setFromCenterAndSize(center, vec(12.2, 0.14, 12.2))
  // Reuse the vertex data, including the petal animation. Keep separate
  // indices since the collision BVH will reorder the original index buffer.
  const silver = new T.ShaderMaterial({
    defines: { SPRING: 1, POOL_REFLECTION: 1 },
    uniforms: material.uniforms,
    side: T.DoubleSide,
    vertexShader: material.vertexShader,
    fragmentShader: material.fragmentShader,
  })
  for (const [i, [from, to]] of faces.entries()) {
    if (from === to) continue
    const source = room.children[i].geometry
    const geometry = new T.BufferGeometry()
    for (const [k, attr] of Object.entries(source.attributes)) geometry.setAttribute(k, attr)
    geometry.setIndex(new T.BufferAttribute(source.index.array.slice(from, to), 1))
    const detail = new T.Mesh(geometry, silver)
    detail.layers.set(1)
    detail.frustumCulled = false
    scene.add(detail)
  }
  room.userData.pool = { scene, center, box, height: poolHeight }
}

export function installCavern(view) {
  const b = buildCavern(view.mobile)
  const material = underworldMaterial(view, b.lightPoints)
  const hits = []
  const room = view.cavern
  room.name = '岳麓殿'
  room.background = new T.Color(0x142930)
  b.finish({ hall: material, rock: material, slope: material }, room, hits)
  poolReflection(room, material, b.poolFaces)
  const count = view.mobile ? 2200 : 4936
  const g = new T.BufferGeometry()
  const seeds = Float32Array.from({ length: count * 3 }, () => rng())
  g.setAttribute('position', new T.BufferAttribute(seeds, 3))
  const embers = new T.Points(
    g,
    new T.ShaderMaterial({
      uniforms: material.uniforms,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      vertexShader: `
     varying vec3 rgb;varying float fade;
     uniform float uTime,heat,tide;
     void main(){
      vec3 p;
      float f=fract(position.x+uTime*(.013+.027*position.y));
      float a=position.y*6.283185;
      if(position.z>.931){
         f=fract(position.x+uTime*(.047+.03*tide));
         float r=(.71+4.97*position.y)*(1.-f*.44);
         float az=position.z*103.53+f*2.16+uTime*.18;
         p=vec3(49.623+r*cos(az),.42+f*(2.8+2.47*tide),28.65+r*sin(az));
         gl_PointSize=2.+position.y*3.4;
         rgb=mix(vec3(1.,.75,.31),vec3(.43,.92,.99),position.y);
         fade=(.07+.694*tide)*sin(3.14159*f)*(.6+.4*sin(uTime*2.56+az));
      }else if(position.z>.21){
         float r=position.z*34.;
         p=vec3(r*sin(a)+.32*cos(uTime+a),f*14.,r*cos(a)+.24*sin(a+uTime));
         rgb=mix(vec3(.43,.92,.93),vec3(1.,.65,.36),position.x);
         fade=.41*sin(3.14159*f)*(.677+.28*sin(11.*position.y+uTime));
         gl_PointSize=1.2+position.x*2.47;
      }else{
         f=fract(position.x+uTime*(.392+.25*position.z+.18*heat));
         float r=.442+position.z*5.821+.236*sin(f*12.+a);
         a+=f*3.412+uTime*.972;
         p=vec3(r*sin(a),.63+f*(.88+heat*5.8),-55.224+r*cos(a));
         rgb=vec3(1.,.27+.47*f,.06+.09*f);
         gl_PointSize=6.+3.62*heat+position.y*5.;
         fade=sin(3.14159*f)*(.51+heat*.489);
      }
      p+=vec3(0.,-212.,-82.);
      gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
      gl_PointSize*=min(1.42,16./length(cameraPosition-p));
     }`,
      fragmentShader: `
     varying vec3 rgb;varying float fade;
     void main(){
       vec2 d=gl_PointCoord-.5;
       gl_FragColor=vec4(rgb,fade*exp(-17.*dot(d,d)));
     }`,
    }),
  )
  embers.frustumCulled = false
  room.add(embers)
  // Hot gas and flame rise through two layers around the base and are
  // occluded by the feet, the cauldron and its openwork cover.
  const combustion = new T.Mesh(
    new T.CylinderGeometry(0.78, 1.416, 1.31, 56, 18, true),
    new T.ShaderMaterial({
      uniforms: material.uniforms,
      side: T.DoubleSide,
      transparent: true,
      blending: T.AdditiveBlending,
      depthWrite: false,
      vertexShader: `
      uniform float uTime,heat;varying vec2 st;
      void main(){
        vec3 p=position;st=uv;
        float t=uv.y;
        p.x+=.091*t*sin(33.*uv.x-5.*uTime);
        p.z+=.11*t*cos(18.*uv.x+6.*uTime);
        p.y+=t*t*(.15+.18*cos(26.*uv.x+5.*uTime)+heat*.639);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
      }`,
      fragmentShader:
        common +
        `
      varying vec2 st;
      uniform float heat;
      void main(){
        vec2 q=st*vec2(17.,2.71);
        float flame=ridge(q-vec2(0.,uTime*2.68));
        float haze=ridge(q*2.19+flame*2.-vec2(.38,uTime*4.36));
        float gas=.28+.56*flame+.338*haze-st.y*(.92-.25*heat);
        float alpha=smoothstep(.087,.52,gas)*(1.-smoothstep(.83,1.,st.y));
        vec3 color=mix(vec3(1.,.097,.012),vec3(1.,.784,.231),gas);
        gl_FragColor=vec4(color*(.75+.294*heat),alpha);
      }`,
    }),
  )
  combustion.position.set(0, Y + 1.25, Z - 55.224)
  room.add(combustion)
  return { hits, heat: material.uniforms.heat, tide: material.uniforms.tide }
}
