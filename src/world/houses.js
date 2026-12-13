import { K, random, mix, sin, cos, TAU, PI, shade, abs } from './mesh.js'
import { roof, board, lantern, dougong } from './temples.js'
import { maple, pine, scrub, tendrils } from './grove.js'
import { crag, rock } from './mountains.js'
import { woodenDesk, hanging, book } from './garden.js'
import { prop } from './props.js'
import { censer } from './pass.js'
const sides = [-1, 1]
const ink = 0x1a3b3e,
  teal = 0x225d57,
  gray = 0x63777c,
  rockTint = 0x818d8e
const gold = 0xd0a44d,
  rust = 0x92391a,
  wood = 0x55281a,
  amber = 0xffb760
const rng = random(54882)

export function libraryCase(b, x, z, books = 1, y = 0) {
  b.at(x, y, z, 0, 1, () => {
    const w = 2.09
    b.box(K.wood, 0x261c1a, 0, 1.42, -0.326, w, 2.85, 0.131)
    for (const s of sides) b.box(K.wood, wood, s * (w - 0.08) * 0.5, 1.42, 0, 0.08, 2.86, 0.737)
    for (let l = 0; l <= 5; l++) {
      const h = 0.216 + l * 0.514
      b.box(K.wood, wood, 0, h, 0, w, 0.083, 0.708)
      b.box(K.gold, 0x92764a, 0, h + 0.012, 0.353, w, 0.018, 0.02)
      if (l === 5) continue
      for (let n = 0; n < 4; n++) {
        const a = (n - 1.5) * 0.461
        if (books && (n + l) % 3 === 0) {
          for (let j = 0; j < 3 + (l % 3); j++) {
            b.rod(
              K.solid,
              j % 3 ? 0xb68b53 : 0xe4cf96,
              [a, h + j * 0.081 + 0.088, -0.27],
              [a, h + j * 0.081 + 0.088, 0.297],
              0.05,
              0.05,
              7,
              true,
            )
            b.rod(
              K.wood,
              0x6a3b17,
              [a, h + j * 0.081 + 0.088, 0.297],
              [a, h + j * 0.081 + 0.088, 0.318],
              0.018,
              0.018,
              6,
              true,
            )
          }
        } else if (books) {
          const p = [0x264849, 0x603a29, 0x2b3f5b, 0x50222a, 0x7c613e][(n + l) % 5]
          let h1 = rng(0.16, 0.38)
          b.box(K.wood, p, a, h + 0.046 + h1 * 0.5, 0, 0.412, h1, 0.561)
          b.box(K.solid, 0xe7d6a5, a, h + 0.056 + h1 * 0.42, 0.285, 0.264, 0.088, 0.008)
          for (let j = 0; j < 5; j++)
            b.box(K.wood, wood, a + j * 0.044 - 0.094, h + 0.056 + h1 * 0.42, 0.292, 0.024, 0.026, 0.007)
        } else {
          const c = [0x29433c, 0x944d28, 0x846d45, 0x4c5661][(n + l) % 4]
          b.lathe(
            K.enamel,
            c,
            a,
            h + 0.045,
            0,
            [
              [0, 0.078],
              [0.069, 0.132],
              [0.188, 0.148],
              [0.233, 0.085],
              [0.31, 0.079],
            ],
            9,
          )
          b.pole(K.wood, wood, a, h + 0.351, 0, 0.074, 0.092)
          b.pole(K.gold, gold, a, h + 0.334, 0, 0.026, 0.099)
        }
      }
    }
  })
}

function lampPost(b, x, y, z, scale = 1) {
  b.at(x, y, z, 0, scale, () => {
    b.lathe(
      K.enamel,
      ink,
      0,
      0,
      0,
      [
        [0, 0.44],
        [0.16, 0.432],
        [0.22, 0.31],
        [0.32, 0.275],
        [0.54, 0.115],
        [1.92, 0.081],
        [2.06, 0.303],
        [2.11, 0.32],
      ],
      8,
    )
    b.pole(K.gold, gold, 0, 2.09, 0, 0.067, 0.341, 0.31, 10)
    b.lathe(
      K.glow,
      amber,
      0,
      2.14,
      0,
      [
        [0, 0.191],
        [0.36, 0.214],
        [0.62, 0.18],
        [0.634, 0.05],
      ],
      10,
    )
    b.lathe(
      K.enamel,
      teal,
      0,
      2.759,
      0,
      [
        [0, 0.377],
        [0.086, 0.18],
        [0.24, 0.078],
        [0.365, 0],
      ],
      8,
    )
    for (let i = 0; i < 4; i++)
      b.pole(K.gold, gold, sin(i * 1.57) * 0.203, 2.11, cos(i * 1.57) * 0.203, 0.676, 0.028, 0.028, 6)
    b.lightPoints.push([...b.world([0, 2.43, 0]), b.tr[5] * 0.704])
  })
}

export function buji(b) {
  for (const s of sides) {
    b.at(s * 3.985, 0, -2.837, 0, 0.938, () => libraryCase(b, 0, 0))
    b.at(s * 5.59, 0, -0.114, (-s * PI) / 2, 1, () => {
      b.box(K.wood, wood, 0, 1.948, 0, 4.374, 2.982, 0.207)
      b.box(K.enamel, ink, 0, 1.96, 0.139, 4.074, 2.712, 0.121)
      for (let i = 0; i < 7; i++) {
        const x = (i - 3) * 0.543
        const w = 0.429,
          h = rng(1.32, 2.01)
        b.box(K.solid, i % 3 === 2 ? 0xc09b54 : 0xd8c18a, x, 3.01 - h * 0.5, 0.211, w, h, 0.021)
        b.box(K.wood, rust, x, 2.813, 0.23, 0.13, 0.162, 0.022)
        for (let k = 0; k < 8; k++) {
          const l = rng(0.14, 0.341)
          b.box(K.wood, 0x433733, x, 2.56 - k * h * 0.073, 0.235, l, 0.032, 0.021)
        }
      }
      b.box(K.wood, 0x972b1c, 0, 2.074, 0.241, 4.12, 0.029, 0.04)
      for (const a of sides) lantern(b, a * 2.27, 3.86, 0.42, 0.711)
    })
    b.box(K.wood, wood, s * 2.76, 1.864, 3.521, 0.152, 3.728, 1.313)
    for (const j of [-1, 0, 1]) b.box(K.gold, gold, s * 2.76, 1.859 + 1.38 * j, 3.521, 0.175, 0.086, 1.331)
    prop(b, 1, s * 4.616, 0.006, 2.46, 1.28, -s)
    lampPost(b, s * 2.26, 0.004, 2.821, 0.734)
  }
  // Narrow wooden tallies for assignments on either side of the scroll.
  b.box(K.enamel, 0x193b37, 0, 2.33, -3.136, 5.14, 3.848, 0.064)
  b.box(K.damask, 0xcca95b, 0, 2.33, -3.082, 2.39, 3.54, 0.061)
  hanging(b, 0, 3.976, -3.013, 3.301, 44)
  for (const s of sides) {
    for (let i = 0; i < 6; i++) {
      const x = s * (1.339 + 0.203 * i)
      b.box(K.gold, gold, x, 2.332, -3.073, 0.027, 3.704, 0.035)
      for (let j = 0; j < 7; j++) {
        if ((i * 3 + j * 5 + s + 1) % 11 === 0) continue
        const y = 3.886 - j * 0.471
        b.box(K.wood, (i + j) % 5 === 3 ? 0x914321 : 0xcda363, x, y, -3.027, 0.139, 0.399, 0.065)
        b.pole(K.gold, gold, x, y + 0.163, -2.986, 0.047, 0.022, 0.012, 6)
        for (let k = -1; k < 2; k++) b.box(K.solid, 0x473020, x, y + k * 0.081, -2.989, 0.051, 0.046, 0.017)
      }
    }
    b.box(K.wood, 0x602818, s * 2.631, 2.126, -2.771, 0.172, 4.263, 0.28)
    b.box(K.gold, gold, s * 2.631, 3.046, -2.77, 0.183, 0.04, 0.291)
    b.box(K.enamel, teal, s * 2.618, 2.523, -2.576, 0.31, 0.48, 0.362)
    lantern(b, s * 2.474, 2.53, -2.139, 0.641)
  }
  for (let j = 0; j < 6; j++) {
    const z = 3.07 - j * 1.22
    b.box(K.wood, wood, 0, 4.731, z, 12.746, 0.26, 0.242)
    b.box(K.enamel, ink, 0, 4.542, z, 12.726, 0.158, 0.255)
    b.box(K.damask, 0xbc9654, 0, 4.57, z + 0.14, 12.65, 0.121, 0.019)
  }
  woodenDesk(b, 0, 0, -0.914, 4.173, 1.04, 0.706)
  b.box(K.enamel, 0x3b2121, 0, 0.31, -0.45, 3.912, 0.541, 0.09)
  for (const s of sides) b.box(K.gold, gold, 0, 0.31 + s * 0.196, -0.387, 3.855, 0.018, 0.014)
  for (let j = -2; j <= 2; j++) {
    b.box(K.enamel, ink, j * 0.74, 0.311, -0.414, 0.62, 0.303, 0.086)
    b.box(K.damask, 0xb08d51, j * 0.74, 0.311, -0.36, 0.597, 0.265, 0.022)
  }
  for (let k = 0; k < 5; k++) book(b, -1.38, 0.71 + k * 0.075, -0.886, k % 2)
  prop(b, 0, 1.62, 0.713, -0.951, 0.351, 0.315)
  // Brush pot, inkstone and vermilion seal.
  b.lathe(
    K.wood,
    0x916229,
    1.189,
    0.709,
    -1.212,
    [
      [0, 0.122],
      [0.252, 0.118],
      [0.271, 0.128],
      [0.272, 0.106],
      [0.049, 0.096],
    ],
    11,
  )
  for (let i = 0; i < 5; i++) {
    const x = 1.163 + 0.039 * i
    const end = [x + (i - 2) * 0.055, 1.18 + 0.063 * sin(i * 1.371), -1.162 + 0.061 * cos(i * 2.43)]
    b.rod(K.wood, i % 2 ? 0xbd803a : wood, [1.166, 0.735, -1.22], end, 0.012, 0.01, 6)
    b.rod(K.gold, gold, end, [end[0], end[1] + 0.043, end[2]], 0.012, 0.009, 6)
  }
  b.box(K.slate, ink, 1.132, 0.751, -0.733, 0.241, 0.071, 0.288)
  b.box(K.gold, 0xa86a37, -0.983, 0.779, -0.733, 0.14, 0.146, 0.142)
  b.box(K.enamel, 0xae3318, -0.983, 0.722, -0.733, 0.148, 0.035, 0.15)
  b.box(K.damask, 0xb99258, 0, 0.711, -0.882, 1.982, 0.01, 0.788)
  for (let j = 0; j < 3; j++) {
    const x = 0.62 * j - 0.631
    b.box(K.solid, 0xeaca8b, x, 0.725, -0.814, 0.511, 0.034, 0.584)
    b.box(K.wood, rust, x + 0.057, 0.746, -0.621, 0.126, 0.012, 0.108)
    for (let k = 0; k < 4; k++) b.box(K.wood, wood, x, 0.752, -0.998 + k * 0.072, 0.297, 0.002, 0.025)
  }
  b.box(K.enamel, 0x713226, 0, 0.013, 1.609, 3.294, 0.023, 3.851)
  for (const s of sides) b.box(K.gold, gold, s * 1.51, 0.03, 1.61, 0.025, 0.012, 3.803)
  for (let j = 0; j < 3; j++) lantern(b, (j - 1) * 2.86, 4.52, 0.41, 0.864)
}

// A grey stone academy cut into the hillside. Three doors on either side
// lead to teaching cells, and the last cell on the right is open for study.
export function teachingHall(b) {
  b.at(-37, 3, -126, 0, 1, () => {
    b.box(K.slate, gray, 0, -2, -10.012, 19.91, 4.663, 5.328)
    for (let i = 0; i < 3; i++)
      b.box(K.stone, 0xa8a591, 0, 0.074 * (i + 1), 6.73 - i * 0.52, 7.12, 0.151 * (i + 1), 0.578)
    b.box(K.stone, 0x88918b, 0, 0.143, -3.33, 20.115, 0.574, 18.244)
    b.box(K.floor, 0xb5b3aa, 0, 0.365, -3.33, 20.115, 0.17, 18.244)
    for (const s of sides) {
      b.box(K.slate, 0xc1d1cc, s * 6.442, 4.512, 4.327, 7.11, 8.255, 1.36)
      b.box(K.slate, 0xb8c5c4, s * 9.713, 4.512, -3.42, 1.43, 8.32, 16.21)
      for (const j of [0, 1]) {
        let x = s * (4.8 + 3 * j)
        b.box(K.screens, 0xffb752, x, 3.789, 5.036, 1.261, 3.466, 0.149)
        for (let m of sides) {
          b.box(K.stone, gray, x + m * 0.765, 3.779, 5.14, 0.25, 3.84, 0.47)
          b.box(K.stone, gray, x, 3.778 + m * 1.812, 5.164, 1.974, 0.29, 0.48)
        }
        b.box(K.wood, wood, x, 3.78, 5.141, 0.064, 3.526, 0.128)
      }
      for (const x of [3.14, 9.184]) {
        b.box(K.stone, 0x768587, x * s, 4.306, 5.37, 0.891, 7.87, 0.816)
        b.box(K.relief, 0xb5b2ac, x * s, 4.306, 5.795, 0.403, 7.24, 0.048)
        for (const y of [0.71, 1.158, 6.47, 7.566]) b.box(K.stone, 0xa9aca4, x * s, y, 5.37, 1.24, 0.341, 1.249)
        dougong(b, x * s, 7.87, 5.391, 0.861, 1)
      }
      lampPost(b, s * 2.913, 0, 7.684, 0.923)
      lantern(b, s * 2.225, 5.22, 5.81, 1.096)
      // Parallel dressed lintels frame a row of stone doors in the mountain.
      b.box(K.slate, 0xa0a59d, s * 4.717, 6.226, -2.94, 0.753, 4.158, 14.267)
      for (let j = 0; j < 4; j++) {
        const z = 4.032 - 4.433 * j
        b.box(K.slate, rockTint, s * 4.717, 2.302, z, 0.83, 3.932, 1.927)
        b.box(K.stone, gray, s * 4.328, 2.326, z, 0.409, 3.888, 0.62)
        if (j === 3) continue
        const mark = z - 2.216
        if (j !== 2 || s < 0) b.box(K.stone, 0x525f61, 4.78 * s, 2.303, mark, 0.61, 3.896, 2.56)
        else {
          b.box(K.slate, gray, s * 7.103, 2.315, mark + 2.28, 4.011, 4.19, 0.34)
          b.box(K.slate, gray, s * 7.103, 2.315, mark - 2.24, 4.011, 4.19, 0.34)
          b.at(8.73, 0.456, mark, -PI * 0.5, 1, () => hanging(b, 0, 3.62, 0, 2.139, 44))
          woodenDesk(b, 6.828, 0.451, mark - 0.391, 1.621, 1, 0.684)
          for (let i = 0; i < 3; i++) book(b, 6.61, 1.141 + 0.074 * i, mark - 0.229, i)
        }
        b.box(K.enamel, ink, s * 4.264, 4.206, mark, 0.294, 0.36, 2.92)
        for (const m of sides) b.box(K.wood, wood, s * 4.32, 2.298, mark + m * 1.34, 0.216, 3.792, 0.146)
        lantern(b, s * 3.99, 5.23, z - 1.2, 0.845)
      }
      for (let j = 0; j < 3; j++) {
        const z = -4.991 + j * 2.25
        const x = 1.973 * s
        b.lathe(
          K.wood,
          0x6c4227,
          x,
          0.461,
          z,
          [
            [0, 0.554],
            [0.04, 0.65],
            [0.174, 0.62],
            [0.201, 0.521],
            [0.214, 0],
          ],
          18,
        )
        b.pole(K.gold, gold, x, 0.601, z, 0.025, 0.633, 0.633, 18)
      }
      libraryCase(b, s * 2.83, -10.064)
      lampPost(b, s * 2.21, 0.45, -8.671, 0.961)
      b.pole(K.enamel, ink, s * 1.8, 0.451, -7.523, 0.84, 0.123)
    }
    b.box(K.slate, 0xb6cbc8, 0, 4.21, -11.136, 19.765, 8.419, 1.433)
    b.box(K.slate, 0xe2e1ce, 0, 6.929, 4.331, 6.28, 3.716, 1.383)
    b.box(K.stone, gray, 0, 5.277, 5.119, 6.91, 0.43, 0.911)
    b.box(K.stone, gray, 0, 8.461, -3.2, 20.322, 0.422, 17.638)
    board(b, 0, 6.414, 5.977, 4.648, 6)
    for (let j = 0; j < 6; j++) {
      const z = 4.077 - 2.65 * j
      b.box(K.wood, wood, 0, 7.682, z, 9.578, 0.425, 0.478)
      b.box(K.enamel, teal, 0, 7.573, z, 9.571, 0.161, 0.507)
      b.box(K.damask, 0xb48857, 0, 7.689, z + 0.281, 9.562, 0.216, 0.03)
      if (j % 2 === 0) lantern(b, 0, 7.57, z, 1.172)
    }
    b.at(0, 0, 1.013, 0, 1, () => roof(b, 8.56, 24.587, 13.105, 4.591, 1.81, 0.7, true, 1))
    b.box(K.enamel, 0x1c4342, 0, 0.476, -4.34, 2.384, 0.049, 11.967)
    for (const s of sides) b.box(K.gold, gold, s * 1.104, 0.505, -4.34, 0.041, 0.016, 11.921)
    b.box(K.damask, 0xfcdea1, 0, 3.418, -10.336, 4.713, 4.578, 0.104)
    b.box(K.enamel, ink, 0, 3.418, -10.261, 3.802, 4.228, 0.118)
    hanging(b, 0, 5.336, -10.091, 3.629, 44)
    woodenDesk(b, 0, 0.463, -7.49, 4.119, 1.382, 0.895)
    for (let j = -1; j <= 1; j++) book(b, j * 0.96, 1.367, -7.23, j + 1)
    for (const s of sides) prop(b, 1, s * 1.68, 1.372, -7.81, 0.641, 0.41)
  })
  // Rock buttresses clear of the two bridge landings.
  for (const [x, y, z, w, d] of [
    [-38, 26, -146, 13, 6.33],
    [-29, 18, -141, 4.17, 4],
    [-45, 21, -141, 4.91, 4.1],
    [-31.5, 14, -135.87, 4.6, 2.7],
  ]) {
    crag(b, x, y, z, w, d, y - 11.85, 0.38, 24)
    pine(b, x, y - 0.32, z, 4.41, -0.27, 0)
  }
}

export function transferDisk(b, x, y, z, s = 1, fire = false) {
  b.at(x, y, z, 0, s, () => {
    const energy = fire ? 0xe35639 : 0x50b9a9
    b.pole(K.stone, gray, 0, -0.19, 0, 0.31, 4.37, 4.37, 56)
    b.pole(K.stone, 0x354953, 0, 0.116, 0, 0.129, 4.063, 4.063, 56)
    b.pole(K.enamel, ink, 0, 0.244, 0, 0.013, 3.872, 3.872, 64)
    b.ornament(() => {
      for (const r of [1, 1.231, 2.734, 2.94, 3.58, 3.89]) {
        b.path(
          r === 1 || r === 3.58 ? K.glow : K.gold,
          r === 1 || r === 3.58 ? energy : gold,
          Array.from({ length: 65 }, (_, j) => [r * cos((j * TAU) / 64), 0.254, r * sin((j * TAU) / 64)]),
          0.024,
          5,
        )
      }
      for (let j = 0; j < 8; j++) {
        b.at(0, 0, 0, (j * TAU) / 8, 1, () => {
          const a = [
            [0, 0.265, 2.72],
            [0.6, 0.266, 0.635],
            [0, 0.267, -1.21],
            [-0.6, 0.266, 0.635],
            [0, 0.265, 2.72],
          ]
          b.path(K.gold, gold, a, 0.024, 5)
          b.lathe(
            K.gold,
            gold,
            0,
            0.247,
            3.236,
            [
              [0, 0.246],
              [0.064, 0.209],
              [0.09, 0.161],
            ],
            8,
          )
          b.lathe(
            K.glow,
            energy,
            0,
            0.325,
            3.236,
            [
              [0, 0.157],
              [0.042, 0.142],
              [0.142, 0.005],
            ],
            6,
          )
          for (let i = 0; i < 4; i++) {
            b.at(0, 0, 0, 0.133 * (i + 1), 1, () => b.box(K.gold, gold, 0, 0.266, 3.242, 0.031, 0.017, 0.334))
          }
        })
      }
    })
  })
}
export function highCliff(b) {
  b.at(-120, 9.1, -155, 0, 1, () => {
    transferDisk(b, 0, 0, 0, 1, true)
    for (const s of sides) {
      lampPost(b, s * 5.894, 0, 2.134, 0.838)
      lampPost(b, s * 5.894, 0, -2.134, 0.838)
      censer(b, s * 9.5, 0.004, 4.911, 0.704)
      for (let j = 0; j < 22; j++) {
        const x = rng(6.9, 13.8) * s,
          z = rng(-8.32, -3.72)
        rock(b, x, 0.246, z, rng(0.481, 1.5), rng(0.43, 1.71), rng(0.45, 1.5), true, 10)
        scrub(b, x, 0.114, z + 0.49, 0.82, K.fern)
      }
    }
    b.box(K.slate, 0x6a7777, -7.624, 1.684, 0.414, 1.822, 3.516, 0.81)
    b.box(K.stone, gray, -7.624, 3.566, 0.414, 2.114, 0.298, 1.056)
    b.box(K.stone, gray, -7.624, 0.25, 0.414, 2.31, 0.5, 1.185)
    board(b, -7.624, 2.449, 0.914, 1.718, 9)
    for (const [x, h, z, w, d] of [
      [-13, 17, -15, 6, 6],
      [-9, 26, -19, 10, 10],
      [0, 44, -23, 16, 13],
      [10, 30, -19, 8.6, 9],
      [17, 23, -22, 8.3, 7],
    ]) {
      crag(b, x, h, z, w, d, h + 31, 0.23, 32)
      pine(b, x, h - 0.32, z, rng(4.51, 7.8), rng(-PI, PI), 0)
    }
  })
}
