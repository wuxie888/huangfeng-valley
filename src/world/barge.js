import * as T from 'three'
import { Batch, K, vec, random, shade, sin, cos, abs, PI, TAU, mix, clamp, smooth } from './mesh.js'
import { lantern, roof, board } from './temples.js'
import { traveller } from './disciples.js'
import { ferryFrame } from './convoy.js'
import { vertex, surface, common } from '../view/shaders.js'

const ink = 0x142f30,
  side = 0x994121,
  red = 0x86231b,
  gold = 0xe7aa4c,
  pale = 0xffdda1,
  teal = 0x196861,
  dark = 0x451f18
const sides = [-1, 1],
  U = (value) => ({ value })
const row = (n, fn) => Array.from({ length: n + 1 }, (_, j) => fn(j / n, j))
const width = (z) => 3.346 * (1 - 0.89 * (abs(z) / 12) ** (z < 0 ? 2.76 : 3.9))
const sheer = (z) => 1.94 * smooth((-z - 7.49) / 5.1) + 2.19 * smooth((z - 5.42) / 7.18)
const draft = (z) => 3.42 * (1 - 0.891 * (abs(z) / 12) ** 3.34)
function hull(b) {
  // A spoon bow and a transom swept up over the air. Horizontal strakes
  // and wraparound ribs follow the same curves as the deck.
  const stroke = (z, h, s, off = 0) => [
    s * (width(z) * (0.129 + 0.871 * Math.sqrt(Math.max(0, h))) + off),
    sheer(z) - (1 - h) * draft(z),
    z,
  ]
  const colors = [0x2c352e, 0x61321a, 0x9e5126, 0x8d371c, 0x632d1c, 0x246561, 0x113936, 0x903222]
  for (const s of sides) {
    for (let n = 0; n < 8; n++) {
      b.grid(n === 5 || n === 6 ? K.enamel : K.wood, colors[n], 56, 2, (u, v) =>
        stroke(-12 + 24 * u, (n + v) / 8, s),
      )
      const metal = n === 0 || n === 5 || n === 7
      b.path(
        metal ? K.gold : K.enamel,
        metal ? gold : dark,
        row(44, (u) => stroke(u * 24 - 12, n / 8, s, 0.018)),
        metal ? 0.071 : 0.033,
        6,
      )
    }
    for (let j = 1; j < 21; j++) {
      const z = -12 + j * 1.143
      b.path(
        K.wood,
        dark,
        row(9, (v) => stroke(z, v, s, 0.033)),
        0.066,
        6,
      )
      b.path(
        K.gold,
        gold,
        row(6, (v) => stroke(z, v * 0.481 + 0.47, s, 0.106)),
        0.022,
        5,
      )
      if (j % 2 === 0) {
        const a = stroke(z, 0.761, s, 0.156)
        b.rod(K.gold, gold, [a[0] - 0.16 * s, a[1], z], a, 0.264, 0.186, 8, true)
        b.rod(K.glow, 0x79ecba, a, [a[0] + 0.076 * s, a[1], z], 0.139, 0.067, 8, true)
      }
    }
    b.path(
      K.gold,
      gold,
      row(48, (u) => stroke(24 * u - 12, 1, s, 0.061)),
      0.123,
      8,
    )
    // Rails curve with the gunwales, with a second low green band below the handrail.
    for (const h of [0.16, 0.416, 0.934, 1.015]) {
      b.path(
        h === 1.015 ? K.gold : K.wood,
        h === 0.16 ? teal : h === 1.015 ? gold : side,
        row(55, (u) => [s * width(23.276 * u - 11.638), sheer(23.276 * u - 11.638) + h, 23.276 * u - 11.638]),
        h === 1.015 ? 0.023 : h === 0.16 ? 0.121 : 0.08,
        6,
      )
    }
    for (let i = 0; i <= 24; i++) {
      const z = i * 0.96 - 11.52,
        x = s * width(z),
        y = sheer(z)
      const high = i % 3 === 0
      b.pole(K.wood, red, x, y, z, high ? 1.34 : 1.01, high ? 0.086 : 0.049)
      b.pole(K.gold, gold, x, y + 0.86, z, 0.14, 0.115, 0.093, 8)
      if (high) {
        b.lathe(
          K.gold,
          gold,
          x,
          y + 1.25,
          z,
          [
            [0, 0.117],
            [0.061, 0.157],
            [0.169, 0.118],
            [0.287, 0.025],
            [0.303, 0],
          ],
          8,
        )
        lantern(b, s * (width(z) + 0.26), y + 0.049, z, 0.713)
      }
      if (i !== 24) {
        for (const d of [-1, 1]) {
          const p = (a) => [s * width(z + a), sheer(z + a), z + a]
          let a = p(0.47),
            v = p(d < 0 ? 0.05 : 0.904)
          b.rod(K.gold, 0xcf9d5d, [a[0], a[1] + 0.486, a[2]], [v[0], v[1] + 0.914, v[2]], 0.019, 0.018, 5)
        }
      }
    }
  }
  for (const s of sides)
    for (let j = 0; j < 24; j++) {
      const z = -11.52 + j * 0.96,
        x = s * width(z),
        y = sheer(z)
      b.pole(K.wood, 0x472018, x, y + 0.112, z, 0.108, 0.098, 0.093, 9)
      for (let h of [0.14, 0.519, 0.844, 1.056]) b.pole(K.gold, 0xb58d46, x, y + h, z, 0.04, 0.102, 0.102, 12)
      if (j % 3 === 1) {
        b.pole(K.enamel, 0x294b49, x, y + 0.51, z, 0.206, 0.138, 0.135, 12)
        b.pole(K.gold, 0xbc873a, x, y + 0.572, z, 0.061, 0.143, 0.14, 12)
      }
    }
  for (let j = 0; j < 16; j++) {
    b.grid(K.wood, shade(0x89502f, 0.92 + 0.063 * cos(j * 9.3)), 3, 52, (u, v) => {
      const z = 24 * v - 12
      return [width(z) * ((j + u) / 8 - 1), sheer(z) + 0.017, z, 2 + u, 2 + j + v * 0.613]
    })
    b.path(
      K.wood,
      dark,
      row(50, (v) => {
        const z = 24 * v - 12
        return [width(z) * (j / 8 - 1), sheer(z) + 0.022, z]
      }),
      0.009,
      5,
    )
  }
  b.path(
    K.enamel,
    ink,
    row(52, (u) => [0, sheer(u * 24 - 12) - draft(u * 24 - 12), u * 24 - 12]),
    0.425,
    9,
  )
  b.path(
    K.gold,
    gold,
    row(52, (u) => [0, sheer(u * 24 - 12) - draft(u * 24 - 12) - 0.302, u * 24 - 12]),
    0.144,
    8,
  )
  for (const s of sides) {
    // Raised keel and gilded cloud scrolls at bow and stern.
    const prow = [
      [0, sheer(11 * s) - 0.63, 11 * s, 0.479],
      [0, 2.14, 12.239 * s, 0.484],
      [0, 2.663, 12.86 * s, 0.348],
      [0, 3.41, 13.36 * s, 0.247],
      [0, 4.06, 13.55 * s, 0.142],
      [0, 4.47, 13.49 * s, 0.038],
    ]
    b.path(K.enamel, ink, prow, 0.16, 10)
    for (const d of sides)
      b.path(
        K.gold,
        gold,
        prow.map(([x, y, z, r]) => [d * r * 0.78, y + r * 0.53, z - s * r * 0.18, r * 0.12]),
        0.052,
        6,
      )
    b.path(
      K.gold,
      gold,
      prow.map(([x, y, z, r]) => [0, y + r * 0.78, z - s * r * 0.745, r * 0.113]),
      0.05,
      5,
    )
    b.rod(K.gold, gold, [0, 2.44, s * 12.67], [0, 2.44, s * 12.16], 0.37, 0.308, 12, true)
    b.rod(K.enamel, 0x13675f, [0, 2.44, s * 12.17], [0, 2.44, s * 12.101], 0.274, 0.232, 12, true)
    b.rod(K.glow, 0x52f0be, [0, 2.44, s * 12.11], [0, 2.44, s * 11.978], 0.193, 0.116, 7, true)
    for (const d of sides) {
      b.path(
        K.wood,
        red,
        prow.map(([x, y, z, r]) => [d * r * 0.72, y, z, r * 0.44]),
        0.122,
        8,
      )
      const r = stroke(10.61 * s, 0.726, d)
      b.path(
        K.gold,
        pale,
        [
          r,
          [d * 1.14, 1.81, 11.21 * s],
          [d * 1.06, 2.34, 12.12 * s],
          [d * 0.71, 2.84, 12.67 * s],
          [d * 0.41, 3.42, 13.12 * s],
        ],
        0.066,
        7,
      )
    }
    lantern(b, 0, 2.219, s * 12.609, 1.068)
  }
  for (const s of sides)
    for (let blade = 0; blade < 3; blade++) {
      // Swept vanes of enamel and beaten gold.
      const z = blade * 4 - 4
      const tip = (u, v) => {
        const k = sin(PI * u)
        return [
          s * (width(z) * 0.88 + u * (2.6 + blade * 0.36) + 0.39 * k * v),
          -1.05 + u * u * 2.8 + 0.184 * k + v * 0.96 * k,
          z + 6.47 * u + v * 2.9 * (k + 0.41 * (1 - u)),
        ]
      }
      b.grid(K.enamel, blade % 2 ? 0x1c7369 : ink, 13, 5, tip)
      for (const v of [0, 0.44, 1])
        b.path(
          v === 0.44 ? K.glow : K.gold,
          v === 0.44 ? 0xfdd789 : gold,
          row(17, (u) => tip(u, v)),
          v === 0.44 ? 0.038 : 0.078,
          6,
        )
    }
}
function cabin(b) {
  b.at(0, 0, 5.367, PI, 1, () => {
    b.box(K.wood, red, 0, 0.524, 0, 4.233, 1.01, 5.291)
    for (const s of sides) {
      for (let i = 0; i < 3; i++) {
        b.pole(K.wood, red, 2.02 * s, 0.651, (i - 1) * 2.32, 3.53, 0.134)
        b.pole(K.gold, gold, 2.02 * s, 1.075, (i - 1) * 2.32, 0.183, 0.183)
      }
      b.box(K.wood, dark, 1.92 * s, 2.533, 0, 0.223, 2.921, 4.81)
      b.box(K.screens, 0xffce89, 2.05 * s, 2.548, 0, 0.124, 1.971, 4.22)
      b.box(K.gold, gold, 0, 3.63, s * 2.44, 4.692, 0.136, 0.352)
      b.box(K.enamel, teal, 0, 3.835, s * 2.44, 4.892, 0.236, 0.352)
      b.box(K.wood, dark, 0, 2.233, s * 2.19, 3.98, 2.902, 0.226)
      b.box(K.screens, 0xffcc82, 0, 2.285, s * 2.314, 3.32, 1.977, 0.124)
      lantern(b, 2.416 * s, 3.786, 2.714, 0.835)
      lantern(b, 2.416 * s, 3.786, -2.714, 0.835)
    }
    roof(b, 4.067, 6.39, 6.52, 1.796, 0.923, 0.454, false, 1)
    board(b, 0, 3.51, 2.737, 1.752, 0)
    for (let j = 0; j < 6; j++)
      b.box(K.wood, 0x855035, 0, 0.09 * (j + 1), 4.216 - 0.348 * j, 2.231, 0.18 * (j + 1), 0.367)
  })
}

function silkMap() {
  const c = document.createElement('canvas')
  c.width = 1024
  c.height = 1280
  const g = c.getContext('2d')
  const paint = g.createLinearGradient(0, 0, 186, 1270)
  paint.addColorStop(0, '#d57928')
  paint.addColorStop(0.46, '#ffe7a7')
  paint.addColorStop(1, '#be5321')
  g.fillStyle = paint
  g.fillRect(0, 0, c.width, c.height)
  for (const [inset, w, tint] of [
    [10, 42, '#80271b'],
    [35, 8, '#e6ba63'],
    [64, 32, '#ad3523'],
    [88, 5, '#ffd983'],
    [105, 3, '#8b311b'],
  ]) {
    g.strokeStyle = tint
    g.lineWidth = w
    g.strokeRect(inset, inset, c.width - inset * 2, c.height - inset * 2)
  }
  g.translate(512, 640)
  g.strokeStyle = '#8e2519'
  for (const [r, w] of [
    [318, 13],
    [344, 5],
    [350, 2],
  ]) {
    g.beginPath()
    g.arc(0, 0, r, 0, TAU)
    g.lineWidth = w
    g.stroke()
  }
  // A seven-lobed maple leaf with gold veins is the valley's pennant.
  g.fillStyle = '#9c3017'
  g.beginPath()
  for (let j = -3; j <= 3; j++) {
    const a = j * 0.671,
      r = 276 - 16 * abs(j)
    for (const [t, d] of [
      [-0.337, 0.259],
      [-0.26, 0.54],
      [-0.2, 0.48],
      [-0.152, 0.782],
      [-0.091, 0.733],
      [0, 1],
      [0.108, 0.728],
      [0.14, 0.818],
      [0.19, 0.509],
      [0.252, 0.594],
      [0.337, 0.248],
    ]) {
      g.lineTo(r * d * sin(a + t), -r * d * cos(a + t))
    }
  }
  g.lineTo(19, 21)
  g.quadraticCurveTo(-9, 199, -83, 264)
  g.lineTo(-116, 254)
  g.quadraticCurveTo(-21, 146, -27, 18)
  g.closePath()
  g.fill()
  g.strokeStyle = '#e6a341'
  g.lineWidth = 5
  for (let j = -3; j <= 3; j++) {
    g.beginPath()
    g.moveTo(0, 0)
    g.lineTo(159 * sin(j * 0.671), -166 * cos(j * 0.671))
    g.stroke()
  }
  for (let s of sides) {
    g.save()
    g.scale(s, s)
    g.translate(0, -432)
    g.strokeStyle = '#9e3022'
    g.lineWidth = 8
    for (let d of sides) {
      g.save()
      g.scale(d, 1)
      g.beginPath()
      g.moveTo(0, -54)
      g.bezierCurveTo(87, -64, 53, 69, 261, 26)
      g.bezierCurveTo(379, -13, 259, -71, 216, -20)
      g.bezierCurveTo(203, -5, 241, 14, 264, -17)
      g.moveTo(51, -29)
      g.bezierCurveTo(151, -113, 162, 2, 139, -29)
      g.moveTo(0, -27)
      g.bezierCurveTo(80, 44, 146, 69, 242, 57)
      g.stroke()
      g.restore()
    }
    g.restore()
  }
  const map = new T.CanvasTexture(c)
  map.anisotropy = 4
  return map
}

function sails(root, b, view) {
  const paint = silkMap()
  const material = new T.ShaderMaterial({
    uniforms: { ...view.u, silk: U(paint) },
    side: T.DoubleSide,
    vertexShader: `
     varying vec2 at;
     varying vec3 p,n;
     uniform float uTime;
     void main(){
       vec3 pos=position;
       float wind=sin(3.14159*uv.x)*pow(abs(sin(3.14159*8.*uv.y)),.82);
       pos.z-=wind*(.102+.096*sin(2.114*uTime+uv.y*8.9)+.051*cos(2.5*uTime+uv.x*12.33));
       n=normalize(mat3(modelMatrix)*normal);
       p=(modelMatrix*vec4(pos,1.)).xyz;at=uv;
       gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
     }`,
    fragmentShader:
      common +
      `
     varying vec2 at;
     varying vec3 p,n;
     uniform sampler2D silk;
     void main(){
       float t=fract(8.*at.y);
       float crease=smoothstep(.0,.16,min(t,1.-t));
       float weather=.74+.36*ridge(at*vec2(14.,7.))+.125*n2(at*vec2(489.,712.));
       float sun=abs(dot(normalize(n),uSun));
       float light=sat(dot(normalize(cameraPosition-p),-uSun));
       vec3 color=texture2D(silk,at).rgb*weather;
       color*=.68+.199*crease+.11*sin(t*5.21);
       color*=palette(vec3(1.22,1.04,.87),vec3(1.24,.844,.38),vec3(.84,.72,.543));
       color+=vec3(1.,.644,.271)*(.134*sun+light*.25)*(.5+.4*crease);
       gl_FragColor=vec4(atmosphere(color,p),1.);
     }`,
  })
  for (const [z, y, h, w, ang, shift] of [
    [0.22, 4.26, 12.74, 10.24, 0.81, 0.65],
    [8.657, 5.29, 7.31, 5.96, -0.51, -0.39],
  ]) {
    const top = y + h + 1.404
    b.pole(K.wood, 0x6d341f, 0, 0.084, z, top, 0.18, 0.084, 12)
    for (const y0 of [0.32, 1.03, y, top - 0.682, top]) b.pole(K.gold, gold, 0, y0, z, 0.28, 0.197, 0.199)
    b.pole(K.glow, 0xffdaa1, 0, top + 0.284, z, 0.76, 0.128, 0.001, 9)
    for (const s of sides) {
      const anchor = (v) => [s * width(v), sheer(v) + 0.84, v]
      b.rod(K.wood, dark, anchor(z > 1 ? 9.31 : -5.39), [0, top - 0.83, z], 0.028, 0.023, 4)
      b.rod(K.wood, dark, anchor(z > 1 ? 6.71 : 1.278), [0, top - 0.61, z], 0.028, 0.023, 4)
    }
    const at = (u, v) => {
      const x = (u - 0.5) * w * (0.986 - 0.294 * v ** 3 + 0.171 * sin(PI * v)) + (v - 0.41) * shift
      const bulge = 1.42 * sin(u * PI) * (0.81 + 0.19 * sin(PI * v))
      return [
        x * cos(ang) - sin(ang) * bulge,
        y + h * v + 0.147 * h * (u - 0.5) * v + 0.52 * (u - 0.5) ** 2,
        z + sin(ang) * x - cos(ang) * bulge,
      ]
    }
    const geo = new T.PlaneGeometry(1, 1, 24, 48)
    for (let i = 0, p = geo.attributes.position; i < p.count; i++)
      p.setXYZ(i, ...at(p.getX(i) + 0.5, p.getY(i) + 0.5))
    geo.computeVertexNormals()
    root.add(new T.Mesh(geo, material))
    for (let j = 0; j <= 8; j++) {
      const r = j === 0 || j === 8 ? 0.088 : 0.039
      b.path(
        K.wood,
        0x633521,
        row(20, (u) => at(u, j / 8)),
        r,
        5,
      )
      b.rod(K.gold, gold, [0, y + (h * j) / 8, z], at(0.5, j / 8), 0.034, 0.034, 5)
      for (const s of [0, 1])
        if (j % 2 === 0) b.rod(K.wood, dark, at(s, j / 8), [s * 2.92 - 1.46, 1.31, z + 0.19], 0.016, 0.012, 4)
    }
    for (const s of [0, 1])
      b.path(
        K.gold,
        gold,
        row(19, (v) => at(s, v)),
        0.052,
        6,
      )
    // Red silk flies free of the masthead.
    for (let j = 0; j < 2; j++) {
      b.grid(K.banner, j ? 0xdd8c2e : 0x921012, 3, 18, (u, v) => [
        (u - 0.5) * 0.14 + 0.51 * sin(v * 4 + j),
        top - 0.6 + u * 0.51 - v * 0.74,
        z + v * (j ? 3.72 : 5.4),
        u,
        1 - v,
      ])
    }
  }
}

function wakes(root, view) {
  const clock = U(0),
    phase = U(0)
  for (const s of sides) {
    const m = new T.Mesh(
      new T.PlaneGeometry(1, 1, 34, 4),
      new T.ShaderMaterial({
        uniforms: { ...view.u, clock, phase, side: U(s) },
        transparent: true,
        depthWrite: false,
        side: T.DoubleSide,
        blending: T.AdditiveBlending,
        vertexShader: `
       uniform float clock,side,phase;
       varying vec2 at;
       varying vec3 p;
       void main(){
        float t=uv.x;
        p=vec3(side*(1.8+t*3.27+(uv.y-.5)*(2.+6.*t)),-1.31-.63*t+(.68+.31*uv.y)*t*sin(4.1*t-clock*1.4+side),7.+24.*t);
        p.y+=side*(uv.y-.5)+t*t*phase;
        at=uv;p=(modelMatrix*vec4(p,1.)).xyz;
        gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
       }`,
        fragmentShader:
          common +
          `
       varying vec2 at;
       varying vec3 p;
       void main(){
         float d=abs(at.y-.5)*2.;
         float dust=ridge(vec2(at.x*6.-uTime*2.64,at.y*17.17));
         float thin=(1.-d)*.231+exp(-27.*d)*.791+.263*dust*dust;
         float flow=(1.-smoothstep(.0,.98,at.x))*smoothstep(.0,.128,at.x);
         gl_FragColor=vec4(vec3(.55,.87,1.),flow*thin*(1.-d)*.841);
       }`,
      }),
    )
    m.frustumCulled = false
    m.renderOrder = 9
    m.material.forceSinglePass = true
    root.add(m)
  }
  return (t, pitch) => {
    clock.value = t
    phase.value = -pitch * 14
  }
}
export function barge(view) {
  const root = new T.Group(),
    body = new Batch('接引舟')
  root.name = '接引舟'
  hull(body)
  cabin(body)
  sails(root, body, view)
  // The ship carries no masonry. Reuse that sampler for the teak scan,
  // keeping the hall shader within the sixteen-sampler WebGL2 limit.
  const hall = new T.ShaderMaterial({
    uniforms: { ...view.u, brickTex: view.u.teakTex },
    defines: { HALL: 1, BARGE: 1 },
    vertexShader: vertex,
    fragmentShader: surface,
    side: T.DoubleSide,
  })
  body.finish({ hall }, root)
  for (const [i, [x, z, r]] of [
    [2.024, -6, -1.061],
    [-2.28, -5.25, 1.16],
    [-2.877, -1.43, -0.43],
    [2.5, 1.26, 0.7],
    [-2.674, 2.79, 1.22],
    [2.47, 3.73, -1.06],
  ].entries()) {
    const a = traveller(view, (i + 2) % 8, 0)
    a.rotation.y = r - 0.39
    a.position.set(x, 0.026, z)
    root.add(a)
  }
  // Only the boat and canvas sails take taps. The luminous wake can
  // extend over unrelated bridges or buildings in the distance.
  view.ferry = { root, pickable: root.children.filter((child) => child.isMesh) }
  const trail = wakes(root, view)
  view.scene.add(root)
  return (age) => {
    const { pitch, yaw, bank } = ferryFrame(age, root.position)
    root.rotation.set(pitch, yaw, bank, 'YXZ')
    trail(age, pitch)
    root.visible = root.position.distanceToSquared(view.camera.position) < 515 ** 2
  }
}
