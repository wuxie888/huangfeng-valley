import { K, PI, TAU, sin, cos, abs, mix, plus, pow, shade } from './mesh.js'
import { sanctum } from './sanctum.js'

const red = 0x963a22,
  lacquer = 0x742819,
  deep = 0x411d18,
  beam = 0x56271b
const gold = 0xe3ae52,
  brass = 0xad7330,
  green = 0x235552,
  jade = 0x39706a
const roofTile = 0x354e53,
  ivory = 0xe3cead,
  stone = 0xb1a594
const sides = [-1, 1]

export function lantern(b, x, y, z, s = 1, stoneType = false) {
  b.at(x, y, z, 0, s, () => {
    b.lightPoints.push([...b.world([0, stoneType ? 1.02 : -0.69, 0]), b.tr[5] * (stoneType ? 0.33 : 0.34)])
    if (stoneType) {
      b.box(K.stone, 0xa19782, 0, 0.1, 0, 0.8, 0.2, 0.8)
      b.box(K.stone, 0xc9bca4, 0, 0.23, 0, 0.67, 0.1, 0.67)
      b.lathe(
        K.stone,
        stone,
        0,
        0,
        0,
        [
          [0.24, 0.41],
          [0.33, 0.34],
          [0.39, 0.26],
          [0.6, 0.24],
          [0.65, 0.33],
          [0.69, 0.4],
        ],
        8,
      )
      b.box(K.stone, 0xb2a994, 0, 0.74, 0, 0.81, 0.11, 0.81)
      b.box(K.glow, 0xf2a23f, 0, 1.035, 0, 0.46, 0.5, 0.46)
      for (let i = 0; i < 4; i++)
        b.at(0, 0, 0, (i * PI) / 2, 1, () => {
          b.box(K.stone, 0xb6a486, 0.26, 1.035, 0.26, 0.1, 0.52, 0.1)
          for (let f of sides) {
            b.box(K.gold, beam, 0.143 * f, 1.04, 0.235, 0.012, 0.46, 0.019)
            b.rod(K.gold, beam, [0.02 * f, 0.84, 0.238], [0.173 * f, 1.037, 0.238], 0.011, 0.011, 5)
            b.rod(K.gold, beam, [0.02 * f, 1.24, 0.238], [0.173 * f, 1.037, 0.238], 0.011, 0.011, 5)
          }
          b.lathe(
            K.gold,
            beam,
            0,
            1.035,
            0.24,
            [
              [-0.048, 0.01],
              [0, 0.032],
              [0.048, 0.01],
            ],
            6,
          )
          for (let j = 0; j < 8; j++) {
            const a = (j * PI) / 4
            const p = (v, t) => [sin(a) * v + cos(a) * t, 1.035 + cos(a) * v - sin(a) * t, 0.239]
            const pts = [p(0.02, 0), p(0.081, -0.032), p(0.13, 0), p(0.081, 0.032), p(0.02, 0)]
            for (let k = 1; k < 5; k++) b.rod(K.wood, beam, pts[k - 1], pts[k], 0.0062, 0.0062, 3)
          }
        })
      b.box(K.stone, stone, 0, 1.29, 0, 0.74, 0.09, 0.74)
      roof(b, 1.35, 1.06, 1.06, 0.24, 0.071, 0, true, 1)
      b.lathe(
        K.stone,
        stone,
        0,
        1.59,
        0,
        [
          [0, 0.1],
          [0.05, 0.07],
          [0.1, 0.1],
          [0.15, 0.09],
          [0.25, 0],
        ],
        10,
      )
    } else {
      b.rod(K.gold, brass, [0, 0.02, 0], [0, -0.32, 0], 0.014)
      b.pole(K.gold, brass, 0, -0.39, 0, 0.09, 0.18)
      b.lathe(
        K.glow,
        0xe35723,
        0,
        -0.67,
        0,
        [
          [-0.28, 0.156],
          [-0.21, 0.253],
          [-0.06, 0.31],
          [0.08, 0.31],
          [0.23, 0.24],
          [0.29, 0.15],
        ],
        12,
      )
      b.pole(K.gold, gold, 0, -1.04, 0, 0.11, 0.14, 0.18)
      b.pole(K.wood, red, 0, -1.35, 0, 0.32, 0.044, 0.021, 6)
      for (let y of [-0.89, -0.47]) b.pole(K.gold, gold, 0, y, 0, 0.024, 0.255, 0.255, 12, false)
    }
  })
}

// Four sloping tiled surfaces share a ridge. The side patches collapse to a point.
export function roof(b, y, w, d, h, lift, ridge = 0.55, stoneType = false, detail = 1) {
  const X = w / 2,
    Z = d / 2,
    R = ridge * X
  const trim = stoneType ? stone : gold
  const trimKind = stoneType ? K.stone : K.gold
  const tile = stoneType ? 0x867f6c : roofTile
  const radius = Math.min(0.16, w * 0.0095)
  for (let i = 0; i < 4; i++) {
    const side = i % 2 !== 0
    b.at(0, y, 0, (i * PI) / 2, 1, () => {
      const front = side ? X : Z,
        half = side ? Z : X,
        r = side ? 0 : R,
        span = side ? R : 0
      const fx = (u, t) => u * mix(r, half, t)
      const fy = (u, t) =>
        h * pow(1 - t, 1.66) + lift * (pow(abs(u), 4) * t * t + 0.17 * pow(abs(u), 10) * t) + 0.04 * h * u * u
      const fz = (t) => mix(span, front, t)
      const point = (u, t) => [fx(u, t), fy(u, t), fz(t)]
      const count = detail > 0 ? 16 : 8,
        rows = detail > 0 ? 7 : 4
      b.grid(
        K.tile,
        tile,
        count,
        rows,
        (v, t) => {
          let a = v * 2 - 1
          return [
            ...point(a, t),
            fx(a, t) / (stoneType ? 0.078 : 0.218),
            (t * front) / (stoneType ? 0.12 : 0.295),
            shade(tile, 0.82 + 0.21 * t),
          ]
        },
        true,
      )
      const band = (kind, c, top, bottom, dz = 0) => {
        b.grid(kind, c, count, 1, (q, t) => {
          const u = q * 2 - 1
          return [u * (half + dz), fy(u, 1) + mix(bottom, top, t), front + dz, q * half * 6, t]
        })
      }
      band(K.wood, stoneType ? stone : deep, 0, -radius * 3)
      band(trimKind, trim, -radius * 1.9, -radius * 2.6, 0.006)
      band(K.tile, tile, radius * 0.32, -radius * 1.29, 0.014)
      if (!stoneType && detail > 0) {
        // Eave sockets are visible from under the gate.
        let tiles = Math.round((2 * half) / 0.216)
        for (let j = 0; j < tiles; j++) {
          const a = (2 * (j + 0.5)) / tiles - 1
          const r = Math.min(0.096, (half / tiles) * 0.95)
          let p = [half * a, fy(a, 1) - r * 0.36, front + 0.025]
          b.rod(K.tile, 0x435451, p, plus(p, 0, 0, 0.041), r, r, 7, true)
          if (detail > 1)
            b.rod(K.gold, brass, plus(p, 0, 0, 0.041), plus(p, 0, 0, 0.052), r * 0.63, r * 0.63, 6, true)
        }
        for (let j = -6; j <= 6; j++) {
          const a = j / 7
          b.rod(
            K.wood,
            beam,
            plus(point(a, 1), 0, -radius * 2.26, -0.035),
            plus(point(a, 0.6), 0, -radius * 2.3, 0),
            radius * 0.69,
            radius * 0.55,
            5,
          )
        }
      }
      // Raised hip ribs and a small swallow-tail at each roof corner.
      let path = []
      for (let j = 0; j <= rows; j++) path.push(plus(point(1, j / rows), 0, radius * 0.47, 0))
      let e = path[path.length - 1]
      path.push(plus(e, radius * 1.9, radius * 2.8, radius * 1.9))
      path.push([...plus(e, radius * 2.2, radius * 5, radius * 2.2), radius * 0.07])
      b.path(trimKind, trim, path, radius * 1.04, detail ? 7 : 4)
      if (detail && !stoneType) {
        for (let j = 1; j < 4; j++) {
          const q = point(1, 1 - j * 0.057)
          b.pole(
            K.gold,
            brass,
            q[0],
            q[1] + radius,
            q[2],
            radius * (3.35 - j * 0.4),
            radius * 0.91,
            radius * 0.27,
            6,
          )
        }
        b.pole(K.gold, brass, e[0], e[1] - 0.62, e[2], 0.49, 0.022)
        b.pole(K.gold, gold, e[0], e[1] - 0.76, e[2], 0.22, 0.126, 0.047)
        b.pole(K.gold, 0xa7331b, e[0], e[1] - 1.19, e[2], 0.43, 0.032)
      }
    })
  }
  if (R > 0.01) {
    b.box(trimKind, trim, 0, y + h, 0, R * 2 + 0.15, radius * 3.2, radius * 1.96)
    for (const s of sides) {
      b.path(
        trimKind,
        trim,
        [
          [R * s * 0.8, y + h, 0],
          [s * R, y + h * 1.06, 0],
          [(R + 0.27) * s, y + h * 1.12, 0],
          [(R + 0.41) * s, y + h * 1.26, 0, 0.021],
        ],
        radius * 1.88,
        7,
      )
    }
  }
}

export function dougong(b, x, y, z, s, detail) {
  b.at(x, y, z, 0, s, () => {
    b.box(K.wood, green, 0, 0, 0, 0.86, 0.24, 0.81)
    b.box(K.gold, brass, 0, 0.142, 0, 0.93, 0.065, 0.87)
    b.box(K.wood, red, 0, 0.3, 0, 1.28, 0.26, 1.02)
    b.box(K.wood, jade, 0, 0.55, 0, 1.65, 0.21, 1.38)
    if (detail) {
      for (const d of sides) {
        b.box(K.wood, red, 0.55 * d, 0.8, 0, 0.36, 0.34, 1.79)
        b.box(K.gold, gold, 0.55 * d, 0.83, 0.89, 0.25, 0.21, 0.06)
        b.box(K.wood, jade, 0, 0.95, 0.48 * d, 2.15, 0.22, 0.26)
      }
    }
  })
}
export function board(b, x, y, z, w, symbol = 0) {
  const h = w * 0.3125
  b.box(K.gold, brass, x, y, z, w + 0.17, h + 0.17, 0.18)
  b.quad(
    K.plaque,
    0xffffff,
    [x - w / 2, y - h / 2, z + 0.1],
    [x + w / 2, y - h / 2, z + 0.1],
    [x + w / 2, y + h / 2, z + 0.1],
    [x - w / 2, y + h / 2, z + 0.1],
    1,
    1,
    1,
    symbol,
  )
}
function post(b, x, z, h, r, detail = 1) {
  b.pole(K.wood, red, x, 0.3, z, h - 0.3, r * 1.07, r, detail ? 14 : 7)
  b.pole(K.stone, stone, x, 0, z, 0.29, r * 1.63, r * 1.55, 8)
  b.pole(K.stone, ivory, x, 0.29, z, 0.17, r * 1.52, r * 1.12, 8)
  if (detail) {
    for (let y of [0.49, h - 0.59, h - 0.31]) b.pole(K.gold, brass, x, y, z, 0.077, r * 1.11, r * 1.11, 12, false)
  }
}
export function gate(b, name = 0) {
  b.at(0, 0, 10.6, 0, 1, () => {
    for (const a of sides) {
      for (let x of [-3.31, 3.31, -6.73, 6.73]) {
        const tall = abs(x) < 4
        const h = tall ? 5.95 : 4.39
        post(b, x, a * 1.18, h, tall ? 0.363 : 0.278, 2)
        dougong(b, x, h - 0.27, a * 1.18, tall ? 1.19 : 0.95, 2)
        if (!tall) b.box(K.wood, deep, x / 1.34, h - 0.31, a * 1.18, 3.31, 0.56, 0.36)
      }
      b.box(K.wood, beam, 0, 5.64, a * 1.18, 6.83, 0.74, 0.54)
      for (let y of [5.22, 5.99, 6.36]) {
        b.box(K.gold, brass, 0, y, a * 1.18, 7.04, 0.07, 0.59)
      }
      b.box(K.enamel, green, 0, 6.18, a * 1.18, 7.04, 0.26, 0.53)
      for (let x = -2.78; x <= 2.79; x += 0.7) dougong(b, x, 6.2, a * 1.16, 0.64, 2)
      b.box(K.wood, lacquer, 0, 6.99, a * 1.38, 7.79, 0.41, 0.74)
      b.box(K.wood, green, 0, 7.21, a * 1.64, 7.8, 0.18, 0.69)
      for (let s of sides) {
        b.path(
          K.wood,
          red,
          [
            [3.28 * s, 3.94, a * 1.19],
            [2.79 * s, 4.67, a * 1.19],
            [1.7 * s, 5.35, a * 1.19],
          ],
          0.165,
          7,
        )
        b.path(
          K.gold,
          brass,
          [
            [3.2 * s, 4.21, a * 1.33],
            [2.68 * s, 4.81, a * 1.33],
            [1.7 * s, 5.35, a * 1.33],
          ],
          0.033,
          6,
        )
        lantern(b, s * 2.64, 5.22, a * 1.78, 1.37)
        lantern(b, s * 5.88, 4.17, a * 1.34, 1)
      }
    }
    for (const s of sides) {
      b.at(s * 5.28, 0, 0, 0, 1, () => {
        b.box(K.wood, beam, 0, 4.62, 0, 3.99, 0.7, 3.48)
        roof(b, 4.89, 5.87, 4.89, 1.42, 0.64, 0.5, false, 1)
      })
    }
    b.box(K.wood, deep, 0, 6.79, 0, 7.48, 0.93, 3.58)
    b.box(K.wood, red, 0, 7.31, 0, 8.64, 0.49, 4.27)
    roof(b, 7.61, 11.18, 6.19, 2.48, 1.13, 0.57, false, 2)
    board(b, 0, 5.965, 2.17, 3.87, name)
    b.at(0, 0, 0, PI, 1, () => board(b, 0, 5.965, 2.17, 3.87, name))
  })
}

function storey(b, w, d, h, detail, open = false, entrance = false) {
  const n = Math.max(3, Math.round(w / 6) * 2 + 1)
  const R = Math.min(0.32, 0.039 * w)
  if (!open && !entrance) b.box(K.wood, deep, 0, h * 0.485, 0, w * 0.85, h * 0.97, d * 0.76)
  for (let a = 0; a < 4; a++) {
    const face = a % 2 === 0
    const W = face ? w : d,
      D = face ? d : w,
      N = face ? n : Math.max(2, Math.round(d / 3.4))
    b.at(0, 0, 0, (a * PI) / 2, 1, () => {
      for (let i = 0; i < N; i++) {
        const x = (i / N - 0.5) * W,
          bay = W / N
        const entry = entrance && a === 0
        if (!entry || abs(x) > 3.88) {
          post(b, x, D / 2, h - 0.32, R, detail)
          dougong(b, x, h - 1.32, D / 2, 0.9, detail)
        }
        if (!open && !(entry && abs(x + bay * 0.5) < 3.8)) {
          const z = D * 0.399
          b.box(K.wood, lacquer, x + bay * 0.5, h * 0.44, z, bay, h * 0.88, 0.151)
          b.box(K.screens, 0xffbb61, x + bay * 0.5, h * 0.506, z + 0.089, bay * 0.79, h * 0.54, 0.043)
          b.box(K.wood, red, x + bay * 0.5, h * 0.487, z + 0.13, 0.082, h * 0.59, 0.08)
          if (detail) b.box(K.gold, brass, x + bay * 0.5, h * 0.19, z + 0.09, bay * 0.85, 0.064, 0.09)
        }
        if (detail && i % 2 === 0 && !(entry && abs(x + bay * 0.5) < 3.8))
          lantern(b, x + bay * 0.5, h - 0.67, D * 0.5 + 0.28, 0.91)
      }
      b.box(K.wood, beam, 0, h - 0.8, D * 0.5, W + 0.4, 0.45, 0.4)
      b.box(K.wood, green, 0, h - 0.38, D * 0.5, W + 1.35, 0.35, 0.65)
      b.box(K.gold, brass, 0, h - 0.23, D * 0.5, W + 1.38, 0.072, 0.8)
    })
  }
  b.box(K.wood, deep, 0, h - 0.08, 0, w + 1, 0.5, d + 1)
}
export function hall(b, x, y, z, yaw, s, levels = 1, detail = 0, main = false, office = null) {
  b.at(x, y, z, yaw, s, () => {
    const w = main ? 23.4 : 12.7,
      d = main ? 14.3 : 8.45
    b.box(K.wall, 0xc1b7a7, 0, 0.51, 0, w + 4.94, 1.02, d + 4.79)
    b.box(K.stone, ivory, 0, 1.055, 0, w + 5.24, 0.22, d + 5.05)
    for (let i = 0; i < 7; i++)
      b.box(K.stone, 0xc6b9a7, 0, 0.081 * (i + 1), d / 2 + 4.87 - i * 0.376, w * 0.36, 0.166 * (i + 1), 0.4)
    let h = 1.17
    for (let j = 0; j < levels; j++) {
      const f = pow(0.817, j),
        H = j === 0 ? (main ? 6.27 : 5.3) : 4.46
      b.at(0, h, 0, 0, 1, () => {
        storey(b, w * f, d * f, H, detail, false, !!(main || office) && j === 0)
        if (office && j === 0) {
          office(b)
          board(b, 0, H - 0.98, d * 0.5 + 0.84, 4.182, 8)
        }
        if (main && j === 0) {
          sanctum(b, { lantern, dougong, post })
          board(b, 0, H - 0.93, d * 0.5 + 0.84, 4.98, 1)
        }
        if (!main && detail && j === 0 && b.name === '百药园') board(b, 0, H - 0.82, d * 0.5 + 0.77, 3.18, 2)
        roof(
          b,
          H + 0.17,
          w * f + 6.17,
          d * f + 5.88,
          j === levels - 1 ? 4.28 : 3,
          1.48,
          w > 18 ? 0.64 : 0.55,
          false,
          detail,
        )
      })
      h += H + 1.86
      if (j < levels - 1) b.box(K.wood, deep, 0, h - 0.12, 0, w * f * 0.85, 0.55, d * f * 0.91)
    }
  })
}
export function tower(b, x, y, z, yaw, s, levels = 5, detail = 0) {
  b.at(x, y, z, yaw, s, () => {
    b.box(K.wall, ivory, 0, 0.49, 0, 11.1, 1, 11.1)
    b.box(K.stone, stone, 0, 1.13, 0, 11.39, 0.29, 11.39)
    let h = 1.29
    for (let j = 0; j < levels; j++) {
      const f = pow(0.922, j)
      b.at(0, h, 0, 0, f, () => {
        const height = j === 0 ? 5.77 : 4.91
        storey(b, 7.4, 7.4, height, detail && j === 0, levels === 1)
        roof(b, height, 12.5, 12.5, j === levels - 1 ? 4.22 : 2.59, 1.42, 0, false, j === 0 ? detail : 0)
        if (j === levels - 1) {
          b.lathe(
            K.gold,
            gold,
            0,
            height + 4,
            0,
            [
              [0, 0.71],
              [0.41, 0.52],
              [0.69, 0.63],
              [0.99, 0.32],
              [1.4, 0.27],
              [2.21, 0.43],
              [2.93, 0.17],
              [4.22, 0.012],
            ],
            8,
          )
        }
      })
      h += (j === 0 ? 6.86 : 6.01) * f
    }
  })
}

export function rail(b, start, end, spacing = 2.3, fine = false, rise = 0) {
  const dx = end[0] - start[0],
    dz = end[2] - start[2],
    length = Math.hypot(dx, dz)
  const num = Math.max(1, Math.round(length / spacing)),
    width = length / num
  b.at(start[0], start[1], start[2], Math.atan2(-dz, dx), 1, () => {
    let height = (t) => (end[1] - start[1]) * t + 4 * t * (1 - t) * rise
    for (let i = 0; i <= num; i++) {
      const y = height(i / num),
        x = i * width
      b.box(K.stone, stone, x, y + 0.49, 0, 0.226, 1.12, 0.226)
      b.box(K.stone, ivory, x, y + 0.99, 0, 0.27, 0.111, 0.27)
      if (fine) {
        b.box(K.stone, stone, x, y + 0.119, 0, 0.286, 0.26, 0.286)
        b.lathe(
          K.stone,
          stone,
          x,
          y + 1.044,
          0,
          [
            [0, 0.08],
            [0.05, 0.113],
            [0.13, 0.115],
            [0.195, 0.061],
            [0.25, 0.004],
          ],
          8,
        )
      } else b.pole(K.stone, stone, x, y + 1.045, 0, 0.14, 0.132, 0.044, 6)
      if (i === num) break
      const u = height((i + 1) / num)
      function span(mat, c, h, H, D) {
        let a = [x, y + h, D * 0.5],
          q = [x + width, u + h, D * 0.5]
        let a2 = plus(a, 0, 0, -D),
          q2 = plus(q, 0, 0, -D)
        let top = (p) => plus(p, 0, H, 0)
        b.quad(mat, c, a, q, top(q), top(a), 1, 1, 0.8)
        b.quad(mat, c, q2, a2, top(a2), top(q2), 1, 1, 0.8)
        b.quad(K.stone, c, top(a), top(q), top(q2), top(a2))
        b.quad(K.stone, stone, a2, q2, q, a)
      }
      span(K.stone, ivory, 0.824, 0.112, 0.175)
      if (fine) {
        span(K.relief, 0xb4a692, 0.106, 0.545, 0.112)
        span(K.stone, stone, 0.65, 0.058, 0.158)
        span(K.stone, stone, -0.013, 0.143, 0.2)
      } else span(K.stone, stone, 0.26, 0.24, 0.142)
    }
  })
}

export function bridge(b, a, c, width, rise, fine = false) {
  const span = Math.hypot(c[0] - a[0], c[2] - a[2]),
    delta = c[1] - a[1]
  b.at(...a, Math.atan2(a[2] - c[2], c[0] - a[0]), 1, () => {
    const h = (t) => delta * t + 4 * t * (1 - t) * rise
    // Abutments carry the arch down to the bedrock.
    for (let side of [0, 1]) {
      const x = span * side,
        y = delta * side
      b.box(K.wall, 0xb7ac98, x, y - 14.02, 0, 3.16, 27.98, width + 0.16)
      b.box(K.stone, 0xc8bdaa, x, y - 0.365, 0, 3.4, 0.27, width + 0.43)
      b.box(K.stone, 0xc8bdaa, x, y - 6.7, 0, 3.46, 0.37, width + 0.41)
      b.box(K.wall, 0xae9c84, x, y - 18.82, 0, 3.9, 23.9, width + 0.63)
    }
    const arch = (t) =>
      h(t) - 1.66 - Math.min(0.29 * span, 17) * (1 - Math.sqrt(Math.max(0, 1 - (2 * t - 1) ** 2)))
    b.grid(K.floor, ivory, 52, 1, (t, f) => [span * t, h(t), width * (0.5 - f)])
    b.grid(K.wall, stone, 52, 1, (t, f) => [span * t, arch(t), width * (f - 0.5)])
    for (const s of sides) {
      let z = s * width * 0.5
      b.grid(K.wall, 0xbead95, 52, 1, (t, f) => [span * t, mix(arch(t), h(t), f), z], s === -1)
      b.grid(K.stone, ivory, 52, 1, (t, f) => [span * t, arch(t) + f * 0.51, z + s * 0.057], s === -1)
      b.grid(K.stone, ivory, 52, 1, (t, f) => [span * t, h(t) - f * 0.3, z + s * 0.062], s === 1)
      rail(b, [0, 0, z * 0.958], [span, delta, z * 0.958], 2.68, fine, rise)
      for (let t of [0.12, 0.88]) {
        lantern(b, span * t, h(t), z * 0.79, 1.58, true)
      }
    }
  })
}

export function approach(b) {
  // The gate sits above a flight of shallow steps. Keep its tread heights in sync with walkY.
  b.box(K.wall, 0xa99a83, 0, -2.04, 3.9, 17, 4.01, 15.8)
  b.box(K.floor, 0xcfc5b6, 0, -0.136, 4.67, 16.84, 0.272, 16.98)
  b.box(K.wall, 0xb2a594, 0, -3.35, 24.7, 9.22, 1.76, 8.2)
  b.box(K.floor, 0xc9c0b4, 0, -2.49, 24.7, 9.34, 0.18, 8.26)
  for (let i = 0; i < 18; i++) {
    const y = (-2.4 * (i + 1)) / 18,
      z = 13.16 + 0.446 * (i + 0.5)
    b.box(K.stone, shade(0xbeb2a3, 1 + 0.065 * sin(i * 124)), 0, y - 0.17, z, 7.4, 0.34, 0.45)
    b.box(K.stone, ivory, 0, y - 0.047, z + 0.21, 7.44, 0.089, 0.065)
  }
  for (let s of sides) {
    const x = 3.51 * s
    rail(b, [x, 0, 13.16], [x, -2.4, 21.23], 2.1, true)
    rail(b, [x, -2.4, 21.23], [x, -2.4, 26.4], 2.34, true)
    rail(b, [s * 4.63, 0, -3.34], [s * 4.63, 0, 9.32], 2.44, true)
    rail(b, [s * 1.92, 0, -3.41], [s * 4.65, 0, -3.41], 2.83, true)
    rail(b, [s * 1.92, 0, -3.41], [s * 1.92, -4.8, -19.19], 2.2, true)
    lantern(b, s * 2.84, -2.4, 21.28, 1.04, true)
    lantern(b, s * 2.97, -1.2, 17.16, 1.04, true)
    lantern(b, s * 2.61, 0, -3.27, 0.995, true)
    lantern(b, s * 3.81, 0, 5, 1.28, true)
  }
  for (let i = 0; i < 36; i++) {
    const y = (-4.8 * (i + 1)) / 36,
      z = -3.84 - 0.427 * (i + 0.5)
    b.box(K.stone, 0xbaafa2, 0, y - 0.32, z, 4.31, 0.64, 0.433)
  }
  bridge(b, [0, -4.8, -19.12], [-6, -7.6, -51], 4.26, 2.31, true)
}
