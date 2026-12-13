import { K, TAU, PI, sin, cos, shade } from './mesh.js'

// The lower hall has an open nave. Door leaves, ceiling coffers, altar and
// columns all participate in the same collision mesh as the exterior stairs.
const oxblood = 0x792113,
  lacquer = 0x4c1c16,
  copper = 0xa97539,
  gilt = 0xdeb978
const malachite = 0x163b37,
  basalt = 0x635e56,
  slate = 0x858171,
  sides = [-1, 1]
function panel(b, kind, color, x, y, z, w, h) {
  b.quad(
    kind,
    color,
    [x - w / 2, y - h / 2, z],
    [x + w / 2, y - h / 2, z],
    [x + w / 2, y + h / 2, z],
    [x - w / 2, y + h / 2, z],
  )
}
function door(b, s) {
  b.at(3.65 * s, 0, 5.63, -s * 1.395, 1, () => {
    const x = -s * 1.804
    b.box(K.wood, oxblood, x, 2.31, 0, 3.608, 4.62, 0.236)
    for (const f of sides) {
      const z = f * 0.123
      b.box(K.wood, lacquer, x, 2.31, z, 3.23, 4.32, 0.031)
      b.box(K.wood, 0x8c3120, x, 2.31, z + f * 0.022, 3.1, 4.14, 0.027)
      for (let k of sides) {
        b.box(K.gold, copper, x + 1.571 * k, 2.31, 0.161 * f, 0.023, 4.196, 0.036)
        b.box(K.gold, copper, x, 2.31 + 2.11 * k, 0.161 * f, 3.15, 0.026, 0.037)
      }
      for (let j = -2; j <= 2; j++)
        for (let k = -3; k <= 3; k++) {
          const X = x + j * 0.63,
            Y = 2.31 + k * 0.566
          if (k === 0 && j === -s * 2) continue
          b.rod(K.gold, gilt, [X, Y, 0.169 * f], [X, Y, 0.244 * f], 0.068, 0.028, 8, true)
        }
      b.at(x - s * 1.24, 2.31, 0.188 * f, f === 1 ? 0 : PI, 1, () => {
        panel(b, K.lotus, gilt, 0, 0, 0.003, 0.473, 0.473)
        b.rod(K.gold, copper, [0, 0, 0], [0, 0, 0.165], 0.076, 0.061, 9, true)
        const p = []
        for (let j = 0; j <= 15; j++)
          p.push([0.151 * sin((j * TAU) / 15), -0.131 + 0.157 * cos((j * TAU) / 15), 0.113])
        b.path(K.gold, gilt, p, 0.029, 6)
      })
    }
  })
}
function altar(b) {
  b.at(0, 0, -2.2, 0, 1, () => {
    // Local origin of the rotating instrument. The solid base is kept in the
    // static scene, leaving the polished rings free to turn above it.
    b.celestial = { center: b.world([0, 3.164, 0]), scale: b.tr[5], angle: Math.atan2(b.tr[4], b.tr[3]) }
    b.at(0, 0, 0, PI / 8, 1, () => {
      b.pole(K.stone, slate, 0, 0, 0, 0.149, 2.947, 2.91, 8)
      b.pole(K.stone, basalt, 0, 0.148, 0, 0.166, 2.539, 2.461, 8)
      b.pole(K.enamel, malachite, 0, 0.307, 0, 0.117, 1.931, 1.86, 8)
      b.lathe(
        K.enamel,
        0x37524b,
        0,
        0,
        0,
        [
          [0.413, 1.689],
          [0.52, 1.732],
          [0.59, 1.631],
          [0.671, 1.381],
          [0.96, 1.291],
          [1.092, 1.556],
          [1.16, 1.62],
          [1.248, 1.62],
          [1.28, 1.521],
          [1.28, 0],
        ],
        16,
      )
      for (const [y, r] of [
        [0.323, 2.42],
        [0.471, 1.736],
        [0.58, 1.689],
        [1.101, 1.596],
        [1.217, 1.661],
      ])
        b.pole(K.gold, gilt, 0, y, 0, 0.034, r, r, 16, false)
      b.pole(K.solid, 0x153332, 0, 1.281, 0, 0.025, 1.451, 1.451, 32)
      for (let i = 0; i < 16; i++)
        b.at(0, 0, 0, (TAU * (i + 0.5)) / 16, 1, () => {
          panel(b, K.lotus, gilt, 0, 0.844, 1.345, 0.291, 0.289)
          b.box(K.gold, copper, 0.243, 0.842, 1.313, 0.026, 0.331, 0.085)
        })
      for (let i = 0; i < 8; i++)
        b.at(0, 0, 0, (TAU * i) / 8, 1, () => {
          b.pole(K.gold, copper, 0, 0.417, 1.659, 0.969, 0.094, 0.055, 9)
          b.pole(K.glow, 0xffcc87, 0, 1.359, 1.659, 0.131, 0.063, 0.023, 8)
        })
    })
  })
}
export function sanctum(b, { post, dougong, lantern }) {
  // The wall returns and the inner lacquer frame cover the gaps behind the gallery.
  b.box(K.stone, 0x96928a, 0, -0.034, 0, 23.6, 0.082, 15.38)
  b.box(K.stone, 0x665f57, 0, 0.018, 0, 18.37, 0.042, 11.21)
  b.box(K.door, 0x762822, 0, 0.042, 2.844, 4.54, 0.019, 7.49)
  b.box(K.wood, malachite, 0, 5.646, 0, 19.03, 0.41, 11.51)
  b.box(K.wood, lacquer, 0, 5.16, 5.47, 20.19, 1.19, 0.59)
  b.box(K.wood, lacquer, 0, 5.16, -5.47, 20.19, 1.19, 0.59)
  b.box(K.gold, copper, 0, 4.634, 5.47, 7.67, 0.09, 0.64)
  b.box(K.wood, malachite, 0, 5.24, 6.93, 9.24, 0.867, 0.56)
  for (let i = -4; i <= 4; i++) panel(b, K.damask, 0xffdda0, i * 2.14, 5.079, 5.773, 2.107, 0.657)
  for (let i = -4; i <= 4; i++)
    for (let j = -2; j <= 2; j++) {
      const x = 2.06 * i,
        z = 2.13 * j,
        r = 0.948
      b.quad(
        K.lotus,
        0xc0985f,
        [x - r, 5.43, z + r],
        [x + r, 5.43, z + r],
        [x + r, 5.43, z - r],
        [x - r, 5.43, z - r],
      )
      b.box(K.gold, copper, x - 1.01, 5.409, z, 0.051, 0.099, 2.1)
    }
  for (let j = -2; j <= 2; j++) {
    const z = j * 2.131 - 0.968
    b.box(K.wood, lacquer, 0, 5.283, z, 18.68, 0.266, 0.226)
    b.box(K.gold, copper, 0, 5.137, z, 18.68, 0.033, 0.167)
    for (let i = -3; i <= 3; i++) panel(b, K.damask, 0xffdf90, i * 2.569, 5.264, z + 0.13, 2.531, 0.18)
  }
  for (const s of sides) {
    door(b, s)
    b.box(K.gold, copper, s * 2.093, 0.057, 2.844, 0.041, 0.014, 7.47)
    b.box(K.gold, gilt, s * 2.01, 0.057, 2.844, 0.016, 0.014, 7.47)
    b.box(K.wood, oxblood, 3.82 * s, 2.343, 5.536, 0.381, 4.692, 0.562)
    b.box(K.gold, copper, 3.64 * s, 2.348, 5.856, 0.053, 4.693, 0.077)
    b.box(K.wood, malachite, 9.18 * s, 2.79, 0, 0.121, 5.42, 11.24)
    b.box(K.wood, lacquer, 6.527 * s, 2.79, 5.555, 5.463, 5.42, 0.153)
    b.box(K.wood, lacquer, 4.58 * s, 2.79, -5.555, 9.192, 5.42, 0.212)
    lantern(b, 3.029 * s, 4.86, 7.442, 1.29)
    lantern(b, 4.371 * s, 0, 8.766, 1.17, true)
    for (let j = -2; j <= 2; j++) {
      const z = 2.14 * j
      b.at(9.06 * s, 0, z, -s * PI * 0.5, 1, () => {
        b.box(K.wood, 0x763523, 0, 2.72, 0.021, 2.07, 5.412, 0.221)
        b.box(K.screens, 0xeaa65a, 0, 2.73, 0.142, 1.57, 3.29, 0.07)
        b.box(K.gold, copper, 0, 0.859, 0.136, 1.697, 0.073, 0.101)
        b.box(K.gold, gilt, 0, 4.527, 0.136, 1.692, 0.065, 0.099)
        panel(b, K.damask, 0xf6debf, 0, 4.899, 0.148, 1.73, 0.252)
      })
    }
    for (const z of [-3.64, 0.04, 3.71]) {
      for (let x of [4.37, 7.89]) {
        post(b, s * x, z, 5.024, 0.28, 1)
        dougong(b, s * x, 4.239, z, 0.916, 1)
        if (x < 5) lantern(b, s * (x - 0.29), 4.28, z + 0.796, 0.979)
      }
    }
    for (let r = 0; r < 3; r++) {
      const x = s * (4.72 + r * 1.883)
      for (let f of sides)
        b.at(x, 0, f * 5.266, f === -1 ? 0 : PI, 1, () => {
          b.box(K.wood, oxblood, 0, 2.75, 0, 1.839, 5.35, 0.185)
          b.box(K.enamel, malachite, 0, 2.734, 0.129, 1.688, 3.74, 0.127)
          panel(b, K.damask, 0xffd999, 0, 4.871, 0.126, 1.58, 0.288)
          for (let k = -2; k <= 2; k++)
            panel(b, K.lotus, shade(0xceac73, 1 - k * 0.106), 0, 2.688 + k * 0.698, 0.218, 0.645, 0.645)
        })
    }
    for (let j = 0; j < 6; j++) {
      const x = s * (0.33 + j * 0.574)
      const h = 4.3 + 0.234 * cos(j * 1.42)
      b.box(K.enamel, 0x143436, x, 2.578, -5.267, 0.562, 4.97, 0.269)
      b.pole(K.gold, copper, x, 0.21, -5.086, h - 0.21, 0.053, 0.035, 10)
      b.pole(K.gold, gilt, x, h, -5.086, 0.36, 0.039, 0, 9)
    }
    lantern(b, 2.64 * s, 0.012, -0.41, 1.061, true)
  }
  altar(b)
}
