import { K, PI, sin, cos, random, TAU, mix, shade } from './mesh.js'
import { pine, maple, grass, fallen, scrub, tendrils } from './grove.js'
import { board, lantern } from './temples.js'
import { rock, crag } from './mountains.js'
import { prop } from './props.js'
import { sanctuary } from './terrain.js'
const sides = [-1, 1]
const oak = 0x6c4727,
  tea = 0x885b32,
  iron = 0x432b1e,
  bale = 0xbd984a
const rng = random(916132)
function reed(b, y, w, d, rise) {
  for (const s of sides) {
    const edge = (t, v, down = 0) => {
      const f = t * 2 - 1
      return [
        (w + 0.35 * v) * f,
        y + rise * (1 - v) * (0.98 - 0.247 * v) + 0.16 * f * f * v + 0.053 * sin(t * 10) - down,
        s * v * d,
        t * w * 0.813,
        v * 1.26,
      ]
    }
    b.grid(K.straw, 0xffecb4, 24, 8, (t, v) => edge(t, v))
    b.grid(K.straw, 0x9e8459, 12, 3, (t, v) => edge(t, v, 0.21))
    b.grid(K.straw, 0xe0b277, 22, 2, (t, v) => edge(t, 1, v * 0.235))
    for (let i = 0; i < 6; i++) b.rod(K.wood, oak, edge(0, i / 6, 0.31), edge(1, i / 6, 0.31), 0.059, 0.068, 6)
    for (let i = 0; i <= 10; i++) {
      for (let j = 0; j < 3; j++)
        b.rod(K.wood, tea, edge(i / 10, j / 3, 0.35), edge(i / 10, (j + 1) / 3, 0.35), 0.061, 0.06, 6)
    }
    for (let i = 0; i < w * (b.lite ? 31 : 75); i++) {
      const t = rng(),
        p = edge(t, 1, rng(0.01, 0.17)),
        f = edge(t, rng(0.78, 0.96))
      const bottom = [p[0] + rng(-0.077, 0.077), p[1] - rng(0.105, 0.226), p[2] + s * rng(0, 0.131)]
      b.quad(
        K.solid,
        shade(0x9c783f, rng(0.59, 1.37)),
        [f[0] - 0.036, f[1] + 0.027, f[2]],
        [f[0] + 0.039, f[1] + 0.028, f[2]],
        bottom,
        [bottom[0] - 0.019, bottom[1] - 0.07, bottom[2]],
      )
    }
    for (const t of [0, 1]) b.rod(K.bark, 0xb39b71, edge(t, 0.01, -0.04), edge(t, 1, -0.04), 0.122, 0.119, 8)
  }
  b.rod(K.bark, 0xcc9f73, [-w - 0.38, y + rise + 0.036, 0], [w + 0.36, y + rise + 0.036, 0], 0.161, 0.166, 9)
  for (let s of sides) {
    const q = w * s * 0.89
    for (let j = 0; j < 2; j++) {
      b.rod(
        K.wood,
        tea,
        [q, y + rise + 0.55, j ? 0.376 : -0.376],
        [q, y + rise - 0.29, j ? -0.4 : 0.4],
        0.067,
        0.067,
        7,
      )
    }
  }
}
export function woodenDesk(b, x, y, z, w, d, h) {
  b.at(x, y, z, 0, 1, () => {
    b.box(K.wood, iron, 0, h - 0.113, 0, w - 0.14, 0.172, d - 0.147)
    for (const i of sides) {
      for (const j of sides)
        b.box(K.wood, oak, i * (w * 0.5 - 0.127), h * 0.5, j * (d * 0.5 - 0.126), 0.091, h, 0.092)
      b.box(K.wood, tea, 0, h - 0.044, i * d * 0.25, w, 0.088, d * 0.486)
      b.box(K.gold, 0x9e7634, 0, h - 0.137, i * (d * 0.5 - 0.066), w - 0.21, 0.021, 0.022)
    }
  })
}
export function book(b, x, y, z, k = 0) {
  b.box(K.solid, 0xcdbe8f, x, y + 0.032, z, 0.272, 0.064, 0.36)
  for (let s of [0, 0.066]) b.box(K.wood, [0x263849, 0x663e27, 0x17403b][k % 3], x, y + s, z, 0.279, 0.009, 0.371)
  b.box(K.solid, 0xd6c293, x + 0.068, y + 0.072, z - 0.046, 0.063, 0.004, 0.207)
  for (let j = 0; j < 5; j++)
    b.box(K.solid, 0x685939, x + 0.067, y + 0.075, z - 0.104 + j * 0.032, 0.023, 0.003, 0.021)
}
export function hanging(b, x, top, z, h, id = 43) {
  const w = h * (id === 43 ? 0.382 : 0.527)
  b.quad(
    id,
    0xffffff,
    [x - w * 0.5, top - h, z],
    [x + w * 0.5, top - h, z],
    [x + w * 0.5, top, z],
    [x - w * 0.5, top, z],
  )
  for (let v of [top, top - h])
    b.rod(K.wood, iron, [x - w * 0.5 - 0.066, v, z], [x + w * 0.5 + 0.066, v, z], 0.033, 0.033, 9, true)
}
function study(b) {
  hanging(b, 0, 3.257, -2.581, 1.84, 44)
  b.at(3.976, 0, -0.5, -PI * 0.5, 1, () => hanging(b, 0, 3.172, 0, 1.71))
  woodenDesk(b, 0, 0.37, -1.88, 3.41, 1.12, 0.88)
  for (let i = 0; i < 3; i++) book(b, -1, 0.37 + 0.884 + 0.074 * i, -1.81, i)
  b.quad(45, 0xe5d6ab, [-0.55, 1.256, -1.62], [0.55, 1.256, -1.62], [0.55, 1.256, -2.17], [-0.55, 1.256, -2.17])
  for (let s of sides)
    b.rod(K.wood, oak, [s * 0.56, 1.277, -1.54], [s * 0.56, 1.277, -2.254], 0.051, 0.051, 9, true)

  prop(b, 1, 1.3, 1.256, -2.05, 0.881, 0.21)
  prop(b, 0, 2.92, 0.37, -2.32, 2.08, 1.27)
  prop(b, 2, -1.29, 0.37, -0.528, 1.9, 0.14)
  for (let i = 0; i < 2; i++)
    b.pole(K.solid, 0xaa8042, 0, 0.37 + i * 0.055, -0.858, 0.068, 0.47 - i * 0.05, 0.43, 20, true)
  b.at(-3.39, 0.37, 0, PI * 0.5, 1, () => {
    for (let i = 0; i < 4; i++) b.box(K.wood, oak, 0, 0.18 + i * 0.556, 0, 3, 0.081, 0.54)
    for (const s of sides) b.box(K.wood, tea, 1.453 * s, 1, 0, 0.124, 2, 0.57)
    for (let j = 0; j < 5; j++)
      for (let k = 0; k < 3; k++) {
        if (j === 4 || j === 0 || k === 1)
          prop(b, j % 2, -1.06 + 0.523 * j, 0.23 + k * 0.556, 0, rng(0.51, 0.84), j)
        else for (let l = 0; l < 4; l++) book(b, -1.06 + 0.523 * j, 0.224 + k * 0.556 + l * 0.075, 0.02, k)
      }
  })
  woodenDesk(b, 3.11, 0.37, 0.3, 1.41, 3.52, 0.42)
  b.box(K.solid, 0x736f56, 3.11, 0.86, 0.31, 1.36, 0.14, 3.4)
  b.box(K.solid, 0xa29b6e, 3.11, 1.034, -0.82, 1.06, 0.23, 0.64)
}
function hut(b, x, z, angle, scale, inside = false) {
  b.at(x, 0, z, angle, scale, () => {
    b.box(K.wall, 0x9a8667, 0, 0.125, 0.38, 8.7, 0.25, 6.9)
    for (let i = -12; i <= 12; i++)
      b.box(K.wood, shade(0x936c48, rng(0.75, 1.11)), 0.347 * i, 0.293, 0.393, 0.342, 0.15, 6.85)
    b.box(K.stone, 0xb5a486, 0, 0.09, 4.028, 3.22, 0.18, 0.53)
    for (const s of sides) {
      for (const v of [-2.67, 0, 2.76, 3.46]) {
        b.pole(K.wood, tea, s * 4.05, 0.29, v, 3.2, 0.112, 0.119, 8)
      }
      for (let q = 0; q < 3; q++)
        b.rod(K.wood, oak, [s * 4.05, 3.28, -2.69 + q * 1.96], [s * 4.05, 3.28, -0.73 + q * 1.96], 0.11, 0.11, 7)
      b.box(K.bamboo, 0xe9d4b4, s * 4.07, 1.84, 0, 0.13, 3.04, 5.4)
      {
        const a = 2.664
        b.quad(
          K.bamboo,
          0xe9d8bb,
          [1.094 * s, 0.36, a],
          [4.057 * s, 0.36, a],
          [4.057 * s, 3.26, a],
          [1.094 * s, 3.26, a],
        )
      }
      b.pole(K.wood, oak, s * 1.06, 0.37, 2.68, 2.91, 0.112, 0.112, 7)
      b.pole(K.wood, tea, s * 3.89, 0.37, 3.52, 3.12, 0.121, 0.115, 7)
      b.box(K.wood, iron, 0, 3.148, s * 2.719, 8.44, 0.236, 0.21)
      b.box(K.wood, tea, 0, 3.277, 3.46, 8.659, 0.255, 0.23)
      b.box(K.wood, oak, s * 2.49, 1.809, 2.765, 2.19, 1.39, 0.116)
      b.quad(
        K.screens,
        0xeebc62,
        [s * 1.49, 1.21, 2.837],
        [s * 3.49, 1.21, 2.837],
        [s * 3.49, 2.43, 2.837],
        [s * 1.49, 2.43, 2.837],
      )
      for (let k = 0; k < 4; k++) b.box(K.wood, oak, s * (1.52 + k * 0.651), 1.81, 2.852, 0.062, 1.27, 0.042)
      b.quad(
        K.bamboo,
        0xb4956f,
        [s * 4.07, 3.14, -2.69],
        [s * 4.07, 3.14, 2.69],
        [s * 4.07, 5.77, 0],
        [s * 4.07, 5.77, 0],
      )
      if (inside)
        b.at(s * 1.11, 0, 2.67, -1.49 * s, 1, () => b.box(K.wood, tea, -s * 0.56, 1.694, 0, 1.09, 2.682, 0.127))
      lantern(b, s * 3.36, 3.14, 3.536, 0.737)
    }
    b.box(K.bamboo, 0xd7b487, 0, 1.84, -2.702, 8.21, 3, 0.173)
    if (!inside) b.box(K.wood, 0x815333, 0, 1.685, 2.71, 2.18, 2.713, 0.16)
    reed(b, 3.61, 4.94, 4.21, 2.31)
    if (inside) {
      study(b)
      for (const s of sides) lantern(b, s * 1.79, 3.337, -1.61, 0.838)
      prop(b, 2, 2.19, 0.37, 3.24, 1.58, 0.15)
      prop(b, 0, -3.64, 0.37, 2.99, 1.51, -0.57)
    }
  })
}

function bambooFence(b, x, z, length, yaw) {
  b.at(x, 0, z, yaw, 1, () => {
    const n = Math.round(length / 0.32)
    for (let j = 0; j <= n; j++) {
      const px = length * (j / n - 0.5),
        h = rng(0.85, 1.05) + (j % 7 === 0 ? 0.26 : 0)
      b.pole(K.wood, shade(0xa3894e, rng(0.77, 1.05)), px, -0.13, 0, h + 0.17, 0.063, 0.051, 5, true)
      for (const y of [0.24, 0.72])
        if (j % 7 === 1) b.pole(K.wood, iron, px, y, -0.014, 0.059, 0.077, 0.077, 5, true)
    }
    for (const y of [0.278, 0.7])
      b.rod(K.wood, 0x90713a, [-length * 0.5, y, 0.074], [length * 0.5, y, 0.074], 0.057, 0.052, 6, true)
  })
}
export function herbs(b) {
  b.at(...sanctuary, 0, 1, () => {
    const flower = [0xfeeee4, 0xd89cda, 0xe57f4b, 0xc0eafa, 0x8e7af7, 0xffd078]
    const leaf = [0xa3ce8c, 0x8abe9a, 0x8a9e6b, 0x8eabb3, 0x7c9594, 0x9fbb6e]
    for (let s of sides)
      for (let i = 0; i < 2; i++)
        for (let j of [0, 1, 2]) {
          const x = s * (6.52 + i * 9.56),
            z = j === 2 ? -18.6 : 6.273 + j * 9.73,
            breed = (j + 2 * i + (s < 0 ? 0 : 3)) % 6
          b.box(K.ground, 0xb8a78c, x, -0.212, z, 8.22, 0.758, 8.21)
          for (let a of sides) {
            b.box(K.wood, 0x805839, x + 4.09 * a, 0.13, z, 0.134, 0.236, 8.34)
            b.box(K.wood, 0x916a51, x, 0.13, z + a * 4.086, 8.22, 0.236, 0.123)
            // Shallow irrigation channels with stones and pegged wooden rims
            b.quad(
              42,
              0x9bd3b9,
              [x + 4.2 * a, 0.047, z + 4.825],
              [x + 5.27 * a, 0.047, z + 4.825],
              [x + 5.27 * a, 0.047, z - 4.825],
              [x + 4.2 * a, 0.047, z - 4.825],
            )
            b.quad(
              42,
              0x9bd3b9,
              [x - 4.17, 0.048, z + 4.23 * a],
              [x + 4.17, 0.048, z + 4.23 * a],
              [x + 4.17, 0.048, z + 5.42 * a],
              [x - 4.17, 0.048, z + 5.42 * a],
            )
            for (let h = -2; h <= 2; h++)
              b.pole(K.wood, oak, x + 4.13 * a, 0, z + h * 1.976, 0.38, 0.098, 0.094, 6, true)
          }
          for (let l = -4; l <= 4; l++)
            for (let m = -4; m <= 4; m++) {
              const u = x + l * 0.856 + rng(-0.118, 0.118),
                v = z + m * 0.878 + rng(-0.128, 0.128)
              const h = rng(0.427, 0.864) + 0.067 * breed
              const large = breed === 1 || breed === 3
              scrub(b, u, 0.204, v, h * 1.14, large ? K.shrub : K.fern, leaf[breed], 3)
              const color = shade(flower[breed], rng(0.82, 1.14))
              for (let bud = 0; bud < 2; bud++) {
                const a = bud ? rng(0, TAU) : 0
                const arm = bud ? h * 0.29 : 0
                const height = h * (bud ? 0.78 : 1)
                b.rod(
                  K.solid,
                  0x526129,
                  [u, 0.16, v],
                  [u + arm * sin(a), 0.189 + height, v + arm * cos(a)],
                  0.019,
                  0.009,
                  4,
                )
                const px = u + arm * sin(a),
                  pz = v + arm * cos(a),
                  py = 0.172 + height
                if (!bud && breed === 2) {
                  b.lathe(
                    K.solid,
                    color,
                    px,
                    py,
                    pz,
                    [
                      [-0.12, 0.01],
                      [0, 0.116],
                      [0.087, 0.073],
                      [0.11, 0.01],
                    ],
                    7,
                  )
                } else {
                  for (let k = 0; k < 5; k++) {
                    const q = a + (k * TAU) / 5,
                      dx = cos(q) * 0.13,
                      dz = sin(q) * 0.13,
                      up = py + 0.063 + 0.028 * cos(k)
                    b.quad(
                      K.solid,
                      color,
                      [px, py, pz],
                      [px + dx * 0.6 + dz * 0.41, py + 0.037, pz + dz * 0.6 - dx * 0.41],
                      [px + dx, up, pz + dz],
                      [px + dx * 0.6 - dz * 0.41, py + 0.037, pz + dz * 0.6 + dx * 0.41],
                      1,
                      1,
                      0.73,
                    )
                  }
                  b.pole(K.glow, 0xffbc48, px, py, pz, 0.052, 0.024, 0.028, 5, true)
                }
              }
            }
        }
  })
}
function basin(b, x, z) {
  b.at(x, 0, z, 0.29, 1, () => {
    b.lathe(
      K.stone,
      0x928b77,
      0,
      0,
      0,
      [
        [0, 1.21],
        [0.14, 1.27],
        [0.29, 1.11],
        [0.68, 1.09],
        [0.74, 1.17],
        [0.91, 1.17],
        [0.98, 1.12],
        [0.98, 0.837],
        [0.3, 0.838],
      ],
      14,
    )
    b.pole(42, 0xacdac6, 0, 0.714, 0, 0.074, 0.847, 0.847, 22, true)
    for (const s of sides) b.pole(K.wood, oak, 1.25 * s, 0, 0, 2.37, 0.114, 0.1, 8)
    b.rod(K.wood, tea, [-1.56, 2.26, 0], [1.54, 2.26, 0], 0.157, 0.156, 8, true)
    b.rod(K.wood, iron, [0, 2.27, 0], [0, 0.98, 0.14], 0.021, 0.021, 5)
    for (let i = -5; i <= 5; i++)
      b.rod(K.wood, 0xccaa66, [0.044 * i - 0.02, 2.26, 0], [0.044 * i + 0.021, 2.26, 0], 0.192, 0.194, 9, true)
    prop(b, 0, -1.34, 0.016, 0.857, 1.116)
  })
}
function walk(b, x, z, w, d) {
  const n = Math.ceil(d / 1.133)
  for (let j = 0; j < n; j++)
    for (let s of sides) {
      b.box(
        K.stone,
        shade(0xa3a598, rng(0.77, 1.213)),
        x + s * w * 0.25,
        -0.036,
        z + d * ((j + 0.5) / n - 0.5),
        w * 0.49,
        0.175,
        d / n - 0.027,
      )
    }
}
export function garden(b) {
  b.at(...sanctuary, 0, 1, () => {
    b.box(K.meadow, 0xeae6c5, 0, -0.56, 0, 63, 1.12, 58)
    hut(b, 0, -5.66, 0, 1, true)
    hut(b, -14.29, -6.25, 0.376, 0.813)
    hut(b, 14.21, -6.81, -0.328, 0.754)
    walk(b, 0, 12, 2.52, 27.19)
    walk(b, -10, -0.89, 2.36, 2.8)
    for (const s of sides) {
      bambooFence(b, 24 * s, 0, 47, PI * 0.5)
      bambooFence(b, 13.12 * s, 23.53, 21.63, 0)
      bambooFence(b, 13.12 * s, -23.53, 21.63, 0)
      for (let k = 0; k < 2; k++) b.pole(K.wood, 0x624428, 2.09 * s, 0, 22.97 + k, 3.52, 0.171, 0.142, 8)
      lantern(b, 1.611 * s, 2.811, 24.04, 0.71)
      for (let k = 0; k < 4; k++) lantern(b, s * 1.485, 0.004, 20.38 - 6.34 * k, 0.683, true)
      for (let j = 0; j < 6; j++) {
        const x = s * (1.199 + j * 0.633)
        b.box(K.stone, shade(0xada594, rng(0.74, 1.18)), x, 0.023, -0.17, 0.58, 0.118, 1.361)
      }
      for (let j = 0; j < 40; j++) {
        let u = rng(-23.81, 23.81),
          v = rng(-23.81, 23.81)
        if (j % 2 === 0) u = s * rng(22, 24)
        else v = s * rng(21.65, 23.4)
        if (Math.abs(u) < 2.4) continue
        grass(b, u, 0.017, v, rng(0.46, 1.62))
      }
      for (let i = 0; i < 10; i++) {
        const t = i * 0.9
        const x = s * rng(24.9, 29),
          z = -22.5 + i * 5
        if (i % 2 === 1) pine(b, x, -0.02, z, rng(6.23, 12), t, 1)
        else maple(b, x, -0.02, z, rng(7, 12.5), t, 0, i % 3 ? 1 : 0)
        prop(b, 3 + (i % 6), x, -1.15, z, rng(1.38, 2.47), t)
      }
      for (const m of [-1, 1]) {
        maple(b, s * 6.54, -0.09, 24.6 * m, 8.92, s * 0.44, 1, 1)
        pine(b, s * 13.36, 0, 25 * m, 8.77, m, 1)
        maple(b, s * 18, -0.236, 25 * m, 11.41, m, 0, 0)
      }
      maple(b, s * 8.81, 0, -6.746, 8.86, s * 0.631, 1, s > 0 ? 1 : 0)
      pine(b, s * 10, 0, -12.8, 8.074, s, 1)
      for (let j = 0; j < 14; j++)
        scrub(b, s * rng(4, 10), 0, rng(-4.3, -2.64), rng(0.64, 2), j % 2 ? K.fern : K.shrub, 0xa8b282)
      for (let j = 0; j < 8; j++) prop(b, 3 + (j % 6), s * rng(4, 9), -0.21, rng(-4, -2.45), rng(0.18, 0.94), j)
    }
    b.box(K.wood, iron, 0, 3.04, 23.46, 5.17, 0.281, 1.36)
    for (let s of sides) b.box(K.wood, oak, s * 0.789, 2.91, 24.41, 0.15, 0.24, 1.03)
    b.at(0, 0, 23.46, 0, 1, () => reed(b, 3.35, 3.14, 1.335, 0.884))
    board(b, 0, 2.633, 24.84, 2.154, 2)
    basin(b, -4.25, 0.03)
    woodenDesk(b, 5.32, 0, 0.15, 3.33, 1.22, 0.89)
    for (let i = 0; i < 3; i++) {
      prop(b, 2, 4.35 + i, 0.89, 0.18, 1.673, 0.314 * i)
      scrub(b, 4.35 + i, 1, 0.15, 0.66, i % 2 ? K.fern : K.shrub, 0x84bb76, 3)
    }
    prop(b, 0, 7.74, 0.01, -0.41, 1.864, -0.88)
    for (let j = 0; j < 170; j++) {
      const x = rng(-1.23, 1.23),
        z = rng(-1.09, 25)
      if (rng() < 0.75 && z < 16) continue
      fallen(b, x, 0.064, z, rng(0.48, 1.4), rng(0, TAU))
    }
  })
}
