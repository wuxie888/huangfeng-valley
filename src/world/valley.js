import { buji, teachingHall, highCliff } from './houses.js'
import { arcade, storeFronts } from './market.js'
import { garden, herbs } from './garden.js'
import { strand } from './strand.js'
import { hamlets } from './courtyards.js'
import { landscape } from './terrain.js'
import { shanmen, canyon, skyway, gorge, processional, passHeight, censer, pedestal } from './pass.js'
import { riverbed, springs } from './water.js'
import { Batch, K, random, PI, TAU, sin, cos, clamp } from './mesh.js'
import { approach, bridge, hall, tower, rail, lantern } from './temples.js'
import { crag, rock, massif, mountains, gardenFloor } from './mountains.js'
import { pine, maple, grass, fallen } from './grove.js'

const rand = random(48241)
const sides = [-1, 1]
export function walkY(z) {
  if (z >= 21.19) return passHeight(z)
  return -2.4 * clamp((z - 13.16) / (18 * 0.446))
}
function threshold(b) {
  approach(b)
  crag(b, 0, -2.95, 6, 14.9, 16.3, 103, 0.635, 55)
  crag(b, 0, -3.18, 23.5, 9.2, 16.4, 93, 0.59, 36)
  for (const s of sides) {
    crag(b, 12 * s, -2.62, 14, 7.1, 14.66, 99, 0.5, 31)
    for (let i = 0; i <= 52; i++) {
      const z = rand(-3.5, 24.87),
        y = walkY(z),
        x = (z < 13 ? rand(5, 10) : rand(4.56, 7)) * s,
        r = rand(0.55, 2.31)
      rock(b, x + s * r * 0.51, y - r * 0.47, z, r, r * rand(0.78, 1.6), r * rand(0.53, 1.21), true)
      if (i < 31) grass(b, x, y + 0.12, z, rand(0.3, 1.1))
    }
    for (let j = 0; j < 3; j++) {
      let z = rand(7, 19),
        x = rand(11.23, 14.1) * s
      maple(b, x, walkY(z) - 0.55, z, rand(6.24, 11.9), rand(0, TAU), j < 2 ? 1 : 0, j % 3)
    }
    maple(b, 12.51 * s, -0.5, 11.95, rand(8.61, 10.2), s > 0 ? PI : 0, 1)
    pine(b, s * 8.25, 0.07, 5, 12, (PI / 2) * s, 1)
    pine(b, 13.8 * s, -3.4, 32, 11, s * PI, 2)
    for (let j = 0; j < 4; j++) {
      let z = rand(-4.72, 6),
        x = s * rand(8.83, 10.33)
      pine(b, x, -0.55, z, rand(4.2, 7.9), (s * PI) / 2, 1)
    }
    rock(b, s * 4.91, -0.09, -2.3, 1.72, 2.1, 1.43, true, 18)
    rock(b, s * 3.85, -0.31, -1.83, 0.93, 0.88, 0.9, true, 15)
    for (let j = 0; j < 11; j++) grass(b, s * rand(3.42, 4.44), 0.18, rand(-3.15, -1.15), rand(0.16, 0.62))
  }
  maple(b, -6.14, 0.14, -2.76, 8.03, -0.43, 1)
  pine(b, 7.12, 0.15, -4.19, 4.81, PI + 0.11, 2)
  maple(b, 12.12, -2.4, 19.51, 8.76, PI + 0.27, 1, 1)
  for (let i = 0; i < 382; i++) {
    let z = rand(-3.35, 26.15)
    const x = rand(-3.39, 3.39)
    const y = z > 13.16 ? Math.floor(walkY(z) * 7.5) / 7.5 : 0
    fallen(b, x, y + 0.005, z, rand(0.51, 1.25), rand(0, TAU))
  }
}

function court(b, x, y, z, w, d, opening = 6, links = {}) {
  // Split the parapet at each bridge or stair landing.
  function parapet(start, end, portal) {
    if (!portal) {
      rail(b, start, end, 2.8)
      return
    }
    const [offset, size] = portal
    const axis = start[0] === end[0] ? 2 : 0
    const a = start.slice(),
      c = end.slice()
    a[axis] = offset - size / 2
    c[axis] = offset + size / 2
    if (a[axis] - start[axis] > 0.15) rail(b, start, a, 2.8)
    if (end[axis] - c[axis] > 0.15) rail(b, c, end, 2.8)
  }
  b.box(K.wall, 0xc7bdab, x, y - 3.5, z, w, 6.71, d)
  b.box(K.stone, 0xc9bbab, x, y - 0.45, z, w + 0.86, 0.288, d + 0.86)
  b.box(K.floor, 0xbcb6a3, x, y - 0.15, z, w + 0.45, 0.301, d + 0.45)
  for (let s of sides) {
    rail(b, [x + (s * opening) / 2, y, z + d / 2], [x + (s * w) / 2, y, z + d / 2], 2.76, true)
    parapet([x + (s * w) / 2, y, z - d / 2], [x + (s * w) / 2, y, z + d / 2], s > 0 ? links.right : links.left)
    lantern(b, x + s * (opening * 0.5 + 0.7), y, z + d * 0.5 - 0.78, 1.53, true)
  }
  parapet([x - w / 2, y, z - d / 2], [x + w / 2, y, z - d / 2], links.back)
}
function central(b) {
  massif(b, 68, 14.91, -166, 62, 36, 127, 0.782, 15)
  court(b, 68, 18, -165, 83, 48, 10)
  hall(b, 68, 18, -168, -0.16, 1.38, 3, 1, true)
  hall(b, 37.52, 18, -167, 0.15, 0.93, 2)
  hall(b, 98.63, 18, -167, -0.34, 0.93, 2)
  for (let s of sides) {
    hall(b, 68 + 30 * s, 18, -150, -s * 1.39, 0.74, 1)
    for (let k = 0; k < 4; k++) {
      const x = 68 + s * (12 + 5.45 * k)
      pine(b, x, 17.83, -144.25, rand(4.54, 8), PI + rand(-0.6, 0.6), 1)
      lantern(b, x, 18, -145.77, 1.12, true)
    }
    pedestal(b, 68 + s * 11.56, 18, -147.91, 3.28, 0.59)
    censer(b, 68 + s * 11.56, 18.59, -147.91, 1.09)
    maple(b, 68 + s * 17, 17.95, -149, 6.75, s * 0.54, 0, 1)
    maple(b, 68 + s * 18, 17.95, -182, 9.6, s * 0.48, 0)
  }
  // Lower gatehouse and climb to the main court
  for (let j = 0; j < 37; j++)
    b.box(K.stone, 0xc6bba7, 68, 11.44 + j * 0.175, -125.27 - j * 0.431, 10, 0.33, 0.457)
  for (const s of sides) rail(b, [68 + 4.91 * s, 11.5, -125.27], [68 + 4.91 * s, 18, -141.23], 2.47, true)
  crag(b, 42, 10.45, -126, 18, 15, 104, 0.65, 33)
  crag(b, 68, 10.8, -138, 28, 23, 102, 0.67, 36)
  crag(b, 62, 10.22, -126, 17.6, 15.5, 111, 0.81, 41)
  crag(b, 34, 8.74, -125, 10, 11.55, 110, 0.67, 34)
  court(b, 53, 11.5, -126, 43, 18, 9, { back: [68, 10], left: [-124, 5.16] })
  tower(b, 52, 11.5, -126, -0.35, 0.98, 1, 1)
  for (let j = 0; j < 13; j++) {
    const x = rand(31, 113)
    if (x > 62 && x < 73) continue
    pine(b, x, 8.44, -138, rand(5, 13), rand(0, TAU), 1)
  }
  for (let j = 0; j < 23; j++) {
    let x = rand(74, 99),
      z = rand(-137, -122)
    if (x > 78 && x < 88) continue
    rock(b, x, 10, z, rand(1.9, 4), rand(1.8, 4), rand(1.2, 4), true)
  }
  massif(b, 126, 36, -208, 31, 27, 140, 0.51, 6)
  court(b, 126, 37, -208, 19, 17)
  tower(b, 126, 37, -208, -0.4, 1.22, 7, 0)
  massif(b, 14, 24.5, -207, 29, 32, 125, 0.55, 6)
  court(b, 14, 25, -207, 26, 22)
  hall(b, 14, 25, -208, 0.41, 1.09, 2)
}

function western(b) {
  massif(b, -37, 1.62, -124, 26, 26, 108, 0.63, 9)
  court(b, -37, 3, -124, 26, 21, 13, { left: [-126, 5], right: [-120, 5.1], back: [-37, 21.021] })
  // The adjoining stone school is built after the outer terraces.
  maple(b, -46.4, 2.99, -120.4, 7.8, 0.1, 1, 1)
  pine(b, -30, 2.98, -117.4, 6, 0.2, 1)
  bridge(b, [-24, 3, -120], [31.87, 11.5, -123.9], 5.2, 6.34, true)
  bridge(b, [-50, 3, -126], [-104, 9.1, -155], 4.31, 5.88)
  massif(b, -120, 7.98, -157, 31, 32, 115, 0.72, 12)
  court(b, -120, 9.1, -157, 34, 27, 6, { right: [-155, 5.6] })
  // Only a teleportation disk is visible on the upper court.
  maple(b, -131.4, 9.1, -149, 8.73, 0, 1)
  maple(b, -109.63, 9.1, -167, 9.63, 1, 0)
  massif(b, -8, -9.22, -61, 19, 17, 92, 0.73, 6)
  court(b, -8, -7.6, -61, 20, 20, 9, { back: [-10, 5.2] })
  tower(b, -10, -7.6, -63, 0.08, 0.79, 1, 1)
  bridge(b, [-10, -7.6, -71], [-33, 3, -113.57], 4.26, 3.24, true)
  for (let j = 0; j < 6; j++) pine(b, -14.4, -7.6, -53 - j * 3, rand(2.62, 4.82), j, 1)
  maple(b, -2.6, -7.6, -58.2, 5.31, 1, 1)
}

function hillside(b) {
  const rng = random(4442)
  // Irregular skirts of rock and scrub break the retaining walls into smaller silhouettes.
  for (const [x, y, z, sx, sz, count] of [
    [37, 6, -118, 9, 7, 11],
    [62, 7, -118, 12, 6, 13],
    [-35, -3, -111, 17, 11, 13],
    [93, 12, -135, 14, 10, 15],
    [-112, 3, -144, 13, 13, 12],
    [-10, -14, -51, 9, 6, 10],
    [130, 32, -197, 12, 9, 9],
    [12, 21, -195, 12, 11, 12],
    [163, -4, -11, 21, 11, 11],
  ]) {
    for (let j = 0; j < count; j++) {
      const a = rng(0, TAU)
      const xx = x + sx * cos(a),
        zz = z + sz * sin(a),
        yy = y - rng(1, 14)
      if (
        (xx > 31 && xx < 73 && zz < -118 && yy > 4) ||
        (xx > 65 && xx < 89 && zz > -127) ||
        (xx > -12 && xx < -4 && zz > -54)
      )
        continue
      const r = rng(2.1, 5.26)
      crag(b, xx, yy, zz, r, r * rng(0.76, 1.2), yy + 96, 0.3, b.lite ? 12 : 17, K.cliff, rng(-0.3, 0.37))
      rock(b, xx, yy - 0.88, zz, r * 0.66, r * 0.66, r * 0.35, true, 9)
      pine(b, xx, yy - 0.25, zz, rng(4.14, 8.45), a, 0)
      if (j % 3 === 1) pine(b, xx + r * 0.31, yy - 0.56, zz, rng(2.91, 5.16), a + PI, 0)
      if (j % 7 === 1) maple(b, xx - r * 0.34, yy - 0.81, zz, rng(3.3, 6.8), a, 0, 1)
    }
  }
}

function east(b) {
  massif(b, 166, 1, -26, 39, 53, 118, 0.68, 11)
  court(b, 166, 2.4, -26, 39, 38, 6, { back: [166, 5] })
  hall(b, 168, 2.4, -31, -0.25, 1.44, 2, 1, false, buji)
  for (const j of sides) {
    pine(b, 166 + j * 12.4, 2.18, -12, 10.75, j, 1)
    maple(b, 166 + j * 16, 2.16, -24, 9.1, j, 0)
  }
  massif(b, 199, 19, -101, 23, 38, 127, 0.71, 9)
  hall(b, 199, 19, -101, -0.18, 1.16, 1, 1)
  bridge(b, [166, 2.4, -45], [198, 19, -87], 4.5, 6.18)
  massif(b, -146, 29, 68, 39, 33, 121, 0.6, 11)
  hall(b, -146, 29, 68, 1.9, 1.48, 2, 0)
}
import { grotto } from './greenwave.js'
export const sectors = [
  ['山门', threshold],
  ['主峰', central],
  ['西峰', western],
  ['百药园', garden],
  ['药圃', herbs],
  ['东峰', east],
  ['飞瀑', riverbed],
  ...Array.from({ length: 4 }, (_, q) => ['山脉' + q, (b) => landscape(b, q)]),
  ['崖松', hillside],
  ['宗门', shanmen],
  ['丹陛', processional],
  ['山道', canyon],
  ['峡口', gorge],
  ['泉眼', springs],
  ['悬桥', skyway],
  ...hamlets,
  ['溪岸', strand],
  ['市集', arcade],
  ['商铺', storeFronts],
  ['传功阁', teachingHall],
  ['巫钧山', highCliff],
  ['绿波洞', grotto],
]
export async function buildValley(view, progress) {
  let meshes = []
  for (let i = 0; i < sectors.length; i++) {
    const [name, generate] = sectors[i],
      b = new Batch(name)
    b.lite = view.mobile
    generate(b)
    b.finish(view.materials, view.land, meshes)
    progress((i + 1) / sectors.length)
    await new Promise((r) => setTimeout(r, 0))
  }
  return meshes
}
