import * as T from 'three'
import { noise, vacant, waterLevel, landHeight } from './terrain.js'
import { random, clamp, smooth, sin, cos, TAU, mix, vec } from './mesh.js'
import { common, shadow } from '../view/shaders.js'

// Each tree instance shares a branching structure with independently lit tufts.
// Crown positions live in world space, so they retain parallax even from directly above.
const vertex = /* glsl */ `
attribute vec4 place;
attribute vec4 tones;
attribute vec4 tuft;
varying vec3 vTint,vWorld;
varying vec2 st;
flat varying float branch;
varying float distanceToEye;
uniform float uTime;
void main(){
 float angle=tones.w;
 float c=cos(angle),s=sin(angle);
 vec3 q=position;
 q.xz=mat2(c,s,-s,c)*q.xz;
 vec3 p=place.xyz+place.w*q;
 float wind=sin(uTime*.925+p.x*.19+p.z*.248+q.y)*.061+.062*sin(uTime*1.335+p.z*.21);
 p.x+=wind*q.y*q.y;
 vec3 right=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]);
 vec3 up=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]);
 float d=distance(cameraPosition,p);
 if(tuft.x>0.){
   float l=tuft.x*place.w;
   p+=l*((uv.x-.5)*right+(uv.y-.5)*up*tuft.y);
 }else{
   vec3 edge=normalize(vec3(right.x,.0001,right.z));
   p+=place.w*tuft.x*(uv.x-.5)*edge;
 }
 vWorld=p;
 st=uv;
 branch=tuft.z;
 distanceToEye=d;
 float height=mix(.54,1.18,smoothstep(.155,.964,q.y));
 float rim=dot(vec2(-.834,-.542),q.xz);
 vTint=tones.rgb*(height+.87*rim)*tuft.w;
 gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
}`
const fragment =
  common +
  shadow +
  /* glsl */ `
uniform sampler2D tuftsTex;
varying vec3 vTint,vWorld;
varying vec2 st;
flat varying float branch;
varying float distanceToEye;
void main(){
 vec3 p=vWorld;
 float d=distanceToEye;
 float a=1.;
 vec3 color;
 if(branch<0.) color=vec3(.24,.15,.089)*(.6+.35*st.y);
 else{
  vec2 uv=.5*(vec2(mod(branch,2.),1.-floor(branch*.5))+st);
  vec4 leaves=texture2D(tuftsTex,uv);
  float cut=.477-.219*smoothstep(36.,235.,d);
  a=smoothstep(cut-.081,cut+.18,leaves.a);
  #ifdef ALPHA_TO_COVERAGE
   if(a<.06)discard;
  #else
   if(a<.39)discard;
  #endif
  float tips=.56*st.y+.527;
  float brightness=leaves.r / max(.52,leaves.a);
  color=vTint*(.022+brightness*1.41)*tips;
  color*=.73+.497*n2(p.xy*2.7+p.z*.039);
  color=mix(color,vec3(.21,.128,.089),smoothstep(.3,.94,leaves.g)*.92);
 }
 vec3 ambient=palette(vec3(.398,.469,.551),vec3(.443,.393,.414),vec3(.117,.211,.30));
 float warm=pow(sat(dot(normalize(p-cameraPosition),uSun)),4.);
 vec3 key=palette(vec3(.83,.697,.47),vec3(.954,.487,.193),vec3(.231,.315,.36));
 float light=shadows(p,vec3(0.,1.,0.),.68);
 float slope=.69+.49*n2(p.xz*.05);
 vec3 col=color*(ambient+key*(.73+.34*warm)*(.27+.73*light)*slope);
 col+=vec3(.013,.025,.029)*(1.-uNight);
 gl_FragColor=vec4(atmosphere(col,p),a);
}`

function pattern(i) {
  const rng = random(i + 137),
    pin = i >= 3
  const pos = [],
    coords = [],
    tufts = [],
    idx = []
  function strip(p, q, x, y, id, shade) {
    const h = pos.length / 3
    pos.push(...p, ...p, ...q, ...q)
    coords.push(0, 0, 1, 0, 1, 1, 0, 1)
    for (let n = 0; n < 4; n++) tufts.push(id < 0 && n >= 2 ? y : x, y, id, shade)
    idx.push(h, h + 1, h + 2, h, h + 2, h + 3)
  }
  const drift = rng(-0.108, 0.156),
    tip = [drift, 0.96, 0],
    neck = [-0.036, 0.34, 0.024]
  strip([0, -0.32, 0], neck, -0.052, -0.031, -1, 1)
  strip(neck, tip, -0.031, -0.006, -1, 1)
  const count = pin ? 12 : 11
  for (let j = 0; j < count; j++) {
    const t = j / (count - 1),
      a = TAU * rng(-0.034, 0.034) + j * 2.4
    const width = pin ? 0.062 + 0.225 * (1 - t) : rng(0.183, 0.327) * (1 - t * t * 0.84)
    const v = pin ? 0.396 + t * 0.593 : 0.441 + 0.457 * t
    const x = mix(neck[0], tip[0], (v - 0.34) / 0.62),
      k = width * (pin ? 0.63 : 0.77)
    const p = [x + k * cos(a), v + rng(-0.039, 0.033), k * sin(a)]
    if (j < 3) strip([x - 0.027, v - (pin ? 0.048 : 0.147), 0.015], p, -0.018, -0.0021, -1, 1)
    const w = pin ? 0.18 + 0.395 * (1 - t) : rng(0.489, 0.705) * (1 - 0.23 * t)
    strip(
      p,
      p,
      w,
      pin ? 0.58 + 0.36 * t : rng(0.701, 0.95),
      Math.floor(rng(0, 2)) + (pin ? 2 : 0),
      rng(0.768, 1.206),
    )
  }
  const g = new T.InstancedBufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  g.setAttribute('tuft', new T.Float32BufferAttribute(tufts, 4))
  g.setAttribute('uv', new T.Float32BufferAttribute(coords, 2))
  g.setIndex(idx)
  return g
}
const ferns = [
  [0.157, 0.291, 0.19],
  [0.264, 0.332, 0.124],
  [0.157, 0.225, 0.126],
  [0.258, 0.324, 0.184],
]
const ochre = [
  [0.925, 0.529, 0.074],
  [1, 0.676, 0.103],
  [0.953, 0.737, 0.174],
  [0.815, 0.408, 0.074],
  [1, 0.846, 0.275],
]
const red = [
  [0.787, 0.19, 0.055],
  [0.662, 0.124, 0.044],
  [0.924, 0.352, 0.072],
]
export function forest(view) {
  const { u, scene, mobile } = view
  const samples = 1024
  const contact = new Uint8Array(samples * samples)
  const texture = new T.DataTexture(contact, samples, samples, T.RedFormat)
  texture.minFilter = texture.magFilter = T.LinearFilter
  texture.needsUpdate = true
  u.woodShadow.value = texture
  const rand = random(35132)
  const buckets = Array.from({ length: 5 }, () => ({ p: [], c: [] }))
  let total = 0
  function tree(x, y, z, h, evergreen, color) {
    const a = buckets[(evergreen ? 3 : 0) + Math.floor(rand(0, evergreen ? 2 : 3))]
    a.p.push(x, y, z, h)
    const light = rand(0.683, 0.986)
    a.c.push(light * color[0], light * color[1], light * color[2], rand(0, TAU))
    const tx = x + 512 + h * 0.34,
      tz = z + 592 + h * 0.197,
      side = h * (evergreen ? 0.515 : 0.64)
    for (let j = Math.max(0, Math.floor(tz - side)); j <= Math.min(1023, tz + side); j++)
      for (let i = Math.max(0, Math.floor(tx - side)); i <= Math.min(1023, tx + side); i++) {
        const alpha = clamp(1 - ((i - tx) ** 2 + (j - tz) ** 2) / (side * side))
        const q = j * samples + i
        contact[q] = Math.min(255, contact[q] + (255 - contact[q]) * alpha * 0.91)
      }
    total++
  }
  for (let zone = 0; zone < 3; zone++) {
    const radius = [245, 463, 735][zone],
      inner = [0, 245, 463][zone]
    const step = [3.22, 4.98, 8.36][zone]
    for (let l = -radius; l < radius; l += step)
      for (let m = -radius; m < radius; m += step) {
        const x = l + rand(-0.47, 0.47) * step,
          z = m + rand(-0.47, 0.47) * step - 80
        const r = Math.hypot(x, z + 80)
        if (r > radius || r <= inner || !vacant(x, z, 1.57)) continue
        if (z > 1 && z < 180 && Math.abs(x) < 36) continue
        if (Math.abs(x) < 16 && z > 160 && z < 223) continue
        if (z < -17 && z > -56 && Math.abs(x + 0.16 * (-z - 17)) < 5.33) continue
        if (z < -56 && z > -117 && Math.abs(x + 9 + 0.549 * (-z - 71)) < 5.67) continue
        if (
          (z < -113 && z > -129 && x > -54 && x < 35) ||
          (x < -49 && x > -110 && Math.abs(z + 126 - 0.536 * (x + 50)) < 6.2)
        )
          continue
        if (z > -102 && z < -33 && Math.abs(x - 166 + 0.762 * (z + 45)) < 7.6) continue
        if ((z < -76 && z > -127 && Math.abs(x - 74) < 10) || (z < -103 && z > -152 && Math.abs(x + 111) < 7))
          continue
        const y = landHeight(x, z)
        if (y < waterLevel + 0.4) continue
        const group = noise(x * 0.027 + 4, z * 0.026)
        const hue =
          noise(x * 0.016 - 15, z * 0.016) * 0.685 + 0.29 * noise(x * 0.074, z * 0.074) + rand(-0.12, 0.12)
        const foliage = group * 0.34 + 0.803 - smooth((y - 128) / 146) * 0.81
        if (rand() > foliage) continue
        const pine = rand() < clamp(0.27 + smooth((y - 8) / 116) * 0.66 - 0.74 * hue, 0.08, 0.988)
        const h = rand(3.53, 9.9) * (1.037 + zone * 0.097 + group * 0.171) * (pine ? 1.2 : 0.96)
        const species = pine ? ferns : hue < -0.13 ? ferns : hue > 0.418 ? red : ochre
        tree(x, y - h * 0.067, z, h, pine, species[Math.floor(rand(0, species.length))])
      }
  }
  const mat = new T.ShaderMaterial({
    uniforms: u,
    vertexShader: vertex,
    fragmentShader: fragment,
    alphaToCoverage: !mobile,
    side: T.DoubleSide,
  })
  const group = new T.Group()
  group.name = '秋林'
  group.userData.count = total
  scene.add(group)
  // Tile the forest once, then stream only visible cells to five instanced
  // draws. Reflections use a second list so their frustum cannot evict
  // crowns or churn the upload buffers of the player's view.
  const tiles = new Map(),
    point = vec()
  for (const [i, { p, c }] of buckets.entries()) {
    for (let index = 0; index < p.length; index += 4) {
      const x = p[index],
        y = p[index + 1],
        z = p[index + 2],
        h = p[index + 3]
      const key = Math.floor(x / 58) * 64 + Math.floor(z / 58)
      if (!tiles.has(key)) tiles.set(key, { box: new T.Box3(), items: [] })
      const cell = tiles.get(key)
      cell.box.expandByPoint(point.set(x - h, y - h * 0.5, z - h))
      cell.box.expandByPoint(point.set(x + h, y + h * 1.52, z + h))
      const row = (cell.items[i] ??= [])
      row.push(x, y, z, h, c[index], c[index + 1], c[index + 2], c[index + 3])
    }
  }
  const cells = Array.from(tiles.values())
  for (const cell of cells) cell.items = cell.items.map((a) => new Float32Array(a))
  function batch(layer) {
    const lists = buckets.map(({ p }, i) => {
      const geom = pattern(i)
      const stream = new T.InstancedInterleavedBuffer(new Float32Array(p.length * 2), 8, 1)
      stream.setUsage(T.DynamicDrawUsage)
      geom.setAttribute('place', new T.InterleavedBufferAttribute(stream, 4, 0))
      geom.setAttribute('tones', new T.InterleavedBufferAttribute(stream, 4, 4))
      geom.instanceCount = 0
      const mesh = new T.Mesh(geom, mat)
      mesh.frustumCulled = false
      mesh.renderOrder = 3
      mesh.layers.set(layer)
      group.add(mesh)
      return { stream, geom, offset: 0 }
    })
    const visible = new Uint8Array(cells.length)
    return (frustum) => {
      let dirty = false
      for (let i = 0; i < cells.length; i++) {
        const inside = +frustum.intersectsBox(cells[i].box)
        if (visible[i] !== inside) {
          dirty = true
          visible[i] = inside
        }
      }
      if (!dirty) return
      for (const entry of lists) entry.offset = 0
      for (let j = 0; j < cells.length; j++) {
        if (!visible[j]) continue
        const items = cells[j].items
        for (let i = 0; i < items.length; i++) {
          if (!items[i]) continue
          const list = lists[i]
          list.stream.array.set(items[i], list.offset)
          list.offset += items[i].length
        }
      }
      for (const { stream, geom, offset } of lists) {
        geom.instanceCount = offset / 8
        stream.clearUpdateRanges()
        if (offset) stream.addUpdateRange(0, offset)
        stream.needsUpdate = true
      }
    }
  }
  scene.userData.visibleTrees = batch(0)
  scene.userData.reflectedTrees = batch(2)
}
