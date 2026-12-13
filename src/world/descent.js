import * as T from 'three'
import { Batch, K, mix, smooth, clamp, random, sin, cos } from './mesh.js'
import { crag, rock } from './mountains.js'
import { maple, pine, scrub } from './grove.js'
import { crane } from './spirits.js'
import { thresholdMaple } from './thresholdMaple.js'
import { unveilFrame } from '../travel.js'

// Key times are independent of animation frame rate. Heights are in the same
// world units as the stepping stones. Keep both ends stationary at the join.
export const descentDuration = 7.24
const landing = unveilFrame(0)
const stops = [
  // seconds, x, y, z, pitch, yaw, bank, lens
  [0, 0, 170, 390, 0, 0, 0, 55],
  [0.76, 0.15, 169.94, 389.36, 0.009, -0.014, -0.002, 53.25],
  [1.5, 2.6, 167, 377, -0.068, -0.025, -0.024, 51.1],
  [2.37, 6.5, 146, 338, -0.355, 0.083, -0.053, 52.5],
  [3.14, 3.7, 116, 296, -0.653, 0.126, 0.014, 65],
  [3.94, -2.9, 71, 249, -0.683, 0.01, 0.075, 76],
  [4.85, -3.1, 28, 207, -0.514, -0.097, 0.036, 72],
  [5.55, -1.04, 8.4, 183.5, -0.28, -0.054, -0.021, 65],
  [6.32, 0.08, -2.1, 169.1, 0.008, 0.014, -0.008, 59],
  [descentDuration, landing.x, landing.y, landing.z, landing.pitch, landing.yaw, 0, landing.fov],
]
export function descentFrame(time) {
  const end = stops.length - 1
  let i = 1
  while (i < end && time > stops[i][0]) i++
  const a = stops[i - 1],
    b = stops[i],
    p = stops[Math.max(0, i - 2)],
    q = stops[Math.min(end, i + 1)]
  const dt = b[0] - a[0],
    f = clamp((time - a[0]) / dt)
  return a.slice(1).map((v, j) => {
    const k = j + 1
    const m = i === 1 ? 0 : ((b[k] - p[k]) * dt) / (b[0] - p[0])
    const n = i === end ? 0 : ((q[k] - v) * dt) / (q[0] - a[0])
    return mix(v, b[k], smooth(f)) + f * (1 - f) * ((1 - f) * m - f * n)
  })
}

function ravine(view) {
  const g = new T.Group(),
    b = new Batch('山外峡谷'),
    rand = random(2911)
  b.lite = view.mobile
  const floor = (x, z) => {
    const d = z - 172
    const bank = Math.max(0, Math.abs(x - 1.8 * sin(0.135 * d)) - 2.4 - d * 0.043)
    return (
      -7.39 +
      1.76 * smooth(0.47 * bank) +
      bank * 0.18 +
      0.47 * sin(0.42 * x + 0.18 * d) +
      0.27 * sin(1.46 * d)
    )
  }
  b.grid(K.meadow, 0xb4b78c, 82, 102, (u, v) => {
    const x = (u - 0.5) * 115,
      z = 298 - v * 126.75
    return [x, floor(x, z), z, u, v]
  })
  for (const s of [-1, 1]) {
    for (const [x, z, h, r] of [
      [85, 281, 88, 36],
      [57, 245, 71, 27],
      [41, 203, 54, 24],
      [26, 179, 35, 14],
      [16, 198, 13, 7],
      [14, 170, 8, 6.4],
      [68, 161, 68, 33],
    ]) {
      for (let j = 0; j < 4; j++) {
        const X = s * (x + rand(-0.14, 0.31) * r),
          Z = z + rand(-0.51, 0.51) * r,
          H = h * (j ? rand(0.41, 0.94) : rand(0.89, 1.15)),
          R = r * (j ? rand(0.32, 0.78) : 1)
        crag(b, X, H, Z, R, R * 1.18, H + 15, 0.24, j ? 15 : 28, K.cliff, -s * 0.09)
        pine(b, X, H - 0.6, Z, rand(4.2, 8.6), rand(-3, 3), 0)
        if (j === 1 || j === 2) maple(b, X - s * R * 0.09, H - 0.87, Z, rand(4, 9), s * 0.91, 0, j % 2)
      }
    }
    for (let i = 0; i < 66; i++) {
      const z = rand(172, 226),
        x = s * rand(6.7, 22.1)
      const y = floor(x, z) - 0.5
      if (i % 3 === 2) pine(b, x, y, z, rand(4, 13), s * 1.14, 0)
      else maple(b, x, y, z, rand(4.6, 10.4), s * 0.9, 0, i % 3)
    }
    for (let i = 0; i < 108; i++) {
      const x = s * rand(2.7, 8.1),
        z = rand(172, 214),
        h = floor(x, z)
      if (i % 3) rock(b, x, h - 0.32, z, rand(0.31, 1.32), rand(0.34, 1.4), rand(0.4, 1.3), false, 7)
      else scrub(b, x, h, z, rand(0.42, 1.74), K.fern)
    }
  }
  // The near ridges slip across the view as the lens clears the clouds.
  for (const [x, z, h, r] of [
    [-61, 285, 111, 23],
    [65, 269, 103, 22],
    [-35, 248, 82, 12],
    [29, 240, 72, 11],
    [-79, 229, 91, 25],
    [88, 213, 86, 37],
  ]) {
    crag(b, x, h, z, r, r * 1.1, h + 15, 0.26, 28, K.cliff, -Math.sign(x) * 0.13)
    pine(b, x, h - 0.5, z, rand(5.2, 8.6), rand(-3, 3), 0)
    maple(b, x - Math.sign(x) * r * 0.16, h - 0.86, z + 1, rand(4, 7), 0.92, 0, 1)
  }
  b.finish(view.veil.materials, g)
  view.veil.scene.add(g)
  return g
}

// A pair of quick gold-white flight trails at a very different depth from
// the slower crane flock, each with a tapered, curved, time-delayed wake.
function comets(scene) {
  const objects = [0, 1, 2].map((i) => {
    const geo = new T.PlaneGeometry(1, 1, 48, 1)
    const material = new T.ShaderMaterial({
      side: T.DoubleSide,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      uniforms: { tint: { value: new T.Vector3(...(i === 1 ? [0.48, 0.85, 1] : [1, 0.87, 0.51])) } },
      vertexShader:
        'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `varying vec2 v;uniform vec3 tint;
       void main(){
         float h=abs(v.y-.5)*2.,d=1.-v.x;
         float bright=(.93*exp(-22.*h)+.39*exp(-6.*h))*pow(v.x,2.);
         float star=exp(-distance(vec2(19.*d,h),vec2(.87,0.))*3.);
         gl_FragColor=vec4(mix(tint,vec3(1.),star),(bright+1.43*star)*smoothstep(.0,.04,d));
       }`,
    })
    const mesh = new T.Mesh(geo, material)
    mesh.frustumCulled = false
    scene.add(mesh)
    return mesh
  })
  return (t) =>
    objects.forEach(({ geometry }, i) => {
      const pts = geometry.attributes.position
      const progress = ((t + 4.2 - i * 0.43) % 18.7) * 0.097
      for (let j = 0; j < pts.count; j++) {
        const u = geometry.attributes.uv.getX(j),
          s = progress - 0.117 * (1 - u)
        pts.setXYZ(
          j,
          -181 + 410 * s,
          151 + 37 * s + 18 * sin(s * 4.92) + i * 4.4 + 2.1 * (geometry.attributes.uv.getY(j) - 0.5),
          222 + i * 8 + 34 * sin(3.14 * s),
        )
      }
      pts.needsUpdate = true
    })
}

export function descentWorld(view) {
  const camera = view.camera,
    overlay = new T.Scene()
  const branches = thresholdMaple(overlay, view.u, view.mobile)
  const crags = ravine(view)
  const flock = new T.Group()
  view.veil.scene.add(flock)
  const cranes = Array.from({ length: 6 }, (_, i) =>
    crane({ scene: flock, materials: view.veil.materials }, 2.51 * i),
  )
  const lights = comets(overlay)
  let idle = 0
  function draw(time, t, reduce) {
    if (t < 0) idle = reduce ? 0 : time
    const airTime = idle + Math.max(t, 0)
    const [x, y, z, pitch, yaw, bank, fov] = descentFrame(t)
    const drift = (1 - smooth(t / 1.45)) * (reduce ? 0 : 1)
    const portrait = clamp((1.23 - camera.aspect) / 0.78)
    const angle = 55 + 13 * portrait
    const h = Math.tan((angle * Math.PI) / 360)
    const baseHeight = 2300 * h * Math.max(1.029, (camera.aspect / 1.777) * 1.027)
    const center = 0.5 + smooth((1.52 - camera.aspect) / 1.03) * 0.161
    // Keep the roof finial and the sun inside the frame on ultrawide screens.
    const lift = Math.max(0, 1 - 16 / 9 / camera.aspect) * 0.377
    view.post.framing.value.set(
      1 / (baseHeight * 1.777),
      1 / baseHeight,
      center,
      0.5 + 0.012 * portrait + lift,
    )
    camera.position.set(
      x + 0.14 * sin(airTime * 0.32) * drift,
      y + 0.082 * sin(airTime * 0.46) * drift,
      z + 0.23 * cos(airTime * 0.23) * drift,
    )
    camera.rotation.set(
      pitch + 0.003 * sin(airTime * 0.31) * drift,
      yaw + 0.003 * sin(airTime * 0.26) * drift,
      bank,
      'YXZ',
    )
    camera.fov = fov + portrait * (13 + 3 * smooth(t / 6)) + 0.27 * cos(airTime * 0.26) * drift
    camera.updateProjectionMatrix()
    view.post.speed.value = smooth((t - 0.91) / 2.29) * (1 - smooth((t - 4.23) / 1.84)) * 0.86
    view.post.approach.value = smooth((y + 4.33) / 12)
    crags.visible = true
    flock.visible = t < 2.76
    for (let i = 0; i < cranes.length; i++) {
      const a = airTime * 0.158 - 0.18 + i * 0.057,
        depth = 47 + 3.2 * i
      const side = i % 2 ? 1 : -1
      cranes[i](
        airTime,
        19 - 83 * sin(a) + side * i * 1.6,
        174.2 + 3.1 * cos(2.46 * a) + side * i * 0.84,
        390 - depth - 9 * sin(2 * a),
        1.15 - 0.24 * sin(a),
      )
    }
    branches(airTime, camera, t)
    lights(airTime)
    overlay.visible = t < 2.7
  }
  return {
    draw,
    finish() {
      crags.visible = flock.visible = false
      view.post.approach.value = 0
      view.post.speed.value = 0
    },
    foreground() {
      if (!overlay.visible) return
      const { renderer } = view
      renderer.autoClear = false
      renderer.clearDepth()
      renderer.render(overlay, camera)
      renderer.autoClear = true
    },
  }
}
