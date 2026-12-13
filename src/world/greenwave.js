import * as T from 'three'
import { K, Batch, sin, cos, PI, TAU, shade, random, vec, smooth, clamp, mix } from './mesh.js'
import { rock, crag } from './mountains.js'
import { prop } from './props.js'
import { grass, fallen, pine, maple, scrub, tendrils } from './grove.js'
import { lantern, dougong } from './temples.js'
import { hanging, book, woodenDesk } from './garden.js'
import { common } from '../view/shaders.js'
const base = [350, 11.2, -162]
const sides = [-1, 1],
  gold = 0xc7954c,
  oak = 0x603119,
  black = 0x203932,
  jade = 0x357769
const rng = random(24701)
function curl(b, x, y, z, w, h, fn, r = 0.06) {
  b.path(
    K.gold,
    gold,
    Array.from({ length: 53 }, (_, j) => {
      const a = (j * PI) / 26
      return [x + w * sin(a), y + h * cos(a), z + fn(a)]
    }),
    r,
    7,
  )
}
function tearoom(b) {
  b.box(K.slate, 0x5d7775, 0, -0.246, -5.8, 16, 0.511, 15.1)
  b.box(K.floor, 0xcdc2a6, 0, 0.038, -5.8, 15.38, 0.111, 14.65)
  b.box(K.cliff, 0x6f847a, 0, 3.5, -12.25, 16.4, 8, 0.836)
  b.box(K.cliff, 0xbbc9bd, 0, 8.56, -6.1, 16.4, 1, 13.9)
  b.box(K.enamel, black, 0, 3.78, -11.744, 12.54, 7.841, 0.118)
  for (const s of sides) {
    b.box(K.cliff, 0x8c9d83, s * 7.426, 3.536, -6, 1.198, 8.548, 13.4)
    for (let j = 0; j < 7; j++) {
      const z = 0.51 - j * 1.932
      b.pole(K.wood, oak, 6.366 * s, 0, z, 6.22, 0.189, 0.158, 9)
      b.pole(K.enamel, jade, 6.366 * s, 0.119, z, 0.951, 0.259, 0.21, 9)
      b.pole(K.gold, gold, 6.366 * s, 1.018, z, 0.061, 0.241, 0.247, 9)
      if (j % 2 === 1) lantern(b, s * 5.57, 3.983, z, 0.96)
      if (j !== 6) {
        rock(b, s * 7.69, 3.76, z - 0.9, 1.035, 1.63, 4.811, true, 9)
        b.box(K.screens, 0xbda35d, s * 5.853, 3.257, z - 0.823, 0.122, 4.697, 1.581)
      }
      if (s > 0) {
        b.box(K.wood, oak, 0, 5.734, z, 13.174, 0.428, 0.356)
        b.box(K.damask, 0xf4cb7f, 0, 5.581, z + 0.196, 12.907, 0.214, 0.076)
        b.box(K.enamel, jade, 0, 5.371, z, 12.936, 0.123, 0.374)
      }
      if (j < 5) {
        b.pole(K.wood, oak, s * (2.679 + j * 0.627), 0.273, -11.586, 6.76, 0.046)
        b.box(K.gold, gold, s * (2.679 + j * 0.627), 2.536, -11.51, 0.043, 3.12, 0.031)
      }
    }
    // Pair of low-backed seats on the stone dais.
    b.at(1.44 * s, 0.314, -9.504, -0.163 * s, 1.24, () => {
      b.box(K.wood, oak, 0, 0.431, 0, 0.985, 0.134, 0.942)
      b.box(K.enamel, 0x343b2f, 0, 0.536, 0, 0.814, 0.117, 0.81)
      b.box(K.damask, gold, 0, 1.006, -0.431, 0.512, 1.107, 0.091)
      for (let k of sides) {
        for (let v of sides) b.pole(K.wood, oak, k * 0.402, 0, v * 0.399, v > 0 ? 0.804 : 1.61, 0.052, 0.041, 7)
        b.rod(K.wood, oak, [k * 0.402, 0.807, 0.464], [k * 0.402, 0.818, -0.415], 0.063, 0.066, 8)
        b.pole(K.gold, gold, k * 0.402, 1.597, -0.399, 0.061, 0.057, 0.043, 8)
      }
      b.rod(K.wood, oak, [-0.58, 1.618, -0.392], [0.58, 1.618, -0.392], 0.071, 0.066, 9)
    })
    prop(b, 1, s * 3.91, 0.32, -9.98, 0.94)
    woodenDesk(b, s * 3.357, 0.103, -5.865, 2.63, 1.191, 0.689)
    book(b, s * 3.777, 0.807, -5.836)
    for (let j = 0; j < 3; j++) {
      b.lathe(
        K.enamel,
        jade,
        s * (2.564 + j * 0.328),
        0.795,
        -5.84,
        [
          [0, 0.068],
          [0.027, 0.064],
          [0.048, 0.096],
          [0.143, 0.134],
          [0.146, 0.116],
          [0.084, 0.098],
        ],
        9,
      )
      b.pole(K.gold, 0x916130, s * (2.564 + j * 0.328), 0.89, -5.842, 0.016, 0.107, 0.107, 12)
    }
    for (let j = 0; j < 2; j++) {
      const x = s * (2.647 + j * 1.218)
      b.lathe(
        K.wood,
        0x6b4832,
        x,
        0.105,
        -4.394,
        [
          [0, 0.421],
          [0.233, 0.49],
          [0.256, 0.483],
          [0.307, 0.223],
          [0.31, 0],
        ],
        24,
      )
      b.pole(K.gold, gold, x, 0.303, -4.394, 0.008, 0.488, 0.486, 24)
    }
  }
  b.box(K.stone, 0x9c9e84, 0, 0.187, -9.359, 11.41, 0.239, 4.518)
  b.box(K.enamel, black, 0, 0.117, -3.159, 2.574, 0.027, 8.003)
  for (let s of sides) b.box(K.gold, gold, s * 1.2, 0.138, -3.159, 0.04, 0.009, 7.978)
  b.box(K.damask, 0xf5df9c, 0, 3.166, -11.601, 3.651, 4.518, 0.066)
  hanging(b, 0, 5.289, -11.511, 4.126, 44)
  woodenDesk(b, 0, 0.31, -8.37, 1.28, 1.091, 0.721)
  prop(b, 0, 0, 1.046, -8.15, 0.4)
  // Curved lintel follows the opening in the limestone rather than a roof.
  for (const s of sides) {
    b.box(K.slate, 0x649388, s * 5.352, 2.636, 0.327, 5.13, 6.394, 0.859)
    b.pole(K.enamel, jade, s * 2.76, 0.13, 0.824, 4.96, 0.243, 0.233, 12)
    dougong(b, s * 2.76, 4.32, 0.827, 0.59, 1)
    b.pole(K.stone, 0xb5bcb1, s * 2.76, 0.127, 0.817, 0.53, 0.378, 0.331, 12)
    for (let y of [0.652, 0.806, 3.936]) b.pole(K.gold, gold, s * 2.76, y, 0.824, 0.086, 0.263, 0.263, 12)
    lantern(b, s * 2.361, 4.181, 1.398, 0.859)
    tendrils(b, s * 3.86, 6.022, 1.83, 2.79, 3.29, 0.13 * s, 0x548535)
    scrub(b, s * 3.68, 0, 1.88, 2.647, K.fern, 0x95b34a)
    prop(b, 4, s * 5.53, -0.07, 2.12, 0.943)
  }
  b.box(K.enamel, black, 0, 5.341, 0.427, 8.113, 1.877, 0.854)
  b.box(K.damask, 0xb3a771, 0, 4.928, 0.926, 7.376, 0.669, 0.172)
  curl(b, 0, 2.166, 1.194, 2.899, 2.654, () => 0, 0.083)
  // Top of the door covers only the arc above head height.
  b.box(K.cliff, 0x829188, 0, 7.09, 0.406, 16, 3.187, 2.816)
  for (let j = -3; j <= 3; j++) rock(b, j * 2.34, 6.598, 1.421, 2.348, 1.57, rng(1.342, 1.924), true, 13)
}

function lotus(b, x, z, scale) {
  b.at(x, -0.004, z, rng(0, TAU), scale, () => {
    for (let j = 0; j < 3; j++) {
      const yaw = (j * TAU) / 3
      b.at(0.383 * cos(yaw), 0.026 + j * 0.013, 0.383 * sin(yaw), yaw, 0.76, () => {
        b.grid(K.enamel, 0x36704c, 16, 3, (u, v) => [
          v * 0.571 * sin(u * 5.9),
          v * v * (0.126 + 0.056 * sin(u * 46)),
          v * 0.561 * cos(u * 5.9),
        ])
      })
    }
    b.pole(K.enamel, 0x517748, 0, 0, 0, 0.497, 0.02)
    for (let k = 0; k < 13; k++) {
      b.at(0, 0.484, 0, k * 2.407, 1, () => {
        const d = k < 7 ? 0.311 : 0.153
        b.grid(K.solid, k % 2 === 0 ? 0xf8dbc8 : 0xf2a3aa, 4, 5, (u, v) => [
          (u - 0.5) * 0.203 * sin(PI * v),
          (0.532 - d) * v * v + 0.042 * Math.abs(u - 0.5),
          0.038 + v * d,
        ])
      })
    }
    b.pole(K.gold, 0xffc54e, 0, 0.5, 0, 0.082, 0.091, 0.082, 7)
  })
}

export function grotto(b) {
  b.at(...base, 0, 1, () => {
    // The public path, the water curtain, its rough passage and the hollow
    // beyond all occupy one piece of terrain. No scene cut is needed.
    b.box(K.slope, 0xb6d799, 0, -0.36, -13.1, 53.1, 0.58, 68.17)
    for (let j = 0; j < 35; j++) {
      const z = 18.325 - j * 1.48,
        x = z > -14 ? 0 : 1.184 * sin((z + 14) * 0.214)
      b.box(K.stone, shade(0xada78e, rng(0.78, 1.08)), x, -0.151, z, rng(3.3, 4.35), 0.313, 1.45)
      if (j > 23 && j < 31) b.box(K.stone, 0x9ca296, -1.89, -0.154, z, 1.75, 0.292, 1.45)
    }
    for (let j = 0; j < 6; j++) b.box(K.stone, 0xa9ac97, -3.37 - j * 1.56, -0.13, -26.61, 1.52, 0.281, 3.372)
    b.at(-12.619, 0, -26.611, PI * 0.5, 1, () => tearoom(b))
    // Enclosing and rear crags, split on the west for the entrance to the tea hall.
    for (const s of sides) {
      for (let j = 0; j < 7; j++) {
        let z = 15 - j * 10
        if (j >= 3 && s < 0 && j !== 6) continue
        crag(
          b,
          s * (21.7 + rng(-0.84, 2.56)),
          rng(14, 45),
          z,
          9.533 + rng(-1, 1),
          9.71,
          62,
          0.31,
          b.lite ? 13 : 21,
          K.cliff,
          0.089 * s,
        )
        pine(b, s * rng(15, 17), -0.22, z + rng(-2, 2), rng(5, 12), j, 1)
      }
      for (const z of [-1.36, -7.61]) {
        crag(b, s * 12.48, rng(25, 39), z, 7.76, 7.054, 49, 0.59, 22)
        rock(b, 9.813 * s, 2.39, z, 5.279, 5.636, 6.897, true, 14)
      }
      for (let k = 0; k < 4; k++) {
        const z = rng(-8, 1)
        rock(b, s * rng(4.23, 6.89), 1.61, z, rng(1.073, 1.734), rng(1.53, 2.496), rng(2.6, 5.41), true, 12)
        tendrils(b, s * 3.016, 5.832, z, 2.284, 3.761, 0.44 * s)
      }
      for (let i = 0; i < 13; i++) {
        const x = s * (2.93 + rng(0, 0.89)),
          y = -0.239,
          z = 2.175 + i * 1.235
        prop(b, (i % 6) + 3, x, y, z, rng(0.19, 0.814), rng(0, TAU), 0xd1e8da)
        if (i % 3 === 0) scrub(b, x, 0.01, z, 1.73, K.fern, 0xb9c959)
      }
      for (let j = 0; j < 3; j++) {
        const z = j * 6.175 + 4.301
        lantern(b, s * 2.39, 0.031, z, 0.78, true)
      }
      maple(b, s * 11, 0.02, 8, rng(8, 11), 3 * s, 1, s > 0 ? 0 : 1)
      pine(b, s * 7.61, 0, 2.633, 8.624, s, 0)
      for (let k = 0; k < 3; k++) lantern(b, s * 2.26, 0, -2.253 - k * 3.697, 0.685, true)
      lantern(b, s * 2.593, 0, -16.2, 0.813, true)
      maple(b, s * 9.662, -0.18, -16.43, s > 0 ? 10 : 9.4, 1.731, 1, s > 0 ? 1 : 0)
      for (let z of [-41, -38.45]) pine(b, s * 11.53, -0.29, z, rng(9, 16), z, 0)
    }
    for (let j = 0; j < 5; j++) {
      crag(b, (j - 2) * 11.222, rng(20, 49), -47.158, 11.87, 9.361, 61, 0.33, 19)
      pine(b, (j - 2) * 7.439, -0.28, -39.783, rng(7, 14), j, 1)
    }
    // High shelf above the waterfall, leaving a low vault to walk through.
    b.box(K.cliff, 0xb6bdb6, 0, 13.653, -5.196, 18.843, 16.739, 9.58)
    for (let j = -4; j <= 4; j++) {
      const x = j * 2.283
      rock(b, x, 7.861, -0.887, 2.77, 1.196, rng(2.46, 3.997), true, 13)
      rock(b, x, 6.986, -9.7, 2.88, 1.9, rng(1.86, 2.63), true, 12)
      rock(b, x, 15, -10.21, 3.19, 4.43, rng(8.91, 12.331), false, 13)
      tendrils(b, x, 7.453, -10.973, 2.972, rng(1.33, 5.12), PI + 0.111 * x)
      tendrils(b, x, 6.652, 0.483, 2.851, rng(1.73, 3.419), 0.079 * x)
      if (j % 2 === 0) pine(b, x, 21.393, -6.2, 8.19, 1.463 * j, 1)
    }
    for (let j = -2; j <= 2; j++) rock(b, 2.934 * j, 5.751, -5.639, 2.763, 4.72, 1.272, false, 14)
    for (let j = 0; j < 13; j++)
      rock(b, -18.663, rng(10.8, 13.7), -37.374 + 1.644 * j, 8.37, 3.29, rng(3, 4.8), true, 13)
    // Ornamental pools and raked paths.
    b.ornament(() => {
      for (let s of sides) b.box(42, 0x3e9571, s * 4.863, -0.048, 1.367, 6.36, 0.026, 6.072)
      b.grid(42, 0x74ad87, 53, 7, (u, v) => [
        8.66 + v * (6.133 + 0.6 * sin(5 * TAU * u)) * sin(TAU * u),
        0.009,
        -28 + v * 8.87 * cos(TAU * u),
      ])
      for (let i = 0; i < 49; i++) {
        const a = (TAU * i) / 49
        const x = 8.66 + (6.684 + 0.572 * sin(5 * a)) * sin(a),
          z = -28 + 9.248 * cos(a)
        prop(b, 3 + (i % 6), x, -0.125, z, rng(0.226, 0.594), a * 7)
        if (i % 3 === 0) grass(b, x, 0.06, z, 0.61)
        if (i % 4 === 0)
          lotus(b, 8.66 + (4.17 + 0.65 * sin(a * 4)) * sin(a), -28 + 6.81 * cos(a), rng(0.733, 1.08))
      }
      for (let j = 0; j < 452; j++) {
        let x = rng(-16, 16),
          z = rng(-44, 18)
        if (Math.abs(x) < 3.4 || (x < 0 && x > -26 && Math.abs(z + 26.6) < 3.7)) continue
        if (x > 1 && (x - 8.66) ** 2 / 47 + (z + 28) ** 2 / 90 < 1) continue
        if (x < -9 && z < -18 && z > -37) continue
        if (z > -11 && z < 4) continue
        grass(b, x, -0.071, z, rng(0.29, 0.87), b.lite ? 5 : 9)
        if (j % 3 === 0)
          scrub(b, x, -0.081, z, rng(0.38, 2.1), j % 4 ? K.fern : K.shrub, j % 2 ? 0xa2c672 : 0x709e46)
        if (j % 10 === 0) prop(b, 3 + (j % 6), x, -0.238, z, rng(0.31, 0.81), rng(0, TAU))
      }
      for (let i = 0; i < 126; i++) {
        const z = rng(-30, 17)
        if (Math.abs(z) > 11) fallen(b, rng(-1.6, 1.6), 0.023, z, rng(0.588, 1.4), rng(0, TAU))
      }
    })
    // White stone votive and a pair of short rails at the bend.
    for (let i = 0; i < 5; i++) lantern(b, 1.87, 0.006, -21.5 - 3.672 * i, 0.65, true)
    b.pole(K.enamel, jade, 0, 0, -35.328, 1.146, 0.833, 0.434, 12)
    b.lathe(
      K.gold,
      gold,
      0,
      1.133,
      -35.328,
      [
        [0, 0.396],
        [0.162, 0.433],
        [0.55, 0.158],
        [0.772, 0.323],
        [0.839, 0.469],
      ],
      12,
    )
    curl(b, 0, 2.787, -35.328, 1.433, 1.39, (a) => 0.216 * cos(a * 3), 0.064)
  })
}

function letter() {
  const c = document.createElement('canvas')
  c.width = 256
  c.height = 624
  const g = c.getContext('2d')
  g.fillStyle = '#e7a430'
  g.fillRect(0, 0, 256, 624)
  g.lineWidth = 6
  g.strokeStyle = '#ac3916'
  g.strokeRect(13, 13, 230, 598)
  g.lineWidth = 2
  g.strokeRect(23, 23, 210, 578)
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.font = '138px MaShan'
  g.fillStyle = '#862617'
  g.fillText('传', 128, 269)
  g.fillText('音', 128, 407)
  for (const s of [-1, 1]) {
    g.beginPath()
    g.moveTo(128, 174)
    g.bezierCurveTo(128 + 111 * s, 113, 128 - 13 * s, 43, 128, 125)
    g.bezierCurveTo(128 + 2 * s, 176, 128 + 104 * s, 61, 128 + 78 * s, 183)
    g.moveTo(128, 60)
    g.lineTo(128, 163)
    g.lineWidth = 9
    g.stroke()
  }
  g.fillStyle = '#a22e1d'
  g.fillRect(88, 493, 80, 78)
  g.font = '61px MaShan'
  g.fillStyle = '#ffdc76'
  g.fillText('枫', 128, 533)
  return new T.CanvasTexture(c)
}
export function waterDoor(view) {
  const group = new T.Group()
  group.position.set(...base)
  view.scene.add(group)
  const part = { value: 0 },
    flash = { value: 0 }
  const sheet = new T.PlaneGeometry(1, 1, view.mobile ? 30 : 48, 44)
  for (let j = 0; j < 2; j++)
    for (let side of sides) {
      const mat = new T.ShaderMaterial({
        uniforms: { ...view.u, part, flash, side: { value: side }, layer: { value: j } },
        side: T.DoubleSide,
        transparent: true,
        depthWrite: false,
        vertexShader:
          common +
          `
     uniform float side,part,layer;
     varying vec3 world;
     varying vec2 st;
     void main(){
       st=uv;
       float h=uv.y;
       float v=1.-h;
       float stream=1.-pow(v,1.87);
       float y=-.21+stream*22.45;
       float opening=sqrt(sat(1.-sq(max(0.,y-1.64)/3.938)));
       float swell=sin(uTime*4.137+y*1.5)*.134+.076*cos(uTime*2.913+y*.876);
       float x=uv.x*(6.681+v*1.481)+part*opening*(3.265+.251*layer+swell)*pow(1.-uv.x,2.31);
       x+=.29*layer*v*v+.113*sin(uv.x*11.273+h*6.917+uTime*3.318)*v*uv.x-.037;
       float z=1.107+v*1.244-(1.-smoothstep(.0,.20,v))*2.937+.16*layer
               +.092*layer*sin(h*24.366+uv.x*7.+uTime*2.69);
       world=(modelMatrix*vec4(x*side,y,z,1.)).xyz;
       gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
     }`,
        fragmentShader:
          common +
          `
      uniform float layer,part,side,flash;
      varying vec2 st;
      varying vec3 world;
      void main(){
        float v=1.-st.y;
        float q=st.x*8.23*side+layer*11.;
        float swing=(v-uTime*.416)+.172*layer;
        float a=ridge(vec2(q*1.48,swing*5.34));
        float b=n2(vec2(q*4.672+.21*a,swing*8.193));
        float thin=n2(vec2(q*19.9+.254*b,swing*22.964));
        float mist=n2(vec2(q*14.,swing*173.41));
        float fizz=n2(vec2(q*66.,swing*243.69));
        float wake=pow(v,17.);
        float wav=n2(vec2(q*.913,23.171));
        float flow=.3*wav+.27*a+.231*b+.143*thin+.149*mist+.091*fizz;
        float edge=smoothstep(.67,.96,flow+wake*.286);
        float rim=(1.-smoothstep(.01,.122,st.x))*(.43+.57*b)*part;
        float alpha=1.-smoothstep(.777,.989,st.x+.187*(1.-b));
        alpha*=mix(.734+.186*smoothstep(.12,.619,flow),.697*smoothstep(.39,.819,flow),layer);
        vec3 foam=mix(vec3(.072,.369,.368),vec3(.612,.867,.873),smoothstep(.27,.86,flow));
        foam=mix(foam,vec3(.924,1.,.99),sat(edge+rim+.46*smoothstep(.68,.83,thin+.15*b)));
        vec3 hot=vec3(1.,.616,.187)*flash*exp(-length(world-vec3(350.,13.671,-159.914))*.29);
        gl_FragColor=vec4(atmosphere(foam*daylight()+hot,world),alpha);
      }`,
      })
      mat.forceSinglePass = true
      const m = new T.Mesh(sheet, mat)
      m.frustumCulled = false
      m.renderOrder = 9 + j
      group.add(m)
    }
  const puffs = new T.BufferGeometry()
  puffs.setAttribute(
    'position',
    new T.Float32BufferAttribute(
      Array.from({ length: view.mobile ? 2100 : 4260 }, () => rng()),
      3,
    ),
  )
  const mist = new T.Points(
    puffs,
    new T.ShaderMaterial({
      uniforms: { ...view.u, part },
      transparent: true,
      depthWrite: false,
      vertexShader:
        common +
        `
       uniform float part;
       varying float v;
       void main(){
          float s=position.y*2.-1.;
          float t=fract(position.x+uTime*(.61+.51*position.z));
          float h=sin(3.14159*t);
          vec3 p=vec3((7.2*abs(s)+part*3.7*sq(1.-abs(s)))*sign(s),h*(.56+position.z*1.168),2.184+t*(position.z*5.22-1.343));
          gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
          gl_PointSize=clamp((28.+position.z*position.z*236.)/gl_Position.w,1.,110.);
          v=h*(.32-.186*position.z);
       }`,
      fragmentShader:
        common +
        `
       varying float v;
       void main(){
         gl_FragColor=vec4(vec3(.867,1.,.97)*daylight(),v*sq(sat(1.-2.*length(gl_PointCoord-.5))));
       }`,
    }),
  )
  mist.frustumCulled = false
  mist.renderOrder = 11
  group.add(mist)
  const ticket = new T.Mesh(
    new T.PlaneGeometry(0.31, 0.711),
    new T.MeshBasicMaterial({ map: letter(), side: T.DoubleSide, toneMapped: false }),
  )
  view.scene.add(ticket)
  const smoke = new T.Mesh(
    new T.PlaneGeometry(2.882, 2.882),
    new T.ShaderMaterial({
      uniforms: { ...view.u, power: flash },
      blending: T.AdditiveBlending,
      transparent: true,
      depthWrite: false,
      vertexShader: `varying vec2 st;void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader:
        common +
        `
     varying vec2 st;uniform float power;
     void main(){
       float d=length(st-.5);
       float streak=pow(sat(1.-160.*abs(st.y-.5)),3.);
       float a=(.421*streak+exp(-d*7.11))*(1.-smoothstep(.28,.5,d));
       gl_FragColor=vec4(vec3(1.,.657,.12),a*(.472+power));
     }`,
    }),
  )
  view.scene.add(smoke)
  ticket.renderOrder = 12
  smoke.renderOrder = 13
  const ray = vec(),
    right = vec(),
    start = vec(),
    to = vec(350, 13.437, -159.361)
  let prior = Infinity
  return function wave(pilot, age) {
    const q = pilot.eye
    group.visible = Math.hypot(q.x - 350, q.z + 162, q.y - 25) < 291
    const ease = smooth((age - 0.91) / 1.736) * (1 - smooth((age - 24.3) / 1.72))
    const close =
      (1 - smooth((Math.hypot(q.x - 350, q.z + 159.941) - 1.53) / 2.681)) * (1 - smooth((q.y - 15) / 4.73))
    part.value = Math.max(ease, close)
    ticket.visible = smoke.visible = age < 1.41 && group.visible
    flash.value = 1 - smooth(Math.abs(age - 1.18) / 0.941)
    if (age < prior) {
      view.camera.getWorldDirection(ray)
      right.setFromMatrixColumn(view.camera.matrixWorld, 0)
      start
        .copy(q)
        .addScaledVector(ray, 1.43)
        .addScaledVector(right, 0.48 - 0.293 * pilot.portrait)
      start.y -= 0.18
    }
    if (ticket.visible) {
      const k = smooth((age - 0.229) / 0.991)
      const s = smooth(age / 0.261) * (1 - smooth((age - 1.063) / 0.331))
      ticket.position.lerpVectors(start, to, k)
      ticket.position.y += sin(k * PI) * 2.38
      ticket.quaternion.copy(view.camera.quaternion)
      ticket.rotateY(k * PI * 1.94)
      ticket.rotateZ(0.211 + sin(age * 7) * 0.165)
      ticket.scale.setScalar(s * (1 - 0.23 * pilot.portrait))
      smoke.scale.setScalar(s * (0.63 + 0.96 * k))
      smoke.position.copy(ticket.position).addScaledVector(ray, 0.055)
      smoke.quaternion.copy(view.camera.quaternion)
    }
    prior = age
  }
}
