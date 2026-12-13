import * as T from 'three'
import { Batch, K, sin, cos, TAU, PI, smooth, shade, clamp } from './mesh.js'

// Separate joint transforms keep feet on the shaded ground while the head
// raises, ears flick, or a rabbit pauses between short ballistic hops.
const bone = K.solid
const dark = 0x241d1b,
  cream = 0xf5ead3,
  chestnut = 0x9c562f
function oval(b, col, x, y, z, a, h, d, tilt = 0, n = 12) {
  b.grid(bone, col, n, n >> 1, (s, t) => {
    const u = TAU * s,
      v = PI * (t - 0.5)
    const r = cos(v),
      Y = h * sin(v),
      Z = d * r * cos(u)
    return [
      x + a * r * sin(u),
      y + Y * cos(tilt) - Z * sin(tilt),
      z + Z * cos(tilt) + Y * sin(tilt),
      s,
      t,
      shade(col, 0.863 + 0.145 * t),
    ]
  })
}
function joint(view, root, x, y, z, build) {
  const node = new T.Group(),
    b = new Batch('谷中走兽')
  build(b)
  b.finish(view.materials, node)
  root.add(node)
  node.position.set(x, y, z)
  return node
}
function shadow(root, w, d) {
  const m = new T.Mesh(
    new T.PlaneGeometry(w, d),
    new T.ShaderMaterial({
      vertexShader:
        'varying vec2 st;void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:
        'varying vec2 st;void main(){float l=max(0.,1.-2.*length(st-.5));gl_FragColor=vec4(.02,.046,.02,.49*l*l);}',
      transparent: true,
      depthWrite: false,
    }),
  )
  m.rotation.x = -PI * 0.5
  m.position.y = 0.039
  root.add(m)
  return m
}
function sika(view, root, x, z, dir, s, buck) {
  const wrapper = new T.Group()
  wrapper.position.set(x, -0.026, z)
  wrapper.rotation.y = dir
  wrapper.scale.setScalar(s)
  root.add(wrapper)
  shadow(wrapper, 1.88, 2.79)
  const coat = buck ? chestnut : 0xc77533
  const flank = joint(view, wrapper, 0, 0, 0, (b) => {
    const shape = [
      [-0.584, 0.89, 0.037, 0.069],
      [-0.531, 0.823, 0.124, 0.191],
      [-0.438, 0.807, 0.165, 0.244],
      [-0.31, 0.814, 0.189, 0.263],
      [-0.12, 0.806, 0.207, 0.247],
      [0.097, 0.801, 0.215, 0.238],
      [0.21, 0.822, 0.184, 0.219],
      [0.309, 0.848, 0.17, 0.216],
      [0.395, 0.844, 0.207, 0.251],
      [0.497, 0.849, 0.191, 0.249],
      [0.551, 0.841, 0.149, 0.226],
      [0.629, 0.862, 0.063, 0.127],
      [0.646, 0.866, 0, 0.013],
    ]
    b.grid(bone, coat, 32, shape.length - 1, (u, v, i, j) => {
      const [z, h, rx, ry] = shape[j],
        a = (u - 0.5) * TAU,
        elevation = cos(a)
      return [rx * sin(a), h + ry * elevation, z, u, z + 3, shade(coat, 1 - 0.23 * Math.max(0, elevation))]
    })
    oval(b, cream, 0, 0.808, 0.58, 0.169, 0.175, 0.14, -0.03)
    oval(b, 0x904023, 0, 0.921, 0.66, 0.077, 0.069, 0.145, -0.42)
    for (const side of [-1, 1]) {
      for (const k of [0, 1]) {
        const o = k ? 0.424 : -0.362,
          tx = side * (k ? 0.107 : 0.09),
          thick = k ? 0.105 : 0.086
        const forward = side * (k ? 0.123 : -0.087)
        const kneeZ = o + forward + (k ? 0.118 : 0)
        const footZ = o + forward - 0.026
        // Knee, pastern, fetlock and the short front of the hoof.
        oval(b, coat, tx, 0.758, o, thick, k ? 0.291 : 0.264, k ? 0.171 : 0.124, k ? -0.39 : 0.064, 14)
        b.rod(bone, shade(coat, 0.97), [tx, 0.657, o - 0.042], [tx, 0.362, kneeZ], thick * 0.754, 0.034, 10)
        oval(b, shade(coat, 0.907), tx, 0.372, kneeZ, 0.035, 0.043, 0.043)
        b.rod(bone, shade(coat, 0.681), [tx, 0.378, kneeZ], [tx, 0.113, footZ + 0.04], 0.026, 0.018, 9)
        b.rod(bone, shade(coat, 0.83), [tx, 0.128, footZ + 0.04], [tx, 0.054, footZ], 0.024, 0.021, 8)
        oval(b, 0x452d21, tx, 0.044, footZ - 0.024, 0.044, 0.042, 0.084, -0.24)
        const foot = shadow(wrapper, 0.33, 0.37)
        foot.position.x = tx
        foot.position.z = footZ
        foot.position.y = 0.01
      }
    }
  })
  const neck = joint(view, wrapper, 0, 0.85, -0.372, (b) => {
    b.grid(bone, coat, 20, 15, (u, v) => {
      const a = u * TAU,
        r = 0.092 + 0.094 * (1 - v) ** 2
      return [
        sin(a) * r,
        -0.082 + 0.629 * v,
        -0.391 * v + 0.055 * sin(v * PI) + cos(a) * r * 1.21,
        u,
        v,
        shade(coat, 0.76 + 0.147 * v + 0.107 * cos(a)),
      ]
    })
    oval(b, cream, 0, 0.258, -0.287, 0.063, 0.203, 0.051, -0.606, 12)
  })
  const head = joint(view, neck, 0, 0.493, -0.349, (b) => {
    oval(b, coat, 0, 0.029, -0.079, 0.111, 0.14, 0.162, -0.08, 16)
    oval(b, shade(coat, 0.957), 0, -0.021, -0.204, 0.078, 0.077, 0.155, -0.271, 16)
    oval(b, cream, 0, -0.087, -0.217, 0.065, 0.038, 0.142, -0.263, 12)
    oval(b, dark, 0, -0.052, -0.344, 0.058, 0.043, 0.041, 0, 10)
    for (const s of [-1, 1]) {
      oval(b, 0xecd9af, s * 0.089, 0.046, -0.134, 0.018, 0.033, 0.039, -0.12)
      oval(b, 0x231413, s * 0.096, 0.045, -0.14, 0.016, 0.022, 0.028, -0.11)
      oval(b, 0xffefc4, s * 0.111, 0.055, -0.157, 0.004, 0.005, 0.004, 0, 8)
      if (buck) {
        const horn = 0x997247
        b.path(
          bone,
          horn,
          [
            [s * 0.046, 0.141, -0.049, 0.027],
            [s * 0.106, 0.319, 0.041, 0.019],
            [s * 0.201, 0.477, 0.084, 0.016],
            [s * 0.233, 0.694, -0.008, 0.001],
          ],
          0.014,
          7,
        )
        b.path(
          bone,
          horn,
          [
            [s * 0.102, 0.303, 0.037, 0.014],
            [s * 0.131, 0.334, -0.078, 0.011],
            [s * 0.124, 0.4, -0.151, 0.001],
          ],
          0.011,
          6,
        )
        b.rod(bone, horn, [s * 0.187, 0.461, 0.081], [s * 0.148, 0.644, 0.164], 0.015, 0.001, 7)
      }
    }
  })
  const ears = [-1, 1].map((k) => {
    const m = joint(view, head, k * 0.063, 0.091, 0.002, (b) => {
      oval(b, coat, 0, 0.094, 0.018, 0.059, 0.146, 0.034, 0.117)
      oval(b, 0xdead92, 0, 0.094, -0.004, 0.044, 0.113, 0.021, 0.146)
    })
    m.rotation.z = -k * 1.032
    return m
  })
  return (t, p) => {
    const a = t * 0.742 + x
    const d = Math.hypot(p.x - 350 - x, p.z + 162 - z)
    const notice = 1 - smooth((d - 2.1) / 4.91)
    const look = smooth(0.37 + 0.883 * cos(a))
    neck.rotation.x = -1.629 * (1 - notice) * (1 - look) + 0.042 * cos(t * 3 + x)
    neck.rotation.y = sin(0.629 * t + x) * 0.196
    head.rotation.x = -0.108 + 0.056 * sin(3 * t + x)
    head.rotation.y = 0.314 * sin(a * 0.581) + 0.324 * notice
    flank.scale.x = 1 + 0.018 * sin(t * 2)
    ears.forEach(
      (e, i) => (e.rotation.x = 0.094 * sin(a + i) - 0.58 * smooth((sin(3.174 * t + x + i) - 0.82) / 0.171)),
    )
  }
}
function rabbit(view, root, x, z, yaw, s, light) {
  const col = light ? 0xf0e8d9 : 0xb9a081
  const wrapper = new T.Group()
  root.add(wrapper)
  wrapper.position.set(x, 0, z)
  wrapper.scale.setScalar(s)
  wrapper.rotation.y = yaw
  const sh = shadow(wrapper, 0.72, 1.07)
  const body = joint(view, wrapper, 0, 0, 0, (b) => {
    oval(b, col, 0, 0.157, 0.029, 0.116, 0.133, 0.198, -0.12, 14)
    oval(b, cream, 0, 0.16, 0.232, 0.064, 0.065, 0.062)
    for (let s of [-1, 1]) {
      oval(b, col, s * 0.072, 0.122, 0.103, 0.079, 0.118, 0.106, -0.51)
      oval(b, shade(col, 0.91), s * 0.078, 0.044, 0.044, 0.042, 0.04, 0.109, -0.03)
      oval(b, col, s * 0.049, 0.079, -0.091, 0.036, 0.073, 0.042)
      oval(b, col, s * 0.049, 0.028, -0.121, 0.034, 0.021, 0.061)
    }
  })
  const head = joint(view, body, 0, 0.226, -0.129, (b) => {
    oval(b, col, 0, 0.03, -0.033, 0.101, 0.103, 0.11, -0.21, 14)
    oval(b, cream, 0, 0.0, -0.09, 0.078, 0.053, 0.063)
    oval(b, 0xc38883, 0, 0.01, -0.155, 0.018, 0.014, 0.01)
    for (let k of [-1, 1]) {
      oval(b, 0x301414, k * 0.076, 0.042, -0.095, 0.018, 0.021, 0.016)
      oval(b, cream, k * 0.085, 0.049, -0.103, 0.006, 0.006, 0.006)
    }
  })
  const ears = [-1, 1].map((k) =>
    joint(view, head, k * 0.031, 0.089, 0.008, (b) => {
      oval(b, col, 0, 0.083, 0.0, 0.036, 0.126, 0.024, 0.047)
      oval(b, 0xd89786, 0, 0.089, -0.014, 0.025, 0.106, 0.014, 0.092)
    }),
  )
  return (t, p) => {
    const looping = (t + x * 5.24 + 108) % 12.872,
      reverse = looping > 6.436
    const age = reverse ? looping - 6.436 : looping
    const n = clamp(age / 0.519, 0, 4)
    const flight = n % 1,
      h = 4 * flight * (1 - flight)
    const walk = (reverse ? 4 - n : n) * 0.689
    wrapper.position.set(x - sin(yaw) * walk, 0, z - cos(yaw) * walk)
    wrapper.rotation.y = yaw + (reverse ? PI : 0) + PI * smooth((age - 5.414) / 1.022)
    body.position.y = 0.239 * h
    body.rotation.x = 0.132 * sin(flight * TAU)
    body.scale.y = 1 - 0.16 * Math.abs(sin(PI * flight * 2)) + 0.027 * sin(3.676 * t - z)
    sh.scale.x = 1 - 0.331 * h
    head.rotation.y = 0.396 * sin(t * 1.243 + x)
    head.rotation.x = -0.13 + 0.35 * cos(t * 1.736 + x) - 0.26 * cos(3 * t)
    ears.forEach((a, i) => {
      a.rotation.x = 0.221 + 0.661 * h + 0.183 * sin(i + t * 2.49 + x)
      a.rotation.z = (i === 1 ? 1 : -1) * (0.23 + 0.138 * sin(t * 3.239 + i + z))
    })
  }
}
export function wildlife(view) {
  const root = new T.Group()
  root.position.set(350, 11.169, -162)
  view.scene.add(root)
  const actions = [
    sika(view, root, -4.55, -21.71, -1.063, 1.12, true),
    sika(view, root, -6.764, -23.976, -1.573, 0.91, false),
    sika(view, root, 1.51, -31.11, -0.743, 0.809, false),
    rabbit(view, root, -4.28, -19.61, -1.377, 1.15, true),
    rabbit(view, root, 1.9, -21.22, 1.74, 1.037, false),
    rabbit(view, root, -3.689, -30.201, -1.798, 1, true),
  ]
  return (t, p) => {
    root.visible = Math.hypot(p.x - 350, p.z + 185.36, p.y - 12) < 53
    if (root.visible) for (let fn of actions) fn(t, p)
  }
}
