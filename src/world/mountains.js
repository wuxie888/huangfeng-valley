import { K, random, PI, TAU, sin, cos, abs, pow, min, clamp, mix, smooth, shade } from './mesh.js'
import { pine, maple, cliffPlants } from './grove.js'
const rand = random(731),
  strataRand = random(1881)
const field = Float32Array.from({ length: 65536 }, () => rand(-1, 1))
function sample(x, y) {
  let a = Math.floor(x),
    b = Math.floor(y),
    u = smooth(x - a),
    v = smooth(y - b)
  const h = ((b & 255) << 8) + (a & 255)
  return mix(
    mix(field[h], field[(h + 1) & 65535], u),
    mix(field[(h + 256) & 65535], field[(h + 257) & 65535], u),
    v,
  )
}

// Each spine has a joint direction, a fractured shoulder and asymmetric spurs.
function facets(x, y) {
  const a = sample(x, y),
    b = sample(x + 19.82, y - 42.3)
  return Math.abs(a * 0.93 - b * 0.66) - 0.376
}
export function crag(b, x, y, z, w, d, height, flat = 0.37, res = 28, material = K.cliff, tilt = 0) {
  const seed = rand(20, 210)
  const darkness = rand(0.81, 1.1)
  const tone = shade(0xf5f5ee, darkness)
  const detail = clamp(w / 7, 0.14, 1)
  const domed = flat < 0.36
  const distant = b.name.startsWith('远峰')
  const shape = strataRand(0.78, 1.63)
  const leanX = strataRand(-0.38, 0.38),
    leanZ = strataRand(-0.29, 0.29)
  const fluted = strataRand(0.49, 1)
  const narrow = domed ? strataRand(0.63, 1.18) : 1
  const drift = strataRand(0.04, 0.41)
  function surface(t, f) {
    const a = t * TAU,
      c = cos(a),
      s = sin(a)
    const cap = smooth((f - (domed ? 0.79 : 0.91)) / (domed ? 0.21 : 0.09))
    const v = c * 1.51 + seed + s * 0.31
    const u = s * 1.51 + seed - c * 0.27
    let k = 1 - f
    const step = sample(seed * 2, 9.8 * f)
    const noise = sample(u + 0.57 * f, v + 0.22 * f)
    const vertical = sample(u * 2.75 + k * 1.51, v * 2.75 + f * 1.3)
    const fracture = sample(u * 5.6 + k * 3.48, v * 5.6 + f * 2.6)
    const strata = sample(v * 4.41 + 2.1 * k, u * 3.77 + f * 21.1)
    let outcrop = (0.193 * noise + 0.148 * vertical + 0.083 * fracture + 0.057 * strata + 0.043 * step) * detail
    let contour = mix(1.34, 0.82, Math.sqrt(f))
    if (f > 0.6) contour = mix(contour, 0.76, smooth((f - 0.6) / 0.4))
    const split = facets(u * 4.43 + f * 1.7, v * 4.43 + k * 4.03)
    const shoulder = facets(u * 1.36 - f * 0.44, v * 1.36 + f * 0.61)
    const layer = facets(u * 1.63 + f * 11.3, v * 2.88 + k * 11.91)
    const chipped = (0.095 * split + 0.037 * layer + 0.11 * shoulder) * fluted * detail
    const w1 = contour + outcrop * 1.38 + chipped
    const narrowing = 1 - 0.62 * pow(smooth((f - 0.18) / 0.865), shape)
    const taper = narrowing * w1 * (0.92 + 0.25 * noise) + 0.19 * chipped
    const widthAtTop = flat * mix(0.62, 1, clamp(w / 6))
    const radius = domed ? mix(Math.max(0.13, taper), widthAtTop, pow(cap, 2.7)) : mix(w1, flat, cap)
    let dh = (strata * 0.011 + step * 0.014 + noise * 0.067 + fracture * 0.019) * smooth(f * 5) * (1 - cap)
    const f2 = domed ? 1 - pow(1 - f, 1.12) : f
    const relief = domed ? 0.04 * layer + 0.076 * noise + 0.052 * shoulder : 0.026 * layer
    const Y = y + height * (Math.min(1, f2 + dh * 0.83 + relief * detail * (1 - cap) * smooth(f * 3.7)) - 1)
    const wav = sin(k * 6.32 + drift * 3) * smooth(k * 7.16)
    const xx =
      x +
      w * radius * c * narrow +
      tilt * k * w +
      (domed ? leanX * k + 0.11 * wav : 0.071 * sin(k * 9.13) * (1 - cap)) * w
    const zz = z + d * radius * s + (domed ? (leanZ * k - 0.061 * wav) * d : 0)
    const col = shade(
      tone,
      clamp(0.74 + outcrop * 1.54 + strata * 0.14 + 0.22 * split + chipped * 0.85 + 0.18 * f, 0.38, 1.26),
    )
    return [xx, Y, zz, t, f, col]
  }
  if (b.lite) res = Math.max(10, Math.round(res * (b.name.startsWith('远峰') ? 0.49 : 0.77)))
  const rows = Math.max(9, Math.round(res * 0.73))
  b.grid(material, tone, res, rows, surface)
  b.grid(
    material,
    tone,
    res,
    1,
    (t, f) => {
      const p = surface(t, 1)
      return [mix(p[0], x, f), y, mix(p[2], z, f)]
    },
    true,
  )
  if (b.name === '飞瀑' || b.name === '泉眼') return surface
  if (distant) cliffPlants(b, surface, w, w > 39 ? 41 : 14, true)
  else if (w > 4.4) cliffPlants(b, surface, w, Math.round(clamp(w * 2.27, 8, 81)))
  return surface
}
export function rock(b, x, y, z, w, d, h, moss = false, res = 11) {
  const seed = rand(0, 250)
  const col = shade(0xc9c6bb, rand(0.71, 1.34))
  const k = moss ? K.moss : K.rock
  b.grid(k, col, res, Math.ceil(res * 0.64), (t, f) => {
    const a = TAU * t,
      l = PI * (f - 0.5)
    const v = cos(l) * cos(a),
      u = cos(l) * sin(a),
      e = sin(l)
    const r =
      1 +
      0.22 * sample(seed + v * 1.74 + e, u * 2.4 + seed + e * 2.32) +
      0.1 * sample(v * 3.8 + e * 2, u * 5.1 + e * 3.6)
    return [x + v * w * r, y + h * e * r, z + u * d * r, t, f, shade(col, 0.54 + 0.6 * f)]
  })
}
export function massif(b, x, y, z, w, d, h, flat = 0.54, rim = 11, high = true) {
  const S = crag(b, x, y, z, w, d, h, flat, high ? 64 : 36)
  for (let i = 0; i < rim; i++) {
    let t = (i + rand(0.03, 0.93)) / rim,
      a = t * TAU
    let rad = rand(0.637, 0.881),
      xx = x + cos(a) * w * rad,
      zz = z + sin(a) * d * rad
    let y2 = y - rand(0.086, 0.34) * h
    let radius = w * rand(0.191, 0.372)
    let dep = d * rand(0.197, 0.368)
    let slope = crag(b, xx, y2, zz, radius, dep, h - y + y2, 0.225, high ? 30 : 21, K.cliff, rand(-0.26, 0.26))
    if (high || rand() < 0.5) {
      rock(b, xx, y2 - 1.15, zz, radius * 0.26, dep * 0.28, 1.87, true)
      const pSize = clamp(radius * 0.9, 3, 12)
      pine(b, xx, y2 + 0.45, zz, pSize, a + PI * 0.5, high ? 1 : 0)
      for (let j = 0; j < (high ? 3 : 1); j++) {
        let [px, py, pz] = slope(t, rand(0.36, 0.87))
        pine(b, px, py - 1.4, pz, pSize * rand(0.46, 1.03), -a, 0)
      }
    }
  }
  for (let j = 0; j < (high ? 52 : 15); j++) {
    let t = rand(),
      f = rand(0.43, 0.98)
    let [px, py, pz] = S(t, f)
    const r = rand(1.28, 3.16)
    if (high) {
      let height = r * rand(2.4, 4.28)
      rock(
        b,
        px * 0.96 + 0.04 * x,
        min(py - 2.45, y - height * 1.23),
        pz * 0.96 + 0.04 * z,
        r * 1.4,
        r * 1.4,
        height,
        rand() < 0.48,
        10,
      )
    }
    if (rand() < 0.72) pine(b, px, py - 0.68, pz, r * rand(1.68, 3.29), -t * TAU, 0)
  }
}

export function mountains(b, sector) {
  // Layered ridges around the playable bowl, with a saddle in the direction of the sun.
  const count = 8
  for (let j = 0; j < count; j++) {
    const t = (sector + (j + rand(0.05, 0.95)) / count) / 6
    const a = TAU * t
    const r = rand(333, 569)
    const w = rand(31, 94)
    const x = sin(a) * r,
      z = -80 - cos(a) * r
    let y = rand(57, 186) * (a > 5.2 || a < 0.71 ? 0.74 : 1)
    if (j % 3 === 0) y *= 1.23
    let slope = crag(b, x, y, z, w, w * rand(0.72, 1.32), y + 105, 0.057, 45, K.cliff, rand(-0.47, 0.35))
    for (let n = 0; n < 5; n++) {
      const b1 = rand(0, TAU),
        x1 = x + w * cos(b1) * 0.8,
        z1 = z + w * sin(b1) * 0.8,
        y1 = y * rand(0.47, 0.93)
      const rad = w * rand(0.36, 0.71)
      crag(b, x1, y1, z1, rad, rad, y1 + 109, 0.081, 26, K.cliff, rand(-0.33, 0.33))
      if (n < 3) pine(b, x1, y1 - 0.45, z1, rand(4.54, 9), b1, 0)
    }
    for (let i = 0; i < 19; i++) {
      const [xx, yy, zz] = slope(rand(), rand(0.59, 1))
      pine(b, xx, yy - 1.3, zz, rand(4, 10), rand(0, TAU), 0)
    }
  }
}

export function gardenFloor(b, x, y, z, w, d, kind = K.meadow) {
  b.at(x, y, z, 0, 1, () => {
    b.grid(kind, 0xe7e4cb, 44, 44, (s, t) => {
      const a = s * TAU,
        px = w * t * cos(a),
        pz = d * t * sin(a)
      const h =
        (sample(px * 0.21, pz * 0.21) * 0.46 + sample(px * 0.05, pz * 0.05) * 1.45) * smooth((abs(px) - 2) / 6)
      return [px, h * smooth((t - 0.29) * 2) - smooth((t - 0.86) * 7) * 5, pz]
    })
  })
}
