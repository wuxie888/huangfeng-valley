import { dem } from './huangshan.js'
import { clamp, mix, smooth, random, sin, cos, abs, PI, TAU, K, shade } from './mesh.js'
const { floor, min, max, hypot } = Math
const rand = random(31900)
const field = Float32Array.from({ length: 65536 }, () => rand(-1, 1))
export function noise(x, z) {
  const i = floor(x),
    j = floor(z),
    t = smooth(x - i),
    u = smooth(z - j)
  const idx = (i + j * 256) & 65535
  return mix(
    mix(field[idx], field[(idx + 1) & 65535], t),
    mix(field[(idx + 256) & 65535], field[(idx + 257) & 65535], t),
    u,
  )
}
function elevation(x, z) {
  x = abs(((x + 5055) % 1024) - 512)
  z = abs(((z + 5580) % 1024) - 512)
  const a = floor(x),
    b = floor(z),
    u = x - a,
    v = z - b
  const i = a + b * 513
  return mix(
    mix(dem.charCodeAt(i), dem.charCodeAt(i + 1), u),
    mix(dem.charCodeAt(i + 513), dem.charCodeAt(i + 514), u),
    v,
  )
}
// The main ridges radiate from the granitic relief of Huangshan. In the central
// basin, continuously blend that relief with river meanders and occupied ledges.
export const waterLevel = -51.8
export const riverZ = (x) => -70 - 17 * cos((x - 67) * 0.029) + 8 * sin(x * 0.054) + 0.08 * x
export const market = [285, -39.2, -73]
export const sanctuary = [-98, -12.46, -35]
export const estates = [
  // x,z, half-width,half-depth, top, shoulder, layout, orientation
  [-208, -185, 43, 28, 17, 53, 0, 0.42],
  [-267, -130, 20, 14, 2, 36, 1, 0.23],
  [-147, -271, 47, 24, 34, 56, 0, 0.18],
  [-45, -257, 23, 18, 16, 43, 2, 0],
  [35, -332, 51, 32, 68, 75, 0, -0.08],
  [126, -278, 31, 23, 44, 61, 2, -0.3],
  [195, -231, 46, 26, 30, 55, 0, -0.44],
  [267, -164, 22, 16, 10, 32, 1, -0.3],
  [223, -309, 39, 26, 78, 58, 2, 0.24],
  [-319, -72, 36, 30, 52, 53, 2, 0.4],
  [335, 81, 37, 22, 24, 44, 1, -1.75],
  [117, 145, 36, 26, 52, 56, 0, 2.6],
  [-206, 48, 40, 32, 8, 41, 1, 1.8],
  [-324, -257, 47, 34, 101, 55, 2, 0.34],
  [81, -454, 50, 28, 116, 56, 2, 0.4],
  [-107, -408, 36, 21, 92, 68, 0, 0.23],
  [348, -285, 55, 39, 72, 52, 0, -0.51],
  [-448, 13, 37, 27, 91, 54, 2, 1.28],
  [388, -77, 37, 24, 13, 39, 1, -1.56],
  [253, 181, 37, 31, 74, 51, 2, 2.32],
]
export const precincts = [
  [68, -165, 48, 31, 15.3, 58],
  [50, -122, 25, 13, 8.9, 38],
  [126, -208, 14, 14, 34.7, 44],
  [14, -207, 20, 16, 23.6, 57],
  [-37, -124, 17, 15, 1, 43],
  [-120, -157, 22, 18, 7.3, 45],
  [-8, -61, 12, 12, -10, 20],
  [166, -26, 25, 26, 0.32, 59],
  [199, -101, 13, 19, 16, 38],
  [-146, 68, 19, 19, 26, 53],
  [-98, -35, 35, 33, -12.68, 25],
  [350, -175, 29, 38, 11.08, 31],
  [285, -73, 23, 66, -39.44, 27],
  [0, 90, 20, 100, -8.6, 43],
  [0, 7, 11, 14, -2.93, 18],
  ...estates,
]
export const clearings = precincts.map(([x, z, a, b, y, r, style, angle = 0]) => ({
  x,
  z,
  a,
  b,
  y,
  r,
  c: cos(angle),
  s: sin(angle),
}))
export function vacant(x, z, space) {
  for (const t of clearings) {
    const px = x - t.x,
      pz = z - t.z
    if (abs(px * t.c - t.s * pz) < t.a + space && abs(pz * t.c + t.s * px) < t.b + space) return false
  }
  return true
}
export function altitude(x, z) {
  const rad = hypot(x, z + 80)
  const long = noise((x - 35) / 104, z / 104),
    med = noise(x / 37, z / 37)
  const grit = noise(z / 13, x / 13),
    fissure = noise(x / 5, z / 5)
  const large = elevation(x * 0.48 + 83, (z + 80) * 0.44 + 328)
  const rock = elevation(x * 0.777 - 137, z * 0.729 + 184)

  const range = smooth((rad - 162) / 508)
  let h = -32 + long * 23 + med * 11 + grit * 5 + fissure * 1.65
  h += range * (large * 0.93 + rock * 0.49 - 28 + long * 39 + med * 18 + grit * 6)
  h += smooth((rad - 469) / 514) * (rock * 0.55 + large * 0.27 + 18)
  h += 96 * smooth((rad - 345) / 494) * abs(noise(x / 125 + 17, z / 135))
  const d = abs(z - riverZ(x)) - (12 + 11 * cos(x * 0.047) + grit * 3)
  let arm = min(
    d,
    abs(x - 41 - 14 * sin(z * 0.052)) + 0.027 * (z + 43) ** 2 - 17,
    hypot((x - 80) * 0.82, z + 84) - 31,
    hypot((x + 112) * 0.93, z + 118) - 19,
    hypot((x - 216) * 0.76, z + 51) - 31,
    hypot((x + 97) * 0.93, z + 88) - 24,
  )
  const riv = smooth((320 - abs(x)) / 64)
  h = mix(
    h,
    waterLevel - 7 + grit * 2 + fissure * 1.4 + clamp(arm + 6, -4, 24) * 0.65,
    (1 - smooth((arm - 3) / 32)) * riv,
  )
  // Fractured walls separate the valley from the approach.
  const inset = (abs(x) - 67) / 39
  h += smooth((z - 1) / 51) * smooth((232 - z) / 75) * Math.exp(-inset * inset) * (68 + 18 * long + 13 * grit)
  let sum = 0,
    weighted = 0,
    envelope = 0
  for (const t of clearings) {
    const u = x - t.x,
      v = z - t.z
    if (abs(u) > t.r + t.a + t.b + 10 || abs(v) > t.r + t.a + t.b + 10) continue
    const dx = abs(u * t.c - t.s * v) - t.a,
      dz = abs(v * t.c + t.s * u) - t.b
    const f = hypot(max(0, dx), max(0, dz))
    if (f < 0.001) return t.y
    if (f > t.r + 14) continue
    const j = smooth(f / 14) * (grit * 6.2 + med * 5.1 + 2.7 * fissure)
    const s = smooth((f + j * 0.48) / t.r)
    const weight = (1 - s) / (s * 0.995 + 0.005)
    if (weight > 0) {
      envelope = max(envelope, 1 - s)
      const tVal = t.y + (j * 1.08 + fissure * 3.6 - 4) * smooth(f / 9)
      sum += weight
      weighted += tVal * weight
    }
  }
  if (sum > 0) h = mix(h, weighted / sum, envelope)
  for (const [X, Z, U, angle] of [
    [75.5, -116.8, 9.6, -0.09],
    [-116, -146, 5, 0.35],
    [196, -88, 7.1, -0.36],
  ]) {
    const zLocal = (z - Z) * cos(angle) + (x - X) * sin(angle)
    if (zLocal < 4 || zLocal > 52) continue
    const dx = abs((x - X) * cos(angle) - (z - Z) * sin(angle))
    const weight = (1 - smooth((dx - U * 0.64) / 9)) * smooth((zLocal - 3) / 11) * (1 - smooth((zLocal - 33) / 19))
    h = mix(h, min(h, -27 - 32 * smooth((zLocal - 13) / 13)), weight)
  }
  if (z > 132 && abs(x) < 30)
    h = mix(
      h,
      -7 + grit * 0.28,
      smooth((z - 151) / 25) * (1 - smooth((z - 193) / 35)) * (1 - smooth((abs(x) - 13) / 17)),
    )
  return h
}
// Nested rectilinear rings use identical border samples on all four edges.
function axis(lite) {
  const half = [0]
  for (let k = 0; k < 350;) {
    k += k < 100 ? (lite ? 3 : 2) : k < 180 ? (lite ? 4 : 2.5) : k < 250 ? (lite ? 5 : 3) : lite ? 6 : 4
    half.push(k)
  }
  for (let k = half.at(-1); k < 1420;) {
    k += k < 606 ? (lite ? 8 : 5) : k < 931 ? (lite ? 13 : 8) : lite ? 19 : 14
    half.push(k)
  }
  return [
    ...half
      .slice(1)
      .reverse()
      .map((a) => -a),
    ...half,
  ]
}
let lattice
// Sample the two triangles actually rendered, including on steep slopes.
export function landHeight(x, z) {
  if (!lattice) return altitude(x, z)
  const { axis, heights, n } = lattice
  function find(u) {
    let lo = 0,
      hi = n - 1
    while (hi - lo > 1) {
      const k = (hi + lo) >> 1
      if (axis[k] > u) hi = k
      else lo = k
    }
    return lo
  }
  const i = find(x),
    j = find(z + 80)
  const v = (z + 80 - axis[j]) / (axis[j + 1] - axis[j]),
    u = (x - axis[i]) / (axis[i + 1] - axis[i])
  const k = j * n + i
  return u + v < 1
    ? heights[k] * (1 - u - v) + u * heights[k + 1] + v * heights[k + n]
    : heights[k + n + 1] * (u + v - 1) + (1 - u) * heights[k + n] + (1 - v) * heights[k + 1]
}
export function landscape(b, q) {
  const d = axis(b.lite)
  if (q === 0) lattice = { axis: d, heights: new Float32Array(d.length * d.length), n: d.length }
  const half = (d.length - 1) / 2
  const a = q % 2 ? half : 0,
    c = q > 1 ? half : 0
  b.grid(K.slope, 0xffffff, half, half, (s, t, i, j) => {
    const x = d[a + i],
      z = d[c + j] - 80,
      y = altitude(x, z)
    lattice.heights[(c + j) * d.length + a + i] = y
    const ridge = clamp(
      1 - y * 0.00026 + noise(x / 37, z / 37) * 0.14 + noise(x * 0.11, z * 0.11) * 0.139,
      0.55,
      1.01,
    )
    return [x, y, z, 0, 0, shade(0xe5ddc2, ridge)]
  })
}
