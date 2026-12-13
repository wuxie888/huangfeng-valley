import * as T from 'three'
import { wildlife } from './animals.js'
import { waterDoor } from './greenwave.js'
import { PI, TAU, vec, sin, cos, smooth, clamp, random, mix, Batch, K } from './mesh.js'
import { sealTexture } from './spirits.js'
import { common } from '../view/shaders.js'
const U = (value) => ({ value })
const rng = random(14627)
const planeVert = `varying vec2 st;void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`
function ward(view, stone, seal) {
  const span = stone ? 16.26 : 4.024
  const w = stone ? 6.0 : 2.94
  const material = new T.ShaderMaterial({
    uniforms: { ...view.u, seal: U(seal), power: U(0), red: U(+stone) },
    transparent: true,
    depthWrite: false,
    side: T.DoubleSide,
    vertexShader: planeVert,
    fragmentShader:
      common +
      `
      varying vec2 st;
      uniform float power,red;
      uniform sampler2D seal;
      void main(){
        vec2 q=st-.5;
        q.x*=mix(1.376,2.71,red);
        float d=length(q);
        float spin=uTime*(.152-.058*red);
        mat2 rot=mat2(cos(spin),sin(spin),-sin(spin),cos(spin));
        float ring=texture2D(seal,rot*q*1.11+.5).a*(1.-smoothstep(.404,.473,d));
        float line=ridge(vec2(st.x*29.,st.y*1.3-uTime*.81));
        float ripple=ridge(vec2(st.x*6.-uTime*.32,st.y*3.51));
        float pulse=fract(d*.82-.167*uTime);
        float opacity=.084+.24*ripple+.198*line+.17*pow(sat(line+.08),5.)+.082*pulse;
        float beam=exp(-8.*abs(st.y));
        float mask=smoothstep(.0,.11,st.x)*smoothstep(.0,.11,1.-st.x);
        mask*=1.-smoothstep(.47,.998,st.y);
        vec3 color=mix(vec3(.77,.946,.91),vec3(1.,.161,.069),red);
        color=mix(color,vec3(1.,.886,.561),ring);
        float a=power*(mask*(opacity+.57*beam)+ring*.71);
        gl_FragColor=vec4(color*(.96+.243*line+.21*beam),a);
      }`,
  })
  material.forceSinglePass = true
  const m = new T.Mesh(new T.PlaneGeometry(span, w), material)
  if (stone) m.position.set(-120, 9.104 + w * 0.5, -150.24)
  else m.position.set(-98, -12.45 + w * 0.5, -11.537)
  m.renderOrder = 11
  view.scene.add(m)
  return (eye, cut, time) => {
    let d = eye.distanceTo(m.position)
    const f =
      (1 - smooth((d - (stone ? 4.6 : 4.2)) / (stone ? 15 : 9))) *
      cut *
      smooth((eye.z - m.position.z - 0.278) / (stone ? 3.8 : 1.45))
    if (m.visible || f > 0) material.uniforms.power.value = f * (0.816 + 0.052 * sin(time * 1.412))
    m.visible = f > 0.001
  }
}

function flowerbed(view) {
  const blossoms = new T.Group(),
    b = new Batch('灵草回春')
  for (let j = 0; j < 7; j++) {
    b.at(0, 0, 0, (j * TAU) / 7, 1, () => {
      b.grid(K.glow, j % 2 ? 0xffc556 : 0xf19138, 3, 6, (u, v) => {
        const wx = 0.493 * sin(v * PI)
        return [wx * (u - 0.5), 0.37 * v * v + 0.171 * (2 * u - 1) ** 2 * v, 0.64 * v]
      })
    })
  }
  b.lathe(
    K.glow,
    0xfbe592,
    0,
    0,
    0,
    [
      [0, 0.101],
      [0.238, 0.132],
      [0.372, 0],
    ],
    8,
  )
  b.rod(K.enamel, 0x729653, [0, -0.93, 0], [0, 0, 0], 0.026, 0.019, 5)
  b.finish(view.materials, blossoms)
  const flower = blossoms.children[0],
    list = []
  const g = new T.InstancedMesh(flower.geometry, flower.material, 132)
  g.frustumCulled = false
  g.name = '灵草开花'
  for (const s of [-1, 1])
    for (const dist of [0, 1])
      for (let j = 0; j < 33; j++) {
        const x = -98 + s * rng(2.63, 10.32),
          z = -31.86 + dist * 10.53 + rng(0, 5.96)
        list.push([x, -11.276 + rng(-0.218, 0.22), z, rng(0.312, 0.674), rng(0, TAU), dist * 0.39 + rng(0, 1.71)])
      }
  view.scene.add(g)
  const o = new T.Object3D()
  const dots = new T.BufferGeometry()
  dots.setAttribute(
    'position',
    new T.Float32BufferAttribute(
      Array.from({ length: 4200 }, () => rng()),
      3,
    ),
  )
  const water = new T.LineSegments(
    new T.BufferGeometry(),
    new T.ShaderMaterial({
      uniforms: { age: U(0) },
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      vertexShader: `
      varying float fade;uniform float age;
      void main(){
        float b=mod(float(gl_VertexID),2.);
        float r=fract(age*.56+position.x);
        float side=position.y>.5?1.:-1.;
        vec3 p=vec3(-98.+side*(1.65+r*(3.8+12.47*abs(position.y-.5))),-11.72+(2.6+position.z*1.17)*sin(3.14159*r),-32.54+position.z*17.71);
        p+=b*vec3(.14*side,.089*cos(3.14159*r),.002);
        gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
        fade=(1.-.81*b)*smoothstep(.0,.76,age)*(1.-smoothstep(4.,5.7,age));
      }`,
      fragmentShader: `varying float fade;void main(){gl_FragColor=vec4(.519,1.,.897,fade);}`,
    }),
  )
  const seeds = dots.attributes.position.array
  for (let n = 0; n < seeds.length; n += 6) seeds.copyWithin(n + 3, n, n + 3)
  water.geometry = dots
  water.frustumCulled = false
  view.scene.add(water)
  let touched = false
  return (t, age, done, p) => {
    g.visible = (Number.isFinite(age) || done) && Math.hypot(p.x + 98, p.z + 24) < 144
    water.visible = age > 0 && age <= 5.72
    if (!g.visible) return
    water.material.uniforms.age.value = age
    if (touched && age > 8) return
    if (age < 8) touched = false
    let j = 0
    for (const [x, y, z, s, a, k] of list) {
      const f = smooth((age - k) / 2.56)
      o.position.set(x, y - 0.624 * (1 - f), z)
      o.rotation.set(0.31 * sin(a), a + f * 2.031, 0.23 * cos(a))
      o.scale.setScalar(s * (0.077 + 0.923 * f))
      o.updateMatrix()
      g.setMatrixAt(j++, o.matrix)
    }
    if (age >= 8) touched = true
    g.instanceMatrix.needsUpdate = true
  }
}

function circle(layer, map, x, y, z, size, baseColor) {
  const mat = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    side: T.DoubleSide,
    uniforms: { dial: U(map), tint: U(new T.Vector3(...baseColor)), level: U(0) },
    vertexShader: planeVert,
    fragmentShader: `
    varying vec2 st;
    uniform float level;
    uniform sampler2D dial;uniform vec3 tint;
    void main(){
      float r=length(st-.5);
      float v=texture2D(dial,st).a;
      float halo=exp(-36.*abs(r-.443))*.23;
      gl_FragColor=vec4(tint,level*(v+.32*halo));
    }`,
  })
  mat.forceSinglePass = true
  const m = new T.Mesh(new T.PlaneGeometry(size, size), mat)
  m.rotation.order = 'YXZ'
  m.rotation.x = -PI / 2
  m.position.set(x, y, z)
  m.renderOrder = 8
  m.visible = false
  layer.add(m)
  return (t, level, rise = 0, scale = 1) => {
    m.visible = level > 0.01
    if (!m.visible) return
    mat.uniforms.level.value = level
    m.rotation.y = t * 0.311
    m.position.y = y + rise
    m.scale.setScalar(scale)
  }
}
export function rituals(view, vault, record) {
  const parting = waterDoor(view),
    fauna = wildlife(view)
  const ring = sealTexture(0),
    rays = sealTexture(1)
  const hill = ward(view, true, ring),
    herbs = ward(view, false, rays)
  const swirls = flowerbed(view)
  const outside = circle(view.scene, ring, -120, 9.446, -155, 8.81, [1, 0.594, 0.264])
  const inside = circle(view.cavern, ring, 0, -211.54, -82, 12.31, [1, 0.493, 0.198])
  const open = circle(view.cavern, ring, 0, -208.24, -137.22, 6.36, [1, 0.753, 0.424])
  const jade = circle(view.cavern, ring, -49.363, -208.66, -53.5, 9.77, [0.213, 0.876, 1])
  const lotus = circle(view.cavern, rays, 49.625, -211.56, -53.36, 13.29, [0.52, 0.919, 1])
  const breathe = circle(view.scene, rays, -37, 3.653, -128, 9.76, [0.38, 1, 0.89])
  const star = circle(view.scene, ring, 68.492, 20.458, -171, 11, [0.46, 0.815, 1])
  const gift = circle(view.scene, ring, 293.25, -38.04, -34.54, 2.743, [1, 0.78, 0.348])
  const orb = new T.Mesh(
    new T.IcosahedronGeometry(0.173, 3),
    new T.ShaderMaterial({
      uniforms: view.u,
      vertexShader: `varying vec3 n;void main(){n=normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader:
        common +
        `
     varying vec3 n;void main(){
       float a=ridge(n.xy*6.+uTime*.31);
       float g=pow(1.-abs(n.z),3.);
       gl_FragColor=vec4(mix(vec3(.82,.176,.061),vec3(1.,.792,.24),a+g),1.);
     }`,
    }),
  )
  view.cavern.add(orb)
  const start = new Map()
  const age = (name, now) => (start.has(name) ? now - start.get(name) : Infinity)
  const pulse = (x, end = 5) => smooth(x / 0.7) * (1 - smooth((x - (end - 1.4)) / 1.4))
  function activate(name, pilot) {
    start.set(name, pilot.clock)
  }
  function isOpen(t) {
    return age('herbGate', t) < 17
  }
  return {
    activate,
    isOpen,
    draw(t, pilot) {
      let now = pilot.clock
      const since = (k) => age(k, now)
      const eye = pilot.eye
      fauna(t, eye)
      parting(pilot, since('wave'))
      const transit = since('transport'),
        water = since('water'),
        fire = since('fire')
      const dusk = 1 - smooth(since('herbGate') / 0.61)
      const garden = isOpen(now) ? dusk : 1
      const under = eye.y < -143
      if (!under) {
        const near = Math.hypot(eye.x + 120, eye.y - 11, eye.z + 155)
        const focus = 1 - smooth((near - 7) / 24)
        hill(eye, 1 - pulse(transit, 2.61), t)
        herbs(eye, garden, t)
        outside(t, 0.691 * focus + 0.91 * pulse(transit, 2.14), 1.81 * pulse(transit, 2.3))
        swirls(t, water, record.stamps.has('water'), eye)
        breathe(t, 1.05 * pulse(since('study'), 7.631), 0.462 + 0.463 * sin(t * 1.611), 1 + 0.16 * sin(t * 2.1))
        star(t, 0.797 * pulse(since('clock')), 1.346 + 0.913 * sin(t * 1.692))
        gift(t, pulse(since('gem')), 1.076 + 0.28 * sin(t * 2.916))
      } else {
        inside(t, 0.74 + pulse(transit, 3.47))
        const f = pulse(fire, 7.42)
        vault.heat.value = f
        open(t * 2, f * 0.97, f * (1.431 + sin(t * 1.61)), 1 + 0.2 * sin(t * 3.38))
        jade(t, 1.136 * pulse(since('pearl'), 7.4), 1 + sin(t * 3.382))
        const lull = since('lotus')
        vault.tide.value = smooth(lull / 3.75) * (1 - smooth((lull - 10.45) / 4.1))
        lotus(t, 0.135 * pulse(lull, 6.27), 0.015 + 0.024 * sin(t * 2.56), 0.85)
        orb.visible = fire > 1.371 && fire < 7.66
        if (orb.visible) {
          const g = smooth((fire - 1.371) / 1.818)
          const s = 1 - smooth((fire - 6.13) / 1.53)
          orb.position.set(0.014, -207.171 + 1.244 * g + sin(t * 2.479) * 0.24, -137.22 + 3.312 * g)
          orb.scale.setScalar(g * s * 1.73)
        }
      }
    },
    age,
  }
}
