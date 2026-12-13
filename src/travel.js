import * as T from 'three'
import { MeshBVH } from 'three-mesh-bvh'
import { clamp, smooth, mix, vec, PI, sin, cos, abs, hypot } from './world/mesh.js'
import { ferryFrame, meeting } from './world/convoy.js'
import { walkY } from './world/valley.js'

const eyeHeight = 1.72
export const places = [
  { name: '山门', pos: [2.72, -4.64, 151.9], pitch: 0.4, yaw: 0.081, phase: 'gate' },
  { name: '观云台', pos: [0, eyeHeight, 1.85], pitch: -0.029, yaw: -0.042, phase: 'terrace' },
  { name: '揽月桥', pos: [-19, 14, -86.82], pitch: -0.143, yaw: -0.39 },
  { name: '黄枫殿', pos: [61, 25.3, -119], pitch: 0.111, yaw: -0.147 },
  { name: '听泉崖', pos: [51, 4, -79], pitch: -0.089, yaw: -0.67 },
  { name: '百药园', pos: [-98, -10.74, -7], pitch: 0.048, yaw: 0, phase: 'foot' },
  { name: '传功阁', pos: [-36.93, 4.72, -114.023], pitch: 0.354, yaw: 0.004, phase: 'foot' },
  { name: '落霞峰', pos: [133, 31, 9], pitch: -0.34, yaw: -0.61 },
  { name: '望月楼', pos: [83, 72, -149], pitch: -0.194, yaw: -0.58 },
  { name: '迎仙阶', pos: [0, -4.64, 138.7], pitch: 0.507, yaw: 0, phase: 'foot' },
  { name: '洗尘溪', pos: [-3.7, -0.68, 94.3], pitch: 0.046, yaw: -0.105, phase: 'foot' },
  { name: '问道门', pos: [0, -0.68, 69.3], pitch: 0.296, yaw: 0, phase: 'foot' },
  { name: '鸣钟桥', pos: [0.45, 27.866, 64.48], pitch: -0.228, yaw: PI - 0.008, phase: 'foot' },
  { name: '殿前坪', pos: [64.09, 19.72, -143.61], pitch: 0.191, yaw: -0.16, phase: 'foot' },
  { name: '云海', pos: [-24, 68, 26], pitch: -0.346, yaw: -0.32 },
  { name: '太岳山', pos: [0, -4.64, 165.6], pitch: 0.078, yaw: 0, phase: 'hidden' },
  { name: '接引舟', pos: [-24, 16.35, -55], pitch: 0.008, yaw: 0, phase: 'deck' },
  { name: '百机堂', pos: [162.9, 4.12, -11.02], pitch: 0.113, yaw: -0.25, phase: 'foot' },
  { name: '坊市', pos: [285, -37.48, -14.2], pitch: 0.035, yaw: 0.017, phase: 'foot' },
  { name: '巫钧山', pos: [-120, 10.82, -145.15], pitch: -0.043, yaw: 0, phase: 'foot' },
  { name: '岳麓殿', pos: [0, -209.92, -81.23], pitch: 0.174, yaw: 0.057, phase: 'cave' },
  { name: '丹房', pos: [-0.48, -210.261, -128.13], pitch: 0.139, yaw: -0.048, phase: 'cave' },
  { name: '五行书店', pos: [282.87, -37.48, -34.53], pitch: 0.051, yaw: 1.569, phase: 'foot' },
  { name: '竹舍', pos: [-98, -10.678, -35.46], pitch: 0.041, yaw: 0, phase: 'foot' },
  { name: '万宝楼', pos: [287.2, -37.48, -34.53], pitch: 0.096, yaw: -1.568, phase: 'foot' },
  { name: '绿波洞', pos: [350, 12.93, -146.6], pitch: 0.21, yaw: 0, phase: 'foot' },
]

export class Landscape {
  constructor() {
    this.solids = []
    this.obstacles = []
    this.check = new T.Sphere(vec(), 0.6)
    this.normal = vec()
    this.hit = vec()
    this.ray = new T.Ray(vec(), vec(0, -1, 0))
    this.sweep = {
      intersectsBounds: (box) => box.intersectsSphere(this.check),
      intersectsTriangle: (tri) => {
        const { center, radius } = this.check
        tri.closestPointToPoint(center, this.hit)
        const d = this.hit.distanceTo(center)
        if (d < radius && d > 1e-6) {
          this.normal.subVectors(center, this.hit).divideScalar(d)
          center.addScaledVector(this.normal, radius - d + 0.0001)
        }
        return false
      },
    }
  }
  add(mesh) {
    const geometry = mesh.geometry
    const instrument = mesh.userData.instrument
    if (instrument) this.obstacles.push(new T.Sphere(vec(...instrument.center), instrument.scale * 1.74))
    geometry.computeBoundingBox()
    const box = geometry.boundingBox
    if ((box.max.y < -81 && box.max.y > -143) || box.distanceToPoint(vec(0, 0, -70)) > 565) return
    this.solids.push({ box, tree: new MeshBVH(geometry, { maxLeafTris: 16 }) })
  }
  clearSight(ray, distance) {
    for (const { box, tree } of this.solids) {
      if (!ray.intersectsBox(box)) continue
      if (tree.raycastFirst(ray, T.DoubleSide, 0.08, distance - 0.09)) return false
    }
    return true
  }
  // Return the first upward walkable surface below an eye position, ignoring foliage.
  floor(p, range = 3.8) {
    this.ray.origin.copy(p)
    let closest = null
    for (const { box, tree } of this.solids) {
      if (!this.ray.intersectsBox(box)) continue
      const hit = tree.raycastFirst(this.ray, T.DoubleSide, 0, range)
      if (hit && (!closest || hit.distance < closest.distance)) closest = hit
    }
    if (!closest || abs(closest.face.normal.y) < 0.72) return null
    for (const ball of this.obstacles) {
      if (this.ray.intersectSphere(ball, this.hit) && this.hit.y > closest.point.y) return null
    }
    return closest.point.y
  }
  resolve(p, r, offset) {
    const check = this.check
    check.center.copy(p)
    check.center.y -= offset
    check.radius = r
    for (const { box, tree } of this.solids) if (box.intersectsSphere(check)) tree.shapecast(this.sweep)
    for (const ball of this.obstacles) {
      const delta = this.normal.subVectors(check.center, ball.center),
        distance = delta.length()
      if (distance < ball.radius + r && distance > 1e-6)
        check.center.addScaledVector(delta, (ball.radius + r + 0.0001 - distance) / distance)
    }
    p.copy(check.center)
    p.y += offset
  }
  // Short substeps keep the camera on the same side of even thin eaves at boost speed.
  move(p, velocity, dt, walking) {
    const underground = p.y < -143
    const steps = Math.max(1, Math.ceil((velocity.length() * dt) / 0.285))
    const before = vec()
    for (let i = 0; i < steps; i++) {
      before.copy(p)
      p.addScaledVector(velocity, dt / steps)
      if (walking) {
        this.resolve(p, 0.298, 0.84)
        this.resolve(p, 0.28, 0.15)
        const y = this.floor(p)
        if (
          y === null ||
          y + eyeHeight > before.y + 0.4 ||
          y + eyeHeight < before.y - 0.59 ||
          p.y > before.y + 0.31
        ) {
          p.copy(before)
          break
        }
        p.y = y + eyeHeight
      } else {
        this.resolve(p, 0.64, 0.24)
        this.resolve(p, 0.538, 0.99)
        this.resolve(p, 0.4, 0)
      }
      if (hypot(p.x, p.z + 69) > 550 || p.y > 310 || (underground ? p.y < -213 || p.y > -183 : p.y < -50.13)) {
        p.copy(before)
        velocity.set(0, 0, 0)
        return false
      }
    }
    return true
  }
}

// A slow look up under the first eave accelerates into a low glide by the stream.
export const entryDuration = 15.6
const approachStops = [
  // seconds, distance on the valley axis, lateral position, lift, pitch, yaw, vertical field of view
  [0, 151.9, 2.72, 0, 0.4, 0.081, 65],
  [1.8, 144.5, 1.42, 0, 0.416, 0.053, 67],
  [3.6, 132.5, 0.48, 0.12, 0.54, 0.035, 74],
  [4.82, 121.1, -0.02, 0.41, 0.334, -0.011, 72],
  [6.1, 104.1, -1.73, 0.29, 0.328, -0.028, 73],
  [7.42, 82.9, -3.32, -0.12, 0.073, 0.061, 68],
  [8.88, 60.86, -1.03, 0.26, 0.165, -0.086, 67],
  [10.45, 39.21, -0.23, 0.309, 0.23, -0.061, 65],
  [11.51, 26.9, 0, 0.18, 0.128, 0.004, 64],
  [12.89, 14.46, 0, 0.09, 0.079, 0, 62],
  [14.12, 6.83, 0, 0, 0.012, -0.028, 59],
  [entryDuration, 1.85, 0, 0, -0.029, -0.042, 57],
]
// Monotone cubic Hermite interpolation never changes the forward direction.
function between(j, slot) {
  const x = approachStops[j],
    y = approachStops[j + 1]
  return (y[slot] - x[slot]) / (y[0] - x[0])
}
function tangent(j, slot) {
  if (j === 0 || j === approachStops.length - 1) return 0
  const a = between(j - 1, slot),
    b = between(j, slot)
  return a * b > 0 ? (2 * a * b) / (a + b) : 0
}
export function entryFrame(t, portrait = 0) {
  let j = 0
  while (j < approachStops.length - 2 && t > approachStops[j + 1][0]) j++
  const a = approachStops[j],
    b = approachStops[j + 1],
    dt = b[0] - a[0],
    u = clamp((t - a[0]) / dt)
  const at = (i) =>
    mix(a[i], b[i], smooth(u)) + u * (1 - u) * dt * ((1 - u) * tangent(j, i) - u * tangent(j + 1, i))
  let z = at(1) + portrait * 12.6 * (1 - smooth(t / 5.7))
  const x = at(2) * (1 - 0.7 * portrait)
  return {
    x,
    y: walkY(z) + eyeHeight + at(3),
    z,
    pitch: at(4) - (1 - smooth(t / 4.7)) * portrait * 0.047,
    yaw: at(5) * (1 - 0.71 * portrait) - 0.216 * portrait * smooth((t - 12.98) / 2.6),
    fov: at(6),
  }
}

// Time, eye and point of interest. The tour and manual exploration use the same world.
const route = [
  [0, [0, 1.72, 1.85], [10, 1, -144]],
  [3.8, [4, 9, -27], [37, 10, -133]],
  [7, [17, 12, -63], [54, 16, -150]],
  [11, [41, 6, -87], [76, 8, -118]],
  [14.2, [66, -3, -87], [77, 4, -117]],
  [17.6, [78, 13, -95], [70, 16, -145]],
  [21.4, [61, 25, -118], [64, 27, -165]],
  [25.2, [39, 32, -131], [71, 31, -170]],
  [30.1, [8, 37, -172], [68, 24, -154]],
  [35.4, [-11, 46, -206], [9, 13, -123]],
  [39.4, [-41, 49, -177], [-27, 11, -118]],
  [44, [-67, 32, -128], [-28, 7, -110]],
  [48.1, [-60, 16, -80], [-92, -6, -36]],
  [52.3, [-79, 7, -39], [-102, -10, -29]],
  [56.4, [-105, 1.2, -21], [-99, -9.1, -43]],
  [61, [-119, 15, 10], [-82, 2, -61]],
  [67, [-68, 67, -1], [-7, 9, -90]],
  [71.3, [-23, 66, 4], [38, 16, -125]],
  [76.2, [57, 44, -16], [146, 14, -60]],
  [81.4, [132, 19, -7], [170, 9, -24]],
  [84.5, [167, 14, 3], [200, 8, -48]],
  [88.4, [225, 9, 21], [280, -17, -19]],
  [91.8, [263, -6, 19], [287, -35, -30]],
  [95.9, [285, -29, 1.5], [285, -36.24, -30]],
  // Below the gates and lantern strings on the market street. Keep the
  // camera just above the hats, with a little lateral drift to read the stalls.
  [98.1, [285, -37.056, -9.6], [285, -36.637, -31]],
  [101.3, [285.58, -37.1, -31], [283, -36.636, -48]],
  [105.1, [284.6, -37.127, -60], [286.9, -36.45, -82]],
  [108.7, [285.24, -37.101, -91], [285.31, -36.7, -112]],
  [110.94, [285, -37, -109.2], [281.2, -35.67, -131]],
  [113.2, [284, -26, -121], [251, -11, -142]],
  [115.7, [277, 1.1, -126], [209, 16, -144]],
  [119.3, [245, 45, -133], [151, 48, -171]],
  [124.38, [175, 82, -153], [104, 45, -113]],
  [130, [105, 95, -90], [13, 12, -50]],
  [135.28, [48, 88, -17], [21, 25, -103]],
  [140, [-24, 68, 26], [35, 4, -152]],
]
const itinerary = route.map((r) => r[0])
// Interpolate in seconds, so different lengths and durations of neighbouring
// legs cannot produce an instantaneous change in camera speed at each key.
function spline(slot) {
  const values = route.map((r) => vec(...r[slot]))
  const deltas = values.slice(1).map((q, i) =>
    q
      .clone()
      .sub(values[i])
      .divideScalar(itinerary[i + 1] - itinerary[i]),
  )
  const tangent = values.map((v, i) => {
    if (!i) return deltas[0]
    if (i === values.length - 1) return vec()
    const d = vec(),
      a = deltas[i - 1],
      b = deltas[i]
    for (const k of ['x', 'y', 'z']) {
      if (a[k] * b[k] > 0) d[k] = (2 * a[k] * b[k]) / (a[k] + b[k])
    }
    return d
  })
  return (i, f, dt, out) => {
    const mix = f * f * (3 - 2 * f)
    out.lerpVectors(values[i - 1], values[i], mix)
    out.addScaledVector(tangent[i - 1], dt * f * (1 - f) * (1 - f))
    out.addScaledVector(tangent[i], dt * f * f * (f - 1))
  }
}
const path = spline(1),
  gaze = spline(2)
export const duration = itinerary.at(-1)
export function tourPoint(time, out, look) {
  let idx = 1
  while (idx < itinerary.length - 1 && itinerary[idx] < time) idx++
  let a = itinerary[idx - 1],
    b = itinerary[idx]
  const u = clamp((time - a) / (b - a))
  path(idx, u, b - a, out)
  gaze(idx, u, b - a, look)
}
function damp(a, b, s, dt) {
  return mix(a, b, 1 - Math.exp(-s * dt))
}
function nearest(a, b) {
  return a + Math.atan2(sin(b - a), cos(b - a))
}
const rate = (a, b, x) => smooth((x - a) / (b - a))
// The veil belongs to the passage beneath the roof. Don't wash out views
// from the upper air or from either of the neighbouring mountain paths.
export function passageVeil({ x, y, z }) {
  return rate(9.1, 19.76, z) * (1 - rate(7, 16, y)) * (1 - rate(10, 24, abs(x)))
}
export const unveilDuration = 4.78
export function unveilFrame(t, por = 0) {
  const k = rate(1.66, unveilDuration, t)
  const a = entryFrame(0, por)
  return {
    x: mix(0, a.x, k),
    y: mix(-4.64, a.y, k) + 0.091 * sin(k * PI),
    z: mix(165.6, a.z, k),
    yaw: a.yaw * k,
    pitch: mix(0.078, a.pitch, rate(1.27, 2.92, t)) + 0.057 * sin(PI * rate(1.65, 4.64, t)),
    fov: mix(58, 65, rate(1.57, 2.45, t)) - 1.3 * sin(PI * rate(0, 1.62, t)) + 1.62 * sin(PI * k),
    open: rate(1.15, 3.73, t),
  }
}
export class Pilot {
  constructor(view, world, signal) {
    this.view = view
    this.world = world
    this.signal = signal
    this.phase = 'gate'
    this.eye = vec()
    this.vel = vec()
    this.aim = vec()
    this.yaw = 0
    this.pitch = 0
    this.bank = 0
    this.lift = 0
    this.travel = 0
    this.age = 0
    this.offset = vec()
    this.speed = 0
    this.clock = 0
    this.stride = 0
    this.lastNotice = -5
    this.sailClock = 0
    this.anchor = vec()
    this.deckPos = vec()
    this.deckRotation = new T.Euler(0, 0, 0, 'YXZ')
    this.place(15, false)
  }
  get walking() {
    return this.phase === 'foot' || this.phase === 'terrace' || this.phase === 'cave'
  }
  get active() {
    return this.walking || this.phase === 'flight'
  }
  get portrait() {
    return clamp((1.23 - this.view.camera.aspect) / 0.78)
  }
  set(phase) {
    if (this.phase === 'tour' || this.phase === 'launch') this.offset.set(0, 0, 0)
    this.phase = phase
    this.age = 0
    this.signal('phase', phase)
  }
  place(idx, notify = true) {
    let site = places[idx]
    this.eye.set(...site.pos)
    this.yaw = this.lookYaw = site.yaw
    this.pitch = this.lookPitch = site.pitch
    if (idx === 0) {
      const pose = entryFrame(0, this.portrait)
      this.eye.set(pose.x, pose.y, pose.z)
      this.pitch = this.lookPitch = pose.pitch
      this.yaw = this.lookYaw = pose.yaw
    }
    this.bank = 0
    this.vel.set(0, 0, 0)
    this.speed = 0
    this.offset.set(0, 0, 0)
    this.set(site.phase || 'flight')
    if (idx === 1) this.sailClock = 0
    if (this.phase === 'deck') {
      const seat = ferryFrame(this.sailClock, this.anchor)
      this.deckPos.set(0, eyeHeight + 0.026, -4.46)
      this.deckRotation.set(seat.pitch, seat.yaw, seat.bank, 'YXZ')
      this.eye.copy(this.deckPos).applyEuler(this.deckRotation).add(this.anchor)
      this.bearing = seat.yaw
      this.lookYaw = this.yaw = seat.yaw + 0.613
      this.signal('board')
    }
    if (this.phase === 'terrace') this.yaw = this.lookYaw = site.yaw - 0.22 * this.portrait
    this.view.u.uSeal.value = passageVeil(this.eye)
    this.lift = this.phase === 'flight' ? 1 : 0
    this.view.post.glare.value = 0
    if (notify) this.signal('arrive', idx)
  }
  act() {
    if (this.phase === 'cave') {
      this.signal('leaveCavern')
    } else if (this.phase === 'deck') {
      this.set('flight')
      this.vel.set(-sin(this.bearing) * 12, 10.7, -cos(this.bearing) * 12)
      this.signal('lift')
      this.signal('notice', '已离舟，可自由御剑')
    } else if (this.phase === 'hidden') {
      this.entryLook = [this.lookPitch, this.lookYaw]
      this.set('reveal')
      this.signal('summon')
    } else if (this.phase === 'reveal') {
      this.place(0, false)
      this.signal('gateway')
    } else if (this.phase === 'gate') {
      this.stride = 0
      this.entryLook = [this.lookPitch, this.lookYaw]
      this.walkFov = 65
      this.set('walk')
      this.signal('gateway')
    } else if (this.phase === 'walk') {
      this.place(1)
      this.signal('open')
    } else if (this.walking) {
      this.steered = false
      this.onPlatform =
        this.phase === 'terrace' && Math.abs(this.yaw) < 0.58 && this.eye.distanceTo(vec(0, 1.72, 1.85)) < 1
      this.set('launch')
      this.signal('lift')
    } else if (this.phase === 'tour') this.resume()
  }
  canBoard() {
    if (this.phase !== 'flight') return false
    const center = ferryFrame(this.sailClock, this.anchor).origin
    const height = this.eye.y - center.y
    return height >= -3.91 && height <= 13.2 && this.eye.distanceToSquared(center) <= 17.8 ** 2
  }
  // Test at pointer-down, since the moving deck may have slipped out
  // from under the finger by the time a mobile tap is released.
  picksFerry(x, y) {
    const { ferry, camera } = this.view
    if (!this.active || this.phase === 'cave' || !ferry?.root.visible) return false
    const pick = new T.Raycaster()
    pick.far = 205
    pick.setFromCamera({ x, y }, camera)
    const hit = pick.intersectObjects(ferry.pickable, false)[0]
    return !!hit && this.world.clearSight(pick.ray, hit.distance)
  }
  land() {
    if (this.phase !== 'flight') return
    if (this.canBoard()) {
      this.place(16)
      return
    }
    const bottom = this.world.floor(this.eye, 48)
    if (bottom === null) {
      this.signal('notice', '请飞近石阶或平地再收剑')
      return
    }
    this.ground = bottom + eyeHeight
    this.fromY = this.eye.y
    this.vel.set(0, 0, 0)
    this.set('landing')
  }
  startTour() {
    this.place(1, false)
    this.set('tour')
    this.signal('lift')
  }
  resume() {
    this.set('flight')
    this.signal('notice', '已接管飞剑')
  }
  drag(dx, dy) {
    if (this.phase === 'tour') this.resume()
    if (this.phase === 'launch') this.steered = true
    if (this.phase === 'walk' || this.phase === 'landing' || this.phase === 'reveal') return
    if (this.phase === 'hidden') {
      this.lookYaw = clamp(this.lookYaw - dx, -0.29, 0.29)
      this.lookPitch = clamp(this.lookPitch - dy, -0.17, 0.32)
      return
    }
    const r = this.phase === 'gate' ? 0.52 : 1.25
    this.lookYaw -= dx
    this.lookPitch = clamp(this.lookPitch - dy, -r, r)
    if (this.phase === 'gate') {
      this.lookYaw = clamp(this.lookYaw, -0.47, 0.47)
      this.lookPitch = clamp(this.lookPitch, 0.046, 0.482)
    }
  }
  advance(dt, time, input) {
    this.sailClock += dt
    this.age += dt
    this.clock += dt
    const t = this.age,
      v = this.view,
      por = this.portrait
    const cam = v.camera
    const { forward, side, up, boost, turn, tilt } = input
    const moving = !!(forward || side || up || turn || tilt)
    if (turn || tilt) this.drag(turn * dt * 1.63, tilt * dt * 1.23)
    if (this.phase === 'tour' && moving) this.resume()
    this.offset.set(0, 0, 0)
    v.post.glare.value = damp(v.post.glare.value, 0, 5, dt)
    if (this.phase === 'deck') {
      const seat = ferryFrame(this.sailClock, this.anchor)
      this.deckRotation.set(seat.pitch, seat.yaw, seat.bank, 'YXZ')
      this.lookYaw += nearest(this.bearing, seat.yaw) - this.bearing
      this.bearing = seat.yaw
      const facing = this.yaw - seat.yaw
      const stride = dt * (boost ? 3.6 : 2.4)
      this.deckPos.z = clamp(this.deckPos.z - stride * (side * sin(facing) + forward * cos(facing)), -8.03, -1.56)
      this.deckPos.x = clamp(this.deckPos.x + stride * (side * cos(facing) - forward * sin(facing)), -1.57, 1.57)
      this.eye.copy(this.deckPos).applyEuler(this.deckRotation).add(this.anchor)
    } else if (this.phase === 'hidden' || this.phase === 'reveal') {
      const going = this.phase === 'reveal'
      const pose = unveilFrame(going ? t : 0, por)
      this.eye.set(pose.x, pose.y, pose.z)
      this.offset
        .set(0.043 * sin(0.534 * time), 0.013 * cos(0.974 * time), 0)
        .multiplyScalar(going ? 1 - rate(0, 1.1, t) : 1)
      this.walkFov = pose.fov
      if (going) {
        this.lookYaw = mix(this.entryLook[1], pose.yaw, rate(0, 0.82, t))
        this.lookPitch = mix(this.entryLook[0], pose.pitch, rate(0, 0.82, t))
        v.post.glare.value = 0.137 * rate(0.81, 1.47, t) * (1 - rate(1.47, 1.963, t))
        if (t - dt < 1.31 && t >= 1.31) this.signal('unseal')
        if (t >= unveilDuration) {
          this.place(0, false)
          this.act()
        }
      } else if (forward || side) this.act()
    } else if (this.phase === 'gate') {
      const pose = entryFrame(0, por)
      this.eye.set(pose.x, pose.y + 0.012 * sin(time * 0.91), pose.z)
      this.offset.x = 0.042 * sin(time * 0.49)
      if (forward || side) {
        this.signal('gateway')
        this.lookPitch = 0.062
        this.lookYaw = Math.atan2(this.eye.x, this.eye.z - 26)
        this.set('foot')
      }
    } else if (this.phase === 'walk') {
      this.sailClock = t - meeting
      const pose = entryFrame(t, por)
      const step = 151.9 + 12.6 * por - pose.z
      const stride = step * 0.726
      const onFoot = 1 - rate(2, 4.05, t)
      this.eye.set(
        pose.x + 0.019 * sin(stride * 3.142) * onFoot,
        pose.y + 0.027 * sin(stride * 6.28) * onFoot,
        pose.z,
      )
      this.lookPitch = mix(this.entryLook[0], pose.pitch, rate(0, 0.91, t))
      this.lookYaw = mix(this.entryLook[1], pose.yaw, rate(0, 1.24, t))
      this.walkFov = pose.fov
      const before = v.u.uSeal.value
      v.u.uSeal.value = 1 - rate(12.05, 13.33, t)
      if (v.u.uSeal.value < 0.72 && before >= 0.72) this.signal('open')
      v.post.glare.value = 0.28 * rate(12.52, 13.33, t) * (1 - rate(13.33, 14.6, t))
      if (onFoot > 0.39 && Math.floor(stride) > this.stride) {
        this.stride = Math.floor(stride)
        this.signal('step')
      }
      if (moving && t > 0.18) {
        this.eye.y = walkY(this.eye.z) + eyeHeight
        this.lookPitch = clamp(this.lookPitch, -0.19, 0.16)
        this.set('foot')
      } else if (t >= entryDuration) {
        this.set('terrace')
        this.signal('arrive', 1)
      }
    } else if (this.phase === 'launch') {
      let speed = this.onPlatform ? 19 : 0
      const rise = this.onPlatform ? 5.9 : 4.3
      this.vel.set(
        -sin(this.yaw) * speed * rate(0.38, 1.43, t),
        rise * rate(0.08, 0.6, t) * (1 - rate(1.59, 2.62, t)),
        -cos(this.yaw) * speed * rate(0.38, 1.43, t),
      )
      this.world.move(this.eye, this.vel, dt, false)
      this.offset.y = -0.26 * sin(PI * clamp(t / 0.52))
      if (this.onPlatform && t < 1.82 && !this.steered && Math.abs(this.lookYaw) < 0.565) {
        this.lookYaw = mix(-0.042 - 0.216 * por, -0.36, rate(0.52, 1.76, t))
        this.lookPitch = 0.1 * sin(t * 2.08) - 0.022
      }
      if (t >= 2.4 || (moving && t > 0.57)) this.set('flight')
    } else if (this.phase === 'tour') {
      tourPoint(t, this.eye, this.aim)
      this.aim.sub(this.eye).normalize()
      this.lookPitch = Math.asin(this.aim.y)
      this.lookYaw = nearest(this.yaw, Math.atan2(-this.aim.x, -this.aim.z))
      this.speed = damp(this.speed, 12, 3.8, dt)
      if (t >= duration) {
        this.set('flight')
        this.signal('notice', '云游已毕，可自由御剑')
      }
    } else if (this.phase === 'landing') {
      const k = rate(0, clamp(0.31 + abs(this.ground - this.fromY) * 0.045, 0.32, 2.43), t)
      this.eye.y = mix(this.fromY, this.ground, k)
      this.lookPitch = damp(this.lookPitch, clamp(this.lookPitch, -0.21, 0.22), 5, dt)
      if (k >= 1) {
        this.set('foot')
        this.signal('notice', '已收剑')
        this.signal('step')
      }
    } else if (this.active) {
      if (this.phase === 'terrace' && (side || forward)) this.set('foot')
      const steps = this.walking
      const speed = steps ? (boost ? 6.5 : 3.5) : boost ? 41 : 15.8
      const y = this.yaw,
        f = steps ? 0 : this.pitch
      const dir = vec(
        cos(y) * side - sin(y) * cos(f) * forward,
        steps ? 0 : forward * sin(f) + up,
        -sin(y) * side - cos(y) * cos(f) * forward,
      )
      dir.clampLength(0, 1).multiplyScalar(speed)
      this.vel.lerp(dir, 1 - Math.exp(-dt * (steps ? 11 : moving ? 4.68 : 3.22)))
      if (this.vel.lengthSq() < 0.003) this.vel.set(0, 0, 0)
      if (this.vel.lengthSq() > 0) {
        const ok = this.world.move(this.eye, this.vel, dt, steps)
        if (!ok && this.clock - this.lastNotice > 3) {
          this.lastNotice = this.clock
          this.signal('notice', '已至灵域边界，请调转方向')
        }
      }
      if (steps) {
        let s = this.vel.length()
        this.travel += s * dt
        this.offset.y = sin(this.travel * 4.23) * 0.039 * clamp(s * 0.38)
        if (this.travel > 1.485) {
          this.travel -= 1.485
          this.signal('step')
        }
      } else this.offset.y = sin(time * 1.66) * 0.061
    }
    this.lift = damp(
      this.lift,
      this.walking || ['hidden', 'reveal', 'gate', 'walk', 'deck'].includes(this.phase) ? 0 : 1,
      4.8,
      dt,
    )
    if (this.phase !== 'tour') this.speed = damp(this.speed, this.vel.length(), 5, dt)
    const delta = clamp(this.lookYaw - this.yaw, -0.5, 0.5)
    const turnBank =
      this.phase === 'deck' ? this.deckRotation.z * 0.83 : delta * 0.42 * this.lift - side * 0.064 * this.lift
    this.bank = damp(this.bank, turnBank, 4.5, dt)
    this.yaw = damp(this.yaw, this.lookYaw, 12, dt)
    this.pitch = damp(this.pitch, this.lookPitch, 12, dt)
    cam.rotation.set(this.pitch, this.yaw, this.bank, 'YXZ')
    cam.position.copy(this.eye).add(this.offset)
    let fast = clamp((this.speed - 10) / 31) * this.lift
    v.post.speed.value = fast
    let fov =
      (this.phase === 'gate' ? 65 : ['hidden', 'reveal', 'walk'].includes(this.phase) ? this.walkFov : 57) +
      por * 16 +
      this.lift * 4.8 +
      fast * 9
    if (this.walking || this.phase === 'flight') {
      const seal = passageVeil(this.eye)
      if (seal < 0.38 && v.u.uSeal.value >= 0.38 && this.eye.z < 19.8) this.signal('open')
      v.u.uSeal.value = seal
    }
    if (abs(cam.fov - fov) > 0.01) {
      cam.fov = fov
      cam.updateProjectionMatrix()
    }
  }
}
