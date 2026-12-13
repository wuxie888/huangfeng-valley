import * as T from 'three'

export const PI = Math.PI,
  TAU = PI * 2,
  { sin, cos, abs, pow, sqrt, min, max, hypot, atan2 } = Math
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x))
export const mix = (a, b, t) => a + (b - a) * t
export const smooth = (x) => {
  x = clamp(x)
  return x * x * (3 - 2 * x)
}
export function random(seed = 83) {
  let s = seed >>> 0
  return (a = 0, b = 1) => {
    s = (Math.imul(1664525, s) + 1013904223) >>> 0
    return a + (b - a) * (s / 4294967296)
  }
}
export function shade(c, f) {
  return (
    min(255, ((c >> 16) * f) | 0) * 65536 +
    min(255, (((c >> 8) & 255) * f) | 0) * 256 +
    min(255, ((c & 255) * f) | 0)
  )
}
export const vec = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z)
export const plus = (p, x, y, z) => [p[0] + x, p[1] + y, p[2] + z]
export const lerp3 = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)]
export const dist = (a, b) => hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2])
export const K = {
  solid: 0,
  stone: 1,
  floor: 2,
  wall: 3,
  wood: 4,
  gold: 5,
  tile: 6,
  glow: 7,
  relief: 8,
  bark: 9,
  glass: 10,
  plaque: 11,
  enamel: 12,
  screens: 13,
  gravel: 14,
  ground: 15,
  lotus: 16,
  damask: 17,
  banner: 18,
  door: 19,
  cliff: 20,
  meadow: 21,
  woods: 22,
  rock: 23,
  moss: 24,
  pot: 25,
  vase: 26,
  basket: 27,
  boulder: 28,
  straw: 29,
  bamboo: 22,
  slope: 40,
  leafBed: 41,
  slate: 48,
  pine: 30,
  maple: 31,
  fern: 32,
  leaf: 33,
  shrub: 34,
  litter: 35,
  vine: 36,
}
// Meshes are batched by sector, with shared geometry for rendering, shadows and collision.
export class Batch {
  constructor(name = '') {
    this.name = name
    this.groups = new Map()
    this.lightPoints = []
    this.burners = []
    this.tr = [0, 0, 0, 1, 0, 1]
  }
  at(x, y, z, angle, scale, fn) {
    const prev = this.tr,
      [px, py, pz] = this.world([x, y, z])
    this.tr = [
      px,
      py,
      pz,
      prev[3] * cos(angle) - prev[4] * sin(angle),
      prev[4] * cos(angle) + prev[3] * sin(angle),
      scale * prev[5],
    ]
    fn()
    this.tr = prev
  }
  world([x, y, z]) {
    const [px, py, pz, c, s, h] = this.tr
    return [px + (c * x + s * z) * h, py + y * h, pz + (c * z - s * x) * h]
  }
  ornament(fn) {
    const prev = this.decorative
    this.decorative = true
    fn()
    this.decorative = prev
  }
  group(k) {
    let type = k >= 40 ? 'slope' : k >= 30 ? 'leaf' : k >= 20 ? 'rock' : 'hall'
    if (this.decorative) type += 'Detail'
    let g = this.groups.get(type)
    if (!g) {
      g = { p: [], uv: [], k: [], idx: [], c: [] }
      this.groups.set(type, g)
    }
    return g
  }
  v(g, p, k, col, u = 0, v = 0) {
    const [x, y, z] = this.world(p)
    g.p.push(x, y, z)
    g.uv.push(u, v)
    g.c.push(col >> 16, (col >> 8) & 255, col & 255)
    g.k.push(k)
  }
  // points listed counterclockwise looking at the surface
  quad(mat, col, a, b, c, d, u = 1, v = 1, ao = 1, row = 0) {
    let g = this.group(mat),
      h = g.k.length
    const bot = ao === 1 ? col : shade(col, ao)
    this.v(g, a, mat, bot, 0, row)
    this.v(g, b, mat, bot, u, row)
    this.v(g, c, mat, col, u, row + v)
    this.v(g, d, mat, col, 0, row + v)
    g.idx.push(h, h + 1, h + 2, h, h + 2, h + 3)
  }
  grid(mat, col, nx, ny, fn, flip = false) {
    const g = this.group(mat)
    const step = nx + 1
    for (let j = 0; j <= ny; j++)
      for (let i = 0; i <= nx; i++) {
        let t = i / nx,
          f = j / ny,
          h = g.k.length
        let p = fn(t, f, i, j)
        this.v(g, p, mat, p[5] ?? col, p[3] ?? t, p[4] ?? f)
        if (j && i) {
          if (flip) g.idx.push(h - step - 1, h - 1, h - step, h - 1, h, h - step)
          else g.idx.push(h - step - 1, h - step, h - 1, h - 1, h - step, h)
        }
      }
  }
  box(k, col, x, y, z, w, h, d, ao = 0.88) {
    const a = x - w / 2,
      b = x + w / 2,
      e = z - d / 2,
      f = z + d / 2,
      l = y - h / 2,
      r = y + h / 2
    this.quad(k, col, [a, l, f], [b, l, f], [b, r, f], [a, r, f], 1, 1, ao)
    this.quad(k, col, [b, l, e], [a, l, e], [a, r, e], [b, r, e], 1, 1, ao)
    this.quad(k, col, [b, l, f], [b, l, e], [b, r, e], [b, r, f], 1, 1, ao)
    this.quad(k, col, [a, l, e], [a, l, f], [a, r, f], [a, r, e], 1, 1, ao)
    this.quad(k, col, [a, r, f], [b, r, f], [b, r, e], [a, r, e])
    this.quad(k, shade(col, ao), [a, l, e], [b, l, e], [b, l, f], [a, l, f])
  }
  // Tapered round strut with independent top/bottom radii. Caps are optional.
  rod(k, col, a, b, r, s = r, n = 8, caps = false, ao = 0.9) {
    if (this.lite) n = Math.max(3, Math.floor(n * 0.72))
    let dir = vec(b[0] - a[0], b[1] - a[1], b[2] - a[2])
    const len = dir.length()
    if (len < 0.000001) return
    dir.divideScalar(len)
    const e = vec()
      .crossVectors(dir, abs(dir.y) < 0.94 ? vec(0, 1, 0) : vec(1, 0, 0))
      .normalize()
    const f = vec().crossVectors(dir, e)
    const g = this.group(k),
      start = g.k.length,
      lower = shade(col, ao)
    for (let i = 0; i <= n; i++) {
      const u = (i * TAU) / n,
        c = cos(u),
        d = sin(u)
      const x = e.x * c + f.x * d,
        y = e.y * c + f.y * d,
        z = e.z * c + f.z * d
      this.v(g, plus(a, x * r, y * r, z * r), k, lower, i / n, 0)
      this.v(g, plus(b, x * s, y * s, z * s), k, col, i / n, len / max(0.2, PI * (r + s)))
      const m = start + i * 2
      if (i) g.idx.push(m - 2, m, m - 1, m - 1, m, m + 1)
      if (caps && i > 1) g.idx.push(start, m, m - 2, start + 1, m - 1, m + 1)
    }
  }
  pole(k, col, x, y, z, h, r, s = r, n = 10, caps = true) {
    this.rod(k, col, [x, y, z], [x, y + h, z], r, s, n, caps)
  }
  path(k, col, coords, r, n = 6) {
    for (let i = 1; i < coords.length; i++) {
      this.rod(k, col, coords[i - 1], coords[i], coords[i - 1][3] ?? r, coords[i][3] ?? r, n, true)
    }
  }
  lathe(k, col, x, y, z, profile, n = 12) {
    this.grid(k, col, n, profile.length - 1, (u, v, i, j) => {
      const [h, r] = profile[j]
      return [x + sin(u * TAU) * r, y + h, z + cos(u * TAU) * r]
    })
  }
  finish(materials, scene, colliders) {
    if (this.celestial && scene.userData) scene.userData.celestial = this.celestial
    if (this.burners.length && scene.userData) (scene.userData.scent ??= []).push(...this.burners)
    if (this.lightPoints.length && scene.userData) (scene.userData.lights ??= []).push(...this.lightPoints)
    for (const [tag, data] of this.groups) {
      const kind = tag.replace(/Detail$/, '')
      const geo = new T.BufferGeometry()
      geo.setAttribute('position', new T.Float32BufferAttribute(data.p, 3))
      geo.setAttribute('uv', new T.Float32BufferAttribute(data.uv, 2))
      geo.setAttribute('tint', new T.Uint8BufferAttribute(data.c, 3, true))
      geo.setAttribute('kind', new T.Uint8BufferAttribute(data.k, 1))
      geo.setIndex(data.idx)
      geo.computeVertexNormals()
      const mesh = new T.Mesh(geo, materials[kind])
      mesh.name = this.name + ' / ' + kind
      mesh.userData.family = kind
      if (this.celestial && kind === 'hall') mesh.userData.instrument = this.celestial
      mesh.matrixAutoUpdate = false
      mesh.renderOrder = kind === 'leaf' ? 2 : kind === 'rock' ? 1 : 0
      scene.add(mesh)
      if (colliders && kind !== 'leaf' && tag === kind) colliders.push(mesh)
    }
    this.groups.clear()
  }
}
