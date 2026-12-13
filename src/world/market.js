import { K, PI, sin, cos, TAU, mix, shade, random } from './mesh.js'
import { market } from './terrain.js'
import { glazedRoof, lodge, fence } from './courtyards.js'
import { hanging, woodenDesk, book } from './garden.js'
import { lantern, board } from './temples.js'
import { maple, pine, fallen, grass, scrub } from './grove.js'
import { prop } from './props.js'
const rng = random(92614),
  sides = [-1, 1]
const oak = 0x6b3823,
  dark = 0x44211b,
  tea = 0x806047,
  gold = 0xc59549,
  red = 0x8f3720
const dye = [0x338582, 0xb96230, 0x336764, 0x485c87, 0xb74823, 0x925937, 0xd29547, 0x705578]
const china = [0x183832, 0x655242, 0xa08651, 0x6b8875, 0x761e17, 0x85725b]
export function shopFlag(b, x, y, z, a, id, h = 2.51) {
  b.at(x, y, z, a, 1, () => {
    b.rod(K.wood, tea, [-0.42, 0, 0], [0.42, 0, 0], 0.044, 0.042, 7)
    b.grid(46, 0xffffff, 5, 13, (u, v) => [
      (u - 0.5) * h * 0.236,
      (v - 1) * h,
      0.037 * cos(u * 9.81 + v * 2.27),
      (id + 0.04 + u * 0.92) / 8,
      v,
    ])
    b.rod(K.gold, gold, [0.41, 0, 0], [0.48, 0, 0], 0.055, 0.036, 8, true)
  })
}
function goods(b, x, y, z, type, n = 5) {
  b.at(x, y, z, 0, 1, () => {
    for (let j = 0; j < n; j++) {
      const x = (j - (n - 1) * 0.5) * 0.41
      if (type === 3) {
        for (let k = 0; k < 2 + (j % 5); k++)
          b.at(x, y * 0 + k * 0.076, 0, rng(-0.19, 0.16), 1, () => book(b, 0, 0.004, 0, j))
      } else if (type === 6) {
        // Rolled silk and small talismans on ochre mulberry paper.
        for (let k = 0; k < 3; k++)
          b.rod(
            K.solid,
            dye[(j + k) % 8],
            [x - 0.17, k * 0.114 + 0.061, -0.176],
            [x + 0.17, k * 0.114 + 0.061, -0.176],
            0.058,
            0.058,
            8,
            true,
          )
        b.box(K.solid, 0xe9c280, x, 0.012, 0.127, 0.261, 0.024, 0.294)
        for (let i = 0; i < 3; i++)
          b.box(K.wood, red, x + rng(-0.048, 0.048), 0.026, 0.021 + i * 0.076, 0.068, 0.009, 0.044)
      } else if (type === 7) {
        b.pole(K.gold, gold, x, 0, 0, 0.071, 0.124, 0.151, 9, true)
        b.pole(K.wood, dark, x, 0.071, 0, 0.017, 0.124, 0.115, 9, true)
        b.lathe(
          K.glow,
          [0x53d5c8, 0x638adb, 0xc26dd2, 0x85ad72][j % 4],
          x,
          0.091,
          0,
          [
            [0, 0.042],
            [0.133, 0.102],
            [0.21, 0.069],
            [0.32, 0.002],
          ],
          5,
        )
      } else if (type === 2) {
        b.lathe(
          K.wood,
          tea,
          x,
          0,
          0,
          [
            [0.01, 0.13],
            [0.11, 0.18],
            [0.17, 0.181],
            [0.181, 0.172],
            [0.12, 0.168],
          ],
          9,
        )
        scrub(b, x, 0.088, 0, 0.46, j % 2 ? K.shrub : K.fern, 0xb5ad8f, 3)
        for (let k = 0; k < 7; k++) {
          const v = x + rng(-0.13, 0.13),
            w = rng(-0.11, 0.11),
            h = rng(0.14, 0.24)
          b.lathe(
            K.solid,
            [0xa53112, 0xc58727, 0xe0cdaa, 0xc15630][j % 4],
            v,
            h,
            w,
            [
              [-0.036, 0.024],
              [0, 0.05],
              [0.038, 0.015],
            ],
            6,
          )
        }
      } else {
        const a = rng(0.713, 1.225)
        const tint = china[(j + type) % 6]
        b.at(x, 0, 0, 0.3, a, () => {
          b.lathe(
            K.enamel,
            tint,
            0,
            0,
            0,
            [
              [0.01, 0.093],
              [0.071, 0.132],
              [0.234, 0.14],
              [0.311, 0.079],
              [0.336, 0.071],
              [0.371, 0.076],
            ],
            9,
          )
          b.pole(K.gold, gold, 0, 0.342, 0, 0.019, 0.077, 0.08, 10)
          b.pole(K.wood, red, 0, 0.361, 0, 0.049, 0.067, 0.072, 9)
        })
      }
    }
  })
}
function balcony(b, w, h, z) {
  b.box(K.wood, dark, 0, h, z - 0.47, w, 0.27, 1.37)
  for (let v of [0.18, 0.81]) b.box(K.wood, red, 0, h + v, z, w, 0.096, 0.102)
  for (let i = 0; i <= 16; i++)
    b.box(
      K.wood,
      i % 4 === 0 ? red : oak,
      w * (i / 16 - 0.5),
      h + 0.476,
      z,
      0.097,
      i % 4 === 0 ? 1.05 : 0.77,
      0.095,
    )
}
const shops = [
  [
    [15, 2, 1],
    [11, 3, 2],
    [17, 6, 1],
    [0, 1, 2],
    [14, 5, 2],
    [0, 3, 1],
    [0, 4, 1],
    [0, 6, 1],
  ],
  [
    [0, 0, 2],
    [10, 7, 3],
    [0, 4, 1],
    [0, 7, 1],
    [0, 2, 1],
    [0, 6, 2],
    [0, 1, 1],
    [0, 0, 1],
  ],
]
// The street axis is north–south. Depth is measured out from the open counter.
function shop(b, side, id) {
  const [panel, trade, levels] = shops[side === 1 ? 1 : 0][id]
  const w = panel === 10 ? 9.26 : rng(7.26, 8.61)
  const d = panel === 10 ? 10.82 : rng(6.6, 9.3)
  const z = 49 - id * 10.54
  const wood = panel === 10 ? red : shade(oak, rng(0.76, 1.14))
  const plaster = shade(0xdac9a7, rng(0.78, 1.11))
  const tiles = [0x484e54, 0x444344, 0x35615f, 0x42474e][(id + (side === 1 ? 1 : 0)) % 4]
  const edge = panel === 10 ? gold : 0x886538
  b.at(side * 6.27, 0, z, -side * PI * 0.5, 1, () => {
    b.box(K.wall, 0xa39b88, 0, 0.07, -d * 0.5 + 0.41, w, 0.147, d + 1.76)
    b.box(K.wood, 0x794729, 0, 0.207, -d * 0.5 + 0.41, w, 0.139, d + 1.83)
    b.box(K.wall, plaster, 0, 2.173, -d, w, 3.849, 0.26)
    for (let s of sides) {
      b.box(K.wall, plaster, w * 0.492 * s, 2.17, -d * 0.5, 0.188, 3.84, d)
      for (let j = 0; j < 3; j++) {
        const x = s * (j === 2 ? w * 0.237 : w * 0.474),
          v = j === 0 ? -d + 0.07 : j === 1 ? 0.851 : 0.13
        b.pole(K.wood, wood, x, 0.23, v, 3.88, 0.145, 0.127, 8)
        b.pole(K.stone, 0x827967, x, 0.19, v, 0.38, 0.173, 0.211, 8, true)
        b.pole(K.gold, 0x996538, x, 0.531, v, 0.051, 0.154, 0.154, 8, true)
      }
      b.box(K.wood, wood, s * w * 0.355, 1.837, 0.024, w * 0.226, 3.41, 0.143)
      b.quad(
        K.screens,
        0xd2ae78,
        [s * w * 0.27, 1.19, 0.114],
        [s * w * 0.444, 1.19, 0.114],
        [s * w * 0.444, 2.89, 0.114],
        [s * w * 0.27, 2.89, 0.114],
      )
      for (let q of [0.256, 0.354, 0.46]) b.box(K.wood, wood, s * w * q, 2.014, 0.119, 0.101, 1.806, 0.084)
      lantern(b, s * w * 0.197, 3.36, 0.964, 0.714)
    }
    b.box(K.wood, wood, 0, 3.514, 0.146, w + 0.23, 0.817, 0.269)
    b.box(K.wood, dark, 0, 3.832, -d * 0.5 + 0.41, w + 0.61, 0.411, d + 1.67)
    b.box(K.enamel, 0x27524d, 0, 3.71, 0.957, w + 0.57, 0.49, 0.315)
    b.box(K.gold, edge, 0, 3.47, 1.13, w + 0.57, 0.064, 0.052)
    for (let a = 0; a < 9; a++) b.box(K.wood, wood, (a - 4) * w * 0.115, 3.843, 1.123, 0.16, 0.48, 0.39)
    if (panel) board(b, 0, 3.388, 1.345, panel === 10 ? 3.79 : 2.694, panel)
    b.at(0, 0, -d * 0.5 + 0.38, 0, 1, () =>
      glazedRoof(b, 4.121, w + 1.41, d + 3.15, 2.694, 0.714, tiles, edge, 0.714, 1),
    )
    if (levels > 1) {
      b.at(0, 5.227, -d * 0.5 + 0.091, 0, 1, () => {
        const width = w - 0.74,
          depth = d - 0.51
        b.box(K.wall, plaster, 0, 1.759, 0, width, 3.67, depth)
        for (let s of sides) {
          for (let j = -2; j <= 2; j++) {
            const x = (width * j) / 5
            b.box(K.wood, wood, x, 1.947, depth * 0.5 * s, width * 0.193, 2.12, 0.23)
            b.quad(
              K.screens,
              0xffc967,
              [x - width * 0.079, 1.035, s * (depth * 0.5 + 0.121)],
              [x + width * 0.079, 1.035, s * (depth * 0.5 + 0.121)],
              [x + width * 0.079, 2.91, s * (depth * 0.5 + 0.121)],
              [x - width * 0.079, 2.91, s * (depth * 0.5 + 0.121)],
            )
          }
          b.box(K.wood, wood, s * width * 0.49, 1.71, depth * 0.5, 0.191, 3.68, 0.327)
        }
        balcony(b, width + 0.71, 0.57, depth * 0.5 + 0.879)
        glazedRoof(b, 3.622, w + 1.063, d + 2.47, 2.51, 0.867, tiles, edge, 0.687, 1)
        if (levels > 2) lodge(b, 0, 4.79, 0, 5.12, 6, 1, 0, red, tiles, true)
      })
    }
    const orientation = side * PI * 0.5
    b.rod(K.wood, tea, [w * 0.421, 3.327, 0.017], [w * 0.421, 3.327, 2.173], 0.05, 0.047, 7)
    shopFlag(b, w * 0.421, 3.31, 1.82, orientation, trade, 2.161)
    woodenDesk(b, 0, 0.276, -1.81, 3.67, 0.978, 0.908)
    goods(b, 0, 1.191, -1.82, trade, 8)
    for (const s of sides) {
      if (panel === 11 || panel === 10) hanging(b, s * 1.69, 3.36, -d + 0.157, 2.4, s < 0 ? 43 : 44)
      b.at(s * (w * 0.5 - 0.61), 0.277, -d * 0.49, -s * PI * 0.5, 1, () => {
        for (let j = 0; j < 4; j++) {
          b.box(K.wood, wood, 0, 0.311 + j * 0.68, 0, 4.4, 0.104, 0.635)
          if (j === 2 || j === 0 || panel === 11) goods(b, 0, 0.37 + j * 0.68, 0.04, trade === 2 ? 1 : trade, 6)
        }
        for (const k of [-1, 0, 1]) b.box(K.wood, wood, k * 2.126, 1.334, 0, 0.134, 2.65, 0.59)
      })
    }
    lantern(b, 0, 3.53, -2.78, 0.98)
    if (trade === 2) prop(b, 2, -2.546, 0.276, 0.677, 2.68, -0.156)
    else prop(b, id % 2, 2.535, 0.276, 0.732, 1.687, 0.217)
    if (trade === 3) for (let j = 0; j < 3; j++) book(b, -2.46, 0.276 + j * 0.075, 0.72, j)
  })
}

function stall(b, s, j) {
  const z = -36.63 - j * 5.34 + (s > 0 ? 0.8 : 0)
  const kind = (j + (s > 0 ? 2 : 4)) % 8
  b.at(s * (j % 2 ? 5.42 : 5.04), 0, z, -s * PI * 0.5 + rng(-0.107, 0.107), 1, () => {
    const tint = dye[kind]
    if ((j + s + 1) % 3 !== 0) {
      for (let f of sides) {
        for (let k of sides) b.pole(K.wood, oak, k * 1.65, 0, 1.12 * f, 2.62 - f * 0.19, 0.053, 0.049, 6, true)
        b.rod(
          K.wood,
          dark,
          [-1.708, 2.617 - 0.19 * f, 1.137 * f],
          [1.702, 2.617 - 0.19 * f, 1.137 * f],
          0.062,
          0.062,
          6,
        )
      }
      b.grid(47, tint, 16, 8, (u, v) => [
        (u - 0.5) * 3.747,
        2.701 - 0.503 * (v - 0.5) - 0.233 * sin(v * PI) + cos(u * TAU * 6) * 0.032,
        2.91 * (v - 0.5),
      ])
      b.grid(47, tint, 28, 1, (u, v) => [
        (u - 0.5) * 3.747,
        2.483 - 0.26 * v - 0.109 * v * sin(u * PI * 7) ** 2,
        1.427 + 0.07 * v,
      ])
      lantern(b, 1.387, 2.352, 1.179, 0.553)
    } else {
      b.pole(K.wood, tea, -0.586, 0, -0.376, 2.931, 0.052, 0.047, 8, true)
      b.grid(47, tint, 24, 4, (u, v) => [
        -0.586 + 1.882 * sin(u * TAU) * v,
        2.914 - 0.736 * v + 0.091 * v * v + 0.046 * v * cos(24 * PI * u),
        -0.376 + 1.882 * cos(u * TAU) * v,
      ])
      for (let a = 0; a < 12; a++)
        b.rod(
          K.wood,
          oak,
          [-0.586, 2.837, -0.376],
          [-0.586 + 1.873 * sin((a * PI) / 6), 2.26, -0.376 + 1.873 * cos((a * PI) / 6)],
          0.034,
          0.018,
          5,
        )
      b.pole(K.gold, gold, -0.586, 2.87, -0.376, 0.27, 0.113, 0.027, 6, true)
    }
    woodenDesk(b, 0, 0, 0.696, 2.84, 0.838, 0.83)
    b.box(K.wood, dark, 0, 0.53, 0.67, 2.79, 0.52, 0.774)
    b.quad(47, tint, [-1.41, 0.198, 1.129], [1.41, 0.198, 1.129], [1.41, 0.858, 1.129], [-1.41, 0.858, 1.129])
    goods(b, 0, 0.844, 0.776, kind === 4 ? 2 : kind, 6)
    prop(b, j % 3, 1.645, 0.01, 0.625, j % 3 ? 1.676 : 1.194)
  })
}
export function storeFronts(b) {
  b.at(...market, 0, 1, () => {
    for (let s of sides) for (let j = 0; j < 8; j++) shop(b, s, j)
  })
}
export function arcade(b) {
  b.at(...market, 0, 1, () => {
    b.box(K.wall, 0x8c8371, 0, -2.448, 0, 45.4, 4.51, 131.7)
    b.box(K.floor, 0xa7997d, 0, -0.129, 0, 45.7, 0.26, 131.97)
    for (let s of sides) {
      b.box(K.stone, 0xb2a891, s * 3.512, 0.01, 0, 0.364, 0.071, 130)
      for (let j = 0; j <= 4; j++) stall(b, s, j)
      for (let i = 0; i < 6; i++) {
        const x = s * rng(14, 19),
          z = rng(-60, -32)
        for (let l = 0; l < 4; l++)
          prop(b, 3 + ((i + l) % 6), x + rng(-1.62, 1.62), -0.41, z + rng(-0.614, 0.902), rng(0.41, 1.261), i)
        if (i % 2 === 1) maple(b, x, -0.05, z, rng(7, 14), i, 0, i % 3 === 0 ? 1 : 0)
        else pine(b, x, 0.046, z, rng(6, 11), i, 1)
        for (let l = 0; l < 9; l++) grass(b, x + rng(-2, 2), 0, z + rng(-1.53, 1.44), rng(0.374, 1.244))
      }
      for (let i = 0; i < 4; i++)
        lodge(b, s * 19.06, 0.03, 41 - i * 20.87, 10.47, 4.78, i % 2 ? 1 : 2, -s * PI * 0.5, 0xb8a587)
      for (let z of [61.11, -61.23]) {
        b.at(0, 0, z, z < 0 ? PI : 0, 1, () => {
          b.pole(K.stone, 0x989381, 4.07 * s, 0, 0, 0.89, 0.45, 0.362, 8)
          b.pole(K.wood, red, 4.07 * s, 0.83, 0, 4.97, 0.241, 0.223, 10)
          lantern(b, 3.27 * s, 4.627, 0.956, 0.92)
          if (s > 0) {
            b.box(K.wood, oak, 0, 5.189, 0, 9.71, 1.009, 1.086)
            board(b, 0, 4.89, 0.61, 4.81, 12)
            glazedRoof(b, 5.742, 11.66, 3.867, 1.83, 0.87, 0x374e50, gold, 0.77, 1)
          }
        })
        maple(b, s * 11, -0.079, z, 10.97, s, 1, z < 0 ? 1 : 0)
        for (let i = 0; i < 5; i++) scrub(b, s * (9.62 + i * 0.727), 0, z + rng(-1.44, 1.47), rng(1.163, 2.51))
      }
      for (let j = 0; j < 92; j++) fallen(b, rng(-4.73, 4.74), 0.01, rng(-63, 64), rng(0.57, 1.41), rng(0, TAU))
      fence(b, s * 22.21, 0.036, 0, 126, PI * 0.5, 1.638, 0xbf984f)
    }
    for (let z of [53, 31, 10, -12, -31]) {
      const cord = (t) => [5.42 * t, 4.508 + t * t * 0.817, z + 0.39 * t]
      for (let i = 0; i < 20; i++)
        b.rod(K.wood, 0x322116, cord(i / 10 - 1), cord((i + 1) / 10 - 1), 0.029, 0.029, 5)
      for (let i = -3; i <= 3; i++) {
        const [x, y, v] = cord(i * 0.278)
        lantern(b, x, y, v, 0.633 + (i % 2 === 0 ? 0.12 : 0))
      }
    }
  })
}
