import { K, mix, random, PI, TAU, sin, cos, plus, dist, shade, lerp3 } from './mesh.js'

const rand = random(5813)
function branch(b, a, c, r, s, bends, arcs) {
  let prev = a
  for (let j = 1; j <= bends; j++) {
    const v = j / bends
    let q = lerp3(a, c, v)
    if (j < bends) {
      const d = (dist(a, c) / bends) * 0.165
      q = plus(q, rand(-d, d), rand(-d, d), rand(-d, d))
    }
    b.rod(K.bark, 0x8c785f, prev, q, mix(r, s, (j - 1) / bends) * 1.1, mix(r, s, v), arcs)
    prev = q
  }
}
// A spray is attached at a branch tip in several planes, including one facing upward.
function spray(b, pos, w, h, angle, tilt, k, color) {
  const x = cos(angle) * w * 0.5,
    z = -sin(angle) * w * 0.5
  const a = plus(pos, -x, 0, -z),
    p = plus(pos, x, 0, z)
  const tx = sin(angle) * h * sin(tilt),
    tz = cos(angle) * h * sin(tilt),
    ty = h * cos(tilt)
  const close = b.name === '山门' || b.name === '峡口' || b.name === '主峰' || b.name === '百药园'
  if (close && (k === K.maple || k === 37 || k === K.pine) && b.tr[5] > 3) {
    const segments = b.lite ? 2 : 3
    b.grid(k, color, segments, segments, (u, v) => {
      let o = lerp3(a, p, u)
      // A slight cup around the midrib keeps the crown rounded at grazing angles.
      const bend = w * (0.146 * sin(PI * v) + 0.321 * (u - 0.5) ** 2 + 0.081 * (2 * u - 1) * v)
      return [
        o[0] + tx * v - bend * sin(angle) * cos(tilt),
        o[1] + ty * v + bend * sin(tilt),
        o[2] + tz * v - bend * cos(angle) * cos(tilt),
        u,
        v,
        shade(color, 0.744 + v * 0.28),
      ]
    })
  } else b.quad(k, color, a, p, plus(p, tx, ty, tz), plus(a, tx, ty, tz), 1, 1, 0.84)
}

export function pine(b, x, y, z, height = 6, yaw = 0, lod = 1) {
  b.at(x, y, z, yaw, height, () => {
    const tint = shade(rand() < 0.5 ? 0x99b2ac : 0xabb991, rand(0.74, 1.23))
    const lean = rand(0.05, 0.31)
    const origin = [0, -0.22, 0]
    const head = [lean, 0.9, rand(-0.1, 0.11)]
    const trunk = [origin, [-0.065, 0.244, 0.04], [lean * 0.53, 0.41, 0.014], [lean * 0.3, 0.64, -0.024], head]
    if (lod === 0) {
      b.rod(K.wood, 0x54372b, origin, head, 0.034, 0.007, 4)
    } else {
      for (let j = 0; j < 4; j++)
        branch(
          b,
          trunk[j],
          trunk[j + 1],
          0.056 - j * 0.012,
          0.043 - j * 0.012,
          lod === 2 ? 3 : 1,
          lod === 2 ? 9 : 5,
        )
      if (lod === 2)
        for (let j = 0; j < 6; j++)
          branch(b, [0, 0.142, 0], [0.25 * cos(j), -0.09, 0.25 * sin(j)], 0.035, 0.006, 3, 6)
    }
    const n = lod === 2 ? 13 : lod === 1 ? 8 : 4
    for (let j = 0; j < n; j++) {
      const t = j / (n - 1),
        angle = j * 2.4 + rand(-0.24, 0.24),
        r = rand(0.24, 0.55) * (1 - t * 0.97)
      const step = Math.min(3, 1 + Math.floor(t * 3))
      const a = lerp3(trunk[step], trunk[step + 1], t * 3 - step + 1)
      const c = plus(a, cos(angle) * r, 0.08 + rand(-0.07, 0.06), sin(angle) * r)
      if (lod) {
        const m = plus(lerp3(a, c, 0.66), 0, -0.052, 0)
        branch(b, a, m, 0.021, 0.012, lod === 2 ? 2 : 1, 5)
        branch(b, m, c, 0.012, 0.004, 1, 4)
      }
      const size = rand(0.372, 0.69) * (lod === 0 ? 1.31 : 1)
      const col = shade(tint, 0.76 + 0.3 * t)
      const layers = lod === 2 ? 6 : 3
      for (let i = 0; i < layers; i++) {
        let q = i < 3 ? c : plus(c, rand(-0.145, 0.145), rand(-0.052, 0.033), rand(-0.12, 0.12))
        const ang = angle + i * 2.24
        let tilt = i % 3 === 2 ? 1.32 : rand(0.04, 0.6)
        const w = size * rand(0.85, 1.12) * (i < 3 ? 1 : 0.72)
        const h = w * (i % 3 === 2 ? 0.72 : 0.417)
        q = plus(q, -sin(ang) * sin(tilt) * h * 0.5, -h * 0.12, -cos(ang) * sin(tilt) * h * 0.5)
        spray(b, q, w, h, ang, tilt, K.pine, shade(col, rand(0.83, 1.07)))
      }
    }
  })
}

export function maple(b, x, y, z, height = 8, yaw = 0, detail = 1, autumn = 0) {
  b.at(x, y, z, yaw, height, () => {
    const trunk = [
      [0, -0.18, 0],
      [-0.04, 0.19, 0.01],
      [0.034, 0.335, 0.028],
      [0.016, 0.535, 0.018],
      [0.101, 0.706, 0.04],
      [0.14, 0.89, -0.013],
    ]
    for (let j = 0; j < 5; j++)
      branch(b, trunk[j], trunk[j + 1], 0.069 - j * 0.012, 0.055 - j * 0.012, detail ? 3 : 1, detail ? 12 : 6)
    if (detail)
      for (let j = 0; j < 7; j++)
        branch(b, [0, 0.134, 0], [0.21 * cos(j), -0.064, 0.21 * sin(j)], 0.046, 0.007, 3, 7)
    const tint = autumn === 1 ? 0xffe288 : autumn === 2 ? 0xea9855 : 0xffdfba
    const count = detail ? 15 : 8
    for (let j = 0; j < count; j++) {
      const t = j / count,
        a = j * 2.39 + rand(-0.27, 0.27),
        r = rand(0.36, 0.595) * (1 - 0.81 * t * t)
      const start = trunk[1 + Math.floor(t * 4)]
      const end = plus(start, r * cos(a), rand(0.15, 0.29), r * sin(a))
      const mid = plus(lerp3(start, end, 0.58), 0, 0.045, 0.024)
      branch(b, start, mid, 0.029 * (1 - t * 0.42), 0.014, detail ? 3 : 1, detail ? 8 : 5)
      branch(b, mid, end, 0.014, 0.004, detail ? 3 : 1, 6)
      const per = detail ? 8 : 3
      for (let k = 0; k < per; k++) {
        const from = k === 0 ? mid : lerp3(mid, end, rand(0, 1))
        const an = a + rand(-1.73, 1.73)
        const len = rand(0.09, 0.254)
        const to = plus(from, k === 0 ? 0 : cos(an) * len, rand(0.004, 0.096), k === 0 ? 0 : sin(an) * len)
        if (detail) branch(b, from, to, 0.0068, 0.001, 2, 4)
        const col = shade(tint, rand(0.72, 1.19))
        const size = rand(0.217, 0.329) * (detail ? 0.8 : 1.39)
        for (let m = 0; m < (detail ? 4 : 3); m++) {
          const angle = an + 2.38 * m
          const tilt = m === 0 ? 1.17 + sin(j + k * 0.72) * 0.41 : rand(0.17, 2.28)
          const w = size * rand(0.79, 1.1)
          let q = plus(
            to,
            -0.24 * w * sin(angle) * sin(tilt),
            -0.18 * w * cos(tilt),
            -0.24 * w * cos(angle) * sin(tilt),
          )
          spray(b, q, w, w, angle, tilt, autumn === 1 ? 37 : K.maple, col)
          if (detail && m === 0 && k < 5 && !b.lite) {
            for (let l = 0; l < 5; l++) {
              let p = plus(to, 0.047 * cos(k + l * 2.399), 0.03 - 0.012 * l, 0.052 * sin(k + l * 2.399))
              spray(b, p, 0.032, 0.033, an + l * 1.9, 0.6 + 0.46 * l, K.leaf, col)
            }
          }
        }
      }
    }
  })
}

// Litter is geometry, so it receives and casts ground shadows and works at grazing angles.
export function fallen(b, x, y, z, r = 1, rot = 0) {
  b.at(x, y + 0.008, z, rot, 0.09 * r, () => {
    const c = shade(rand() < 0.6 ? 0xda4016 : 0xe09026, rand(0.72, 1.12))
    for (let j = -3; j <= 3; j++) {
      const angle = j * 0.666
      const R = 1.12 - 0.155 * Math.abs(j)
      const leaf = (q, len, h) => [len * sin(q), h, -len * cos(q)]
      b.quad(
        K.wood,
        c,
        [0, 0, 0],
        leaf(angle - 0.304, 0.43 * R, 0.018),
        leaf(angle, R, 0.152),
        leaf(angle + 0.287, 0.503 * R, 0.049),
      )
    }
    b.rod(K.wood, 0xae6528, [0, 0, 0], [0.139, 0.045, 0.69], 0.024, 0.008, 3)
  })
}
export function grass(b, x, y, z, size = 0.43, count = 10) {
  // Tufts grow from a dark base with a few curling individual grass blades.
  const rng = brush
  scrub(b, x, y, z, size * 1.63, K.fern, shade(0x97a67b, rng(0.66, 1.16)), b.lite ? 2 : 3)
  if (b.lite) return
  for (let j = 0; j < count * 0.76; j++) {
    const a = rng(0, TAU),
      r = rng(0.0, 0.33) * size,
      h = size * rng(0.61, 1.17)
    const ink = shade(0x89964f, rng(0.64, 1.16))
    b.grid(K.solid, ink, 1, 4, (u, v) => {
      const spread = r + h * v * v * 0.79
      const across = (u - 0.5) * size * 0.039 * (1 - v * 0.997)
      return [
        x + cos(a) * spread - sin(a) * across,
        y - 0.031 + h * (v - 0.55 * v * v * v),
        z + sin(a) * spread + cos(a) * across,
        u,
        v,
        shade(ink, 0.26 + 0.79 * v),
      ]
    })
  }
}

// Clumps rooted in rock fissures. The lower planes lean outward instead of sharing one silhouette.
const brush = random(83781)
export function scrub(b, x, y, z, width, kind = K.shrub, colour = 0xb2b584, layers = 3) {
  const base = brush(0, TAU)
  const H = width * brush(0.48, 0.73)
  const h = kind === K.pine ? 0.39 : 0.71
  const pos = [x, y - H * 0.13, z]
  for (let j = 0; j < layers; j++) {
    let a = base + j * 2.177
    let w = width * brush(0.62, 1.24)
    let tilt =
      j === 0 ? brush(0.12, 0.32) : j === 1 ? brush(-0.82, -0.47) : j === 2 ? brush(0.56, 0.89) : brush(0.0, 1.14)
    const tint = shade(colour, brush(0.79, 1.15))
    spray(
      b,
      plus(pos, cos(a) * w * 0.137, brush(-0.06, 0.054) * width, sin(a) * w * 0.145),
      w,
      j === 0 ? w * h : H * brush(0.69, 1.1),
      a,
      tilt,
      kind,
      tint,
    )
  }
}

// Patches of low wind-pruned pine, autumn scrub and smaller companions sit on different ledges.
export function cliffPlants(b, surface, w, count, far = false) {
  const a = brush()
  const scale = Math.max(0.24, Math.min(1, w / 16))
  const patches = Math.round(count * (b.lite ? 0.67 : 1))
  for (let j = 0; j < patches; j++) {
    let t = (j * 0.618034 + a) % 1
    let f = brush(0.32, 1)
    if (j % 3 === 1) f = brush(0.86, 0.993)
    let tone = [0x6e987f, 0x5a8665, 0x9ca666, 0x7c9846, 0xdfbf69, 0x688b62][Math.floor(brush(0, 6))]
    let amount = Math.floor(brush(2, 6))
    let kind = brush() < 0.63 ? K.pine : K.shrub
    let r = brush(1.76, 5.17) * Math.sqrt(scale) * (far ? 1.56 : 1)
    for (let n = 0; n < amount; n++) {
      let [px, py, pz] = surface(
        t + (brush(-0.46, 0.46) * r) / (w * 4.3),
        Math.max(0.2, Math.min(0.999, f + brush(-0.027, 0.026))),
      )
      let d = brush(0.52, 1.26) * r
      if (!far && n === 0 && j % 4 === 1 && py > -36) {
        tendrils(b, px, py + 0.23, pz, d * 1.07, d * 1.34, PI * 0.5 - t * TAU)
      }
      scrub(b, px, py - d * 0.14, pz, d, n === 2 ? K.shrub : kind, shade(tone, brush(0.75, 1.26)), far ? 2 : 3)
    }
  }
}

// A curved curtain of ivy, tangential to the weathered cliff beneath a ledge.
export function tendrils(b, x, y, z, width, drop, angle, tone = 0x9cb17b) {
  b.at(x, y, z, angle, 1, () => {
    b.grid(K.vine, tone, 4, 4, (u, v) => {
      const q = 2 * u - 1
      return [
        q * width * 0.5,
        drop * (v - 0.866),
        width * (0.02 - 0.106 * q * q + 0.13 * sin(v * 2.57) + 0.031 * sin(PI * q * 2.81)),
        u,
        v,
        shade(tone, 0.77 + 0.28 * v),
      ]
    })
  })
}
