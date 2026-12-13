import * as T from 'three'
import { Batch, K, PI, TAU, cos, sin, random, vec, clamp } from './mesh.js'
import { fallen } from './grove.js'
import { incense } from './incense.js'
import { instrument } from './instrument.js'
import { disciples, rider } from './disciples.js'
import { barge } from './barge.js'
import { arrivalRoute } from './convoy.js'
import { common } from '../view/shaders.js'

const rand = random(314)
export function sealTexture(ring) {
  const c = document.createElement('canvas')
  c.width = c.height = 1024
  const g = c.getContext('2d')
  g.translate(512, 512)
  g.strokeStyle = '#fff2b8'
  g.fillStyle = '#fff5c6'
  g.shadowBlur = 7
  g.shadowColor = '#ffdd81'
  function circle(r, w) {
    g.beginPath()
    g.arc(0, 0, r, 0, TAU)
    g.lineWidth = w
    g.stroke()
  }
  function repeat(n, fn) {
    g.save()
    for (let i = 0; i < n; i++) {
      fn(i)
      g.rotate(TAU / n)
    }
    g.restore()
  }
  function line(w, ...points) {
    g.beginPath()
    g.lineWidth = w
    for (let i = 0; i < points.length; i += 2) g.lineTo(points[i], points[i + 1])
    g.stroke()
  }
  if (ring === 0) {
    circle(470, 3)
    circle(445, 1.5)
    circle(381, 3)
    circle(369, 1.5)
    repeat(192, (i) => line(i % 4 ? 1.5 : 3, 0, -452, 0, i % 4 ? -458 : -468))
    repeat(16, (i) => {
      g.font = '37px MaShan'
      g.textAlign = 'center'
      g.textBaseline = 'middle'
      g.fillText('天地玄黄宇宙洪荒日月盈昃辰宿列张'[i], 0, -411)
      g.save()
      g.rotate(PI / 16)
      line(2, -8, -413, 0, -421, 8, -413, 0, -405, -8, -413)
      g.restore()
    })
  } else {
    circle(318, 2)
    circle(143, 2.5)
    circle(130, 1.8)
    repeat(8, (i) => {
      line(2, 0, -352, -238, -34, 0, 351, 238, -34, 0, -352)
      for (let k = 0; k < 3; k++) {
        const y = -274 + 16 * k
        if ((i >> k) & 1) {
          line(7, -29, y, -4, y)
          line(7, 4, y, 29, y)
        } else line(7, -29, y, 29, y)
      }
    })
    repeat(16, (i) => {
      line(2, 0, -185, 27, -94, 0, -49, -27, -94, 0, -185)
    })
    circle(44, 3)
    g.shadowBlur = 34
    circle(17, 8)
  }
  return new T.CanvasTexture(c)
}
export function formation(view) {
  const roots = []
  for (let i = 0; i < 2; i++) {
    const u = { ...view.u, dial: { value: sealTexture(i) }, radius: { value: 1 }, inner: { value: i } }
    const m = new T.Mesh(
      new T.PlaneGeometry(5.37, 5.37),
      new T.ShaderMaterial({
        uniforms: u,
        transparent: true,
        depthWrite: false,
        depthTest: true,
        vertexShader: `varying vec2 vUv;void main(){ vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
        fragmentShader:
          common +
          `
      varying vec2 vUv;
      uniform sampler2D dial;
      uniform float inner;
      void main(){
        float r=length(vUv-.5);
        vec4 t=texture2D(dial,vUv);
        float ripple=exp(-60.*abs(r-fract(uTime*.46)*.53))*(1.-smoothstep(.32,.47,r));
        float halo=exp(-30.*abs(r-.424));
        float disk=(1.-smoothstep(.39,.493,r))*(1.-inner);
        vec3 gold=vec3(1.,.838,.427);
        vec3 jade=palette(vec3(.078,.245,.236),vec3(.24,.12,.068),vec3(.042,.118,.163));
        float ink=t.a+.24*halo+.31*ripple;
        vec3 color=mix(jade,gold*1.35,smoothstep(.12,.83,ink));
        gl_FragColor=vec4(color,uSeal*sat(ink*1.22+disk*.26));
      }`,
      }),
    )
    m.position.set(0, 2.58, 10.7 + i * 0.012)
    m.renderOrder = 10 + i
    view.scene.add(m)
    roots.push(m)
  }
  return (t) => {
    roots.forEach((g, i) => {
      g.visible = view.u.uSeal.value > 0.001
      g.rotation.z = t * (i ? 0.121 : -0.081) + (1 - view.u.uSeal.value) * (i ? -1 : 0.6)
      g.scale.setScalar(1 + (1 - view.u.uSeal.value) ** 2 * 1.94)
    })
  }
}

// Folded, tumbling maple leaves. The breeze affects both rotation and drift.
function foliage(view) {
  const batch = new Batch('风中枫叶')
  fallen(batch, 0, 0, 0, 1.06)
  const store = new T.Group()
  batch.finish(view.materials, store)
  const leaves = new T.InstancedMesh(
    store.children[0].geometry,
    new T.ShaderMaterial({
      uniforms: view.u,
      side: T.DoubleSide,
      vertexShader: `attribute vec3 tint;varying vec3 color;varying vec3 world;
      void main(){
        color=tint*instanceColor;
        world=(instanceMatrix*vec4(position,1.)).xyz;
        gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
      }`,
      fragmentShader:
        common +
        `varying vec3 color;varying vec3 world;
        void main(){gl_FragColor=vec4(atmosphere(color*daylight(),world),1.); }`,
    }),
    326,
  )
  const seeds = []
  for (let i = 0; i < leaves.count; i++) {
    const n = i < 88 ? 0 : i < 181 ? 1 : i < 216 ? 2 : i < 285 ? 3 : 4
    const x =
      n === 0
        ? rand(-9, 7)
        : n === 1
          ? rand(-12, 9)
          : n === 3
            ? rand(-20, 5)
            : n === 4
              ? rand(-15, 11)
              : rand(-134, -81)
    const z =
      n === 0
        ? rand(-8, 6)
        : n === 1
          ? rand(8, 28)
          : n === 3
            ? rand(121, 147)
            : n === 4
              ? rand(44, 100)
              : rand(-54, -20)
    seeds.push({ x, z, n, r: rand(0.45, 1.12), y: rand(0, 1), a: rand(0, TAU), wind: rand(0.71, 1.42) })
    const tint = new T.Color().setRGB(rand(0.84, 1.34), rand(0.52, 1.45), 0.68)
    if (n === 3 || n === 4) {
      if (i % 4 !== 0) tint.g = tint.r * 2.34
      if (n === 3) seeds[i].r *= 1.21
    }
    leaves.setColorAt(i, tint)
  }
  leaves.frustumCulled = false
  view.scene.add(leaves)
  const temp = new T.Object3D()
  return (t) => {
    for (let i = 0; i < seeds.length; i++) {
      const { x, z, n, r, y, a, wind } = seeds[i]
      const f = (y + t * 0.085 * wind) % 1
      const phase = a + wind * t
      temp.position.set(
        x + 3.8 * f + 1.28 * sin(phase),
        8.76 - (n === 3 ? 15.32 : 11.26) * f + 0.28 * sin(phase * 2.1) - (n === 2 ? 13 : 0),
        z + cos(phase * 1.29),
      )
      temp.rotation.set(phase * 2.14, a + t * 1.61, 0.72 * sin(phase * 3.5))
      temp.scale.setScalar(r * clamp((1 - f) * 6) * clamp(f * 10))
      temp.updateMatrix()
      leaves.setMatrixAt(i, temp.matrix)
    }
    leaves.instanceMatrix.needsUpdate = true
  }
}
function motes(view) {
  const cloud = new T.BufferGeometry(),
    count = 1150
  const seeds = new Float32Array(3 * count)
  for (let i = 0; i < seeds.length; i++) seeds[i] = rand()
  cloud.setAttribute('position', new T.BufferAttribute(seeds, 3))
  const m = new T.Points(
    cloud,
    new T.ShaderMaterial({
      uniforms: view.u,
      transparent: true,
      blending: T.AdditiveBlending,
      depthWrite: false,
      vertexShader:
        common +
        `varying float opacity;
    void main(){
      vec3 w=position*44.+vec3(uTime*.37,sin(position.x*340.+uTime),-uTime*.18);
      w=mod(w-cameraPosition,44.)-22.;
      vec4 v=viewMatrix*vec4(w+cameraPosition,1.);
      gl_Position=projectionMatrix*v;
      gl_PointSize=clamp(48./-v.z,2.,8.);
      opacity=(1.-smoothstep(6.,21.,length(w)))*smoothstep(0.,1.7,-v.z)*(.39+.39*sin(103.*position.y+uTime*1.8));
    }`,
      fragmentShader: `varying float opacity;
    void main(){
      float f=1.-smoothstep(.014,.49,length(gl_PointCoord-.5));
      gl_FragColor=vec4(1.,.78,.36,opacity*f);
    }`,
    }),
  )
  m.renderOrder = 12
  m.frustumCulled = false
  view.scene.add(m)
}

export function crane(view, phase) {
  let group = new T.Group()
  let b = new Batch()
  const body = 0xeeeada,
    black = 0x223238
  b.lathe(
    K.solid,
    body,
    0,
    0,
    0,
    [
      [-0.14, 0.003],
      [-0.09, 0.132],
      [0.004, 0.185],
      [0.107, 0.13],
      [0.167, 0.002],
    ],
    9,
  )
  b.rod(K.solid, body, [0, 0, -0.02], [0, 0.054, -0.45], 0.14, 0.08)
  b.path(
    K.solid,
    black,
    [
      [0, 0.061, -0.4, 0.08],
      [0, 0.096, -0.61, 0.044],
      [0, 0.126, -0.82, 0.041],
      [0, 0.164, -0.92, 0.068],
    ],
    0.04,
  )
  b.rod(K.solid, 0xb62613, [0, 0.198, -0.91], [0, 0.209, -0.96], 0.041)
  b.rod(K.solid, 0xc3954b, [0, 0.155, -0.94], [0, 0.142, -1.21], 0.041, 0.001)
  b.rod(K.solid, body, [0, 0, 0.036], [0, 0.076, 0.45], 0.157, 0.018)
  for (let s of [-1, 1]) b.rod(K.solid, black, [0, -0.045, 0.17], [0.042 * s, -0.056, 0.862], 0.02, 0.008, 4)
  b.finish(view.materials, group)
  let wings = []
  for (let s of [-1, 1]) {
    const wing = new T.Group(),
      out = new T.Group()
    b.quad(K.solid, body, [0, 0, 0.21], [s * 0.55, 0.082, 0.26], [s * 0.535, 0.079, -0.23], [0, 0, -0.15])
    b.finish(view.materials, wing)
    out.position.set(s * 0.538, 0.08, 0)
    wing.add(out)
    b.quad(K.solid, body, [0, 0, 0.26], [s * 0.51, 0, 0.076], [s * 0.576, 0, -0.17], [-0.012 * s, 0, -0.23])
    for (let j = 0; j < 10; j++) {
      const r = j / 10
      const x = s * r * 0.56,
        z = -0.18 + 0.23 * (1 - r)
      b.quad(
        K.solid,
        black,
        [x, 0, z],
        [x + s * 0.08, 0, z],
        [x + s * (0.26 * r + 0.06), -0.049, 0.39 - 0.31 * r],
        [x + s * 0.22 * r, -0.05, 0.355 - 0.31 * r],
      )
    }
    b.finish(view.materials, out)
    group.add(wing)
    wings.push([s, wing, out])
  }
  view.scene.add(group)
  return (t, x, y, z, a) => {
    group.position.set(x, y, z)
    group.rotation.set(0.043 * sin(t), a, 0.071 * sin(t * 0.56))
    const flap = t * 3.95 + phase
    const stroke = 0.12 + 0.81 * clamp(0.53 + sin(t * 0.74 + phase) * 1.2)
    for (const [s, wing, out] of wings) {
      wing.rotation.z = s * (0.08 + sin(flap) * stroke)
      out.rotation.z = s * (-0.2 + sin(flap - 1.06) * 0.59 * stroke)
    }
  }
}
function cranes(view) {
  const birds = Array.from({ length: 7 }, (_, i) => crane(view, i * 1.41))
  return (t) => {
    for (let i = 0; i < birds.length; i++) {
      const n = i % 4,
        s = n % 2 === 0 ? -1 : 1
      let angle = t * (i < 4 ? 0.139 : 0.112) - 0.87 - 0.077 * n + (i < 4 ? 0 : PI)
      let x = 16 + 63 * sin(angle),
        z = -58 + 35 * cos(angle),
        y = 18 + 6.4 * sin(angle * 1.86 + 0.25)
      const yaw = Math.atan2(-63 * cos(angle), 35 * sin(angle))
      x += cos(yaw) * s * n * 1.72
      z -= sin(yaw) * s * n * 1.72
      birds[i](t, x, y + sin(t * 1.21 + n) * 0.426, z, yaw)
    }
  }
}

export function spirits(view) {
  const leaves = foliage(view),
    birds = cranes(view),
    seal = formation(view)
  motes(view)
  lanternLight(view)
  incense(view)
  const ship = barge(view)
  const fly = skyVisitors(view),
    stroll = disciples(view),
    orrery = instrument(view, sealTexture(0))
  return (t, pilot) => {
    leaves(t)
    birds(t)
    seal(t)
    ship(pilot.sailClock)
    fly(t, pilot)
    stroll(t)
    orrery(t)
  }
}

function lanternLight(view) {
  const lights = view.land.userData.lights
  if (!lights?.length) return
  const geo = new T.BufferGeometry()
  geo.setAttribute(
    'position',
    new T.Float32BufferAttribute(
      lights.flatMap((p) => p.slice(0, 3)),
      3,
    ),
  )
  geo.setAttribute(
    'radius',
    new T.Float32BufferAttribute(
      lights.map((p) => p[3]),
      1,
    ),
  )
  const glow = new T.Points(
    geo,
    new T.ShaderMaterial({
      uniforms: { ...view.u, size: { value: 1 } },
      transparent: true,
      blending: T.AdditiveBlending,
      depthWrite: false,
      vertexShader: `attribute float radius;uniform float size,uTime,uDusk,uNight;
      varying float brightness;
      void main(){
        vec4 eye=modelViewMatrix*vec4(position,1.);
        eye.xyz-=normalize(eye.xyz)*radius*1.34;
        gl_Position=projectionMatrix*eye;
        gl_PointSize=clamp(size*(2.11+1.37*uNight+.74*uDusk)*projectionMatrix[1][1]*radius/-eye.z,3.,350.);
        brightness=(.177+.123*uDusk+.217*uNight)*(.96+.04*sin(uTime*2.8+position.x));
      }`,
      fragmentShader: `varying float brightness;
      void main(){
        float a=length(gl_PointCoord-.5);
        float k=pow(max(0.,1.-2.*a),2.)+.42*exp(-21.*a);
        gl_FragColor=vec4(1.,.532,.13,k*brightness);
      }`,
    }),
  )
  glow.renderOrder = 8
  glow.onBeforeRender = (renderer) => {
    glow.material.uniforms.size.value = renderer.domElement.height
  }
  view.scene.add(glow)
}

// Flights over the gorge and through the entrance, with individual curved vapour trails.
function skyVisitors(view) {
  const objects = []
  const curves = [
    [
      [-156, 48, -135],
      [-89, 39, -126],
      [-54, 22, -120],
      [3, 21, -118],
      [41, 25, -117],
      [81, 42, -115],
      [131, 73, -150],
      [211, 105, -174],
    ],
    [
      [185, 64, -66],
      [111, 42, -80],
      [51, 31, -91],
      [12, 18, -97],
      [-23, 12, -85],
      [-51, 17, -54],
      [-92, 29, -22],
      [-145, 58, -3],
    ],
  ]
  for (let i = 0; i < 7; i++) {
    const curve =
      i >= 5
        ? arrivalRoute(i - 5)
        : new T.CatmullRomCurve3(curves[i % 2].map(([x, y, z]) => vec(x, y + 1.55 * i, z + i * 2.35)))
    const body = rider(view, i)
    const geo = new T.PlaneGeometry(1, 1, 22, 1)
    const uniform = { value: 0 }
    const m = new T.Mesh(
      geo,
      new T.ShaderMaterial({
        uniforms: { fade: uniform },
        vertexShader: `varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
        fragmentShader: `varying vec2 vUv;uniform float fade;void main(){
        vec3 tint=mix(vec3(.373,.871,.719),vec3(1.,.946,.652),1.-vUv.x);
        float falloff=abs(vUv.y-.5)*2.;
        float core=pow(max(0.,1.-falloff),3.);
        gl_FragColor=vec4(tint,pow(1.-vUv.x,1.4)*(.22*(1.-falloff)+.895*core)*fade);
      }`,
        side: T.DoubleSide,
        depthWrite: false,
        transparent: true,
        blending: T.AdditiveBlending,
      }),
    )
    m.frustumCulled = false
    m.renderOrder = 9
    view.scene.add(body, m)
    objects.push({ body, curve, m, uniform })
  }
  let q = vec(),
    next = vec()
  let arrival = -1000
  const tangent = vec(),
    side = vec()
  return (t, pilot) => {
    if (pilot.phase === 'gate' || pilot.phase === 'reveal') arrival = t
    else if (pilot.phase === 'walk') arrival = t - pilot.age
    objects.forEach(({ body, curve, m, uniform }, i) => {
      const pass = i >= 5
      const age = ['gate', 'reveal'].includes(pilot.phase) ? -1 : ((t - arrival) % 36) - 0.493 * (i - 5)
      const f = pass ? age / 16.91 : (t * 0.043 + 1.576 - i * 0.038 + (i % 2 ? 0.62 : 0)) % 1.55
      body.visible = m.visible = f > 0 && f < 1
      if (!body.visible) return
      if (pass) curve.getPointAt(f, body.position)
      else curve.getPoint(f, body.position)
      if (pass) curve.getPointAt(clamp(f + 0.004), next)
      else curve.getPoint(clamp(f + 0.005), next)
      body.rotation.y = Math.atan2(body.position.x - next.x, body.position.z - next.z)
      tangent.subVectors(next, body.position).normalize()
      body.rotation.order = 'YXZ'
      body.rotation.x = Math.asin(tangent.y) * 0.47
      body.rotation.z = 0.092 * sin(t * 1.5 + i * 0.39)
      body.scale.setScalar(clamp(f / 0.052) * clamp((1 - f) / 0.082))
      const pos = m.geometry.attributes.position
      uniform.value = clamp(f / 0.14) * clamp((1 - f) / 0.15)
      for (let j = 0; j < 23; j++) {
        if (pass) curve.getPointAt(clamp(f - (0.042 * j) / 22), q)
        else curve.getPoint(clamp(f - (0.068 * j) / 22), q)
        const r = (pass ? 0.278 : 0.176) + 0.009 * j
        side.subVectors(view.camera.position, q).cross(tangent).normalize().multiplyScalar(r)
        pos.setXYZ(j, q.x + side.x, q.y + side.y, q.z + side.z)
        pos.setXYZ(j + 23, q.x - side.x, q.y - side.y, q.z - side.z)
      }
      pos.needsUpdate = true
    })
  }
}
