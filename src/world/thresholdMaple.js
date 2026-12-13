import * as T from 'three'
import { vec, random, clamp, TAU } from './mesh.js'

// Model the branch in metres, laid out against a 55° lens at the starting point.
// The shoot tips are displaced by the very same wind field as the leaf stalks.
const bend = `
  uniform float clock;
  vec3 breeze(vec3 p) {
    float flex=clamp((7.76-p.x)*.4+abs(p.y-3.1)*.18,0.,1.);
    float gust=sin(clock*1.63+p.x*2.3+p.y)*.6+sin(.73*clock+p.z*1.2);
    return p+flex*vec3(.014*gust,.026*gust,.019*sin(p.x-.97*clock));
  }
`

function branchGeometry(sprouts, mobile) {
  const rng = random(2187)
  const pts = [],
    uv = [],
    faces = []
  const mark = ([u, v, d]) => vec((u * 2 - 1) * d * 0.925, (1 - v * 2) * d * 0.5205, -d)
  function shoot(coords, base, tip, sections, n) {
    const curve = new T.CatmullRomCurve3(coords)
    const { normals, binormals } = curve.computeFrenetFrames(sections, false)
    const first = pts.length / 3
    const len = curve.getLength()
    for (let j = 0; j <= sections; j++) {
      const t = j / sections,
        p = curve.getPointAt(t)
      const radius =
        (base * (1 - t) + tip * t) * (1 + 0.062 * Math.sin(t * 34) + 0.026 * Math.sin(t * 57 + 0.13))
      for (let i = 0; i <= n; i++) {
        const a = (i * TAU) / n
        const r = radius * (1 + 0.072 * Math.sin(5 * a + t * 6.2) + 0.044 * Math.sin(3 * a + t * 17.1))
        const v = p
          .clone()
          .addScaledVector(normals[j], r * Math.cos(a))
          .addScaledVector(binormals[j], r * Math.sin(a))
        pts.push(v.x, v.y, v.z)
        uv.push(i / n, t * len * 1.4)
        if (j && i) {
          const k = first + j * (n + 1) + i
          faces.push(k - n - 2, k - n - 1, k, k - n - 2, k, k - 1)
        }
      }
    }
    return curve
  }
  function spray(knots, width, count, autumn) {
    const stem = shoot(knots.map(mark), width, 0.004, knots.length * 4, width > 0.05 ? 10 : 6)
    for (let i = 0; i < count; i++) {
      const t = 0.17 + (0.8 * (i + rng(0.05, 0.97))) / count
      const root = stem.getPointAt(t)
      const axis = stem.getTangentAt(t)
      const dir = vec(-axis.y, axis.x, rng(-0.48, 0.48))
        .multiplyScalar(i % 2 ? -1 : 1)
        .addScaledVector(axis, rng(0.2, 1.26))
        .normalize()
      const len = rng(0.21, 0.54) * (1.16 - t * 0.42)
      const end = root.clone().addScaledVector(dir, len)
      const mid = root
        .clone()
        .lerp(end, 0.52)
        .add(vec(rng(-0.05, 0.05), rng(-0.04, 0.07), rng(-0.06, 0.06)))
      const twig = shoot([root, mid, end], 0.011, 0.0025, 4, 4)
      const fans = mobile ? 2 : 3
      const light = rng(0.63, 1.09)
      for (let k = 0; k < fans; k++) {
        const s = 1 - k * 0.28
        const foot = twig.getPointAt(s)
        const a = rng(-2.2, 2.2)
        for (let m = 0; m < 3; m++) {
          const f = a + m * 2.094
          const growth = dir
            .clone()
            .multiplyScalar(0.72)
            .add(vec(Math.cos(f), Math.sin(f) - 0.24, rng(-0.75, 0.75)))
            .normalize()
          const across = growth
            .clone()
            .cross(vec(rng(-1, 1), rng(-1, 1), 0.83))
            .normalize()
          const norm = across.clone().cross(growth)
          const size = rng(0.165, 0.337) * (1 - 0.06 * k)
          const mat = new T.Matrix4().makeBasis(across, growth, norm)
          mat.scale(vec(size * rng(0.89, 1.07), size, size)).setPosition(foot)
          sprouts.push({ mat, amber: clamp(autumn + rng(-0.23, 0.21)), light: light * rng(0.79, 1.12) })
        }
      }
    }
  }
  const trunk = [
    [1.078, 0.23, 8.86],
    [1.015, 0.161, 8.27],
    [0.993, 0.154, 8.21],
    [0.96, 0.105, 8.15],
    [0.937, 0.091, 7.99],
    [0.907, 0.095, 7.89],
    [0.87, 0.078, 7.83],
    [0.834, 0.042, 7.81],
    [0.804, 0.037, 7.84],
    [0.755, -0.014, 7.68],
  ]
  shoot(trunk.map(mark), 0.208, 0.011, 46, 14)
  // Knuckles of the old bough supporting fans of scarlet and honey-gold growth.
  spray([trunk[2], [0.992, 0.109, 8.12], [0.954, 0.062, 8.24], [0.928, -0.028, 8.41]], 0.055, 8, 0.34)
  spray([trunk[3], [0.95, 0.149, 8.15], [0.921, 0.199, 8.3], [0.904, 0.216, 8.54]], 0.043, 8, 0.74)
  spray([trunk[2], [0.989, 0.185, 8.17], [0.983, 0.221, 8.31], [0.951, 0.282, 8.27]], 0.038, 8, 0.41)
  spray([trunk[4], [0.91, 0.064, 7.82], [0.882, 0.002, 7.89], [0.846, -0.03, 7.75]], 0.034, 7, 0.68)
  spray([trunk[5], [0.891, 0.134, 7.78], [0.86, 0.138, 7.74], [0.829, 0.173, 7.63]], 0.034, 7, 0.33)
  spray([trunk[6], [0.855, 0.055, 7.67], [0.864, -0.015, 7.69]], 0.024, 5, 0.58)
  spray([trunk[7], [0.817, 0.062, 7.76], [0.796, 0.059, 7.61], [0.769, 0.095, 7.56]], 0.021, 6, 0.76)
  spray([trunk[8], [0.787, 0.014, 7.8], [0.76, -0.007, 7.7], [0.721, 0.024, 7.8]], 0.018, 5, 0.42)
  spray([trunk[1], [1.007, 0.122, 7.62], [0.976, 0.045, 7.28], [0.954, -0.011, 7.18]], 0.048, 8, 0.21)
  const bark = new T.BufferGeometry()
  bark.setAttribute('position', new T.Float32BufferAttribute(pts, 3))
  bark.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  bark.setIndex(faces)
  bark.computeVertexNormals()
  return bark
}

// The base of the petiole is at (0,0). Each blade forks and curls away from the midrib.
function bladeGeometry() {
  const geo = new T.PlaneGeometry(1, 1, 4, 4),
    p = geo.attributes.position
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i) + 0.011,
      y = p.getY(i) + 0.5
    p.setXYZ(
      i,
      x,
      y,
      0.265 * Math.abs(x) * Math.min(1, y * 2) -
        0.33 * (y - 0.21) * y +
        0.032 * Math.sin(x * 6.3 + y * 3) * y,
    )
  }
  geo.computeVertexNormals()
  return geo
}

export function thresholdMaple(scene, textures, mobile) {
  const clock = { value: 0 }
  const group = new T.Group()
  group.name = '山外 · 霜枫'
  group.matrixAutoUpdate = false
  scene.add(group)
  const sprouts = []
  const branch = new T.Mesh(
    branchGeometry(sprouts, mobile),
    new T.ShaderMaterial({
      uniforms: { clock, bark: textures.barkTex },
      side: T.DoubleSide,
      vertexShader:
        bend +
        `
    varying vec2 tex; varying vec3 n, toEye;
    void main(){
      tex=uv; n=normalMatrix*normal;
      vec4 p=modelViewMatrix*vec4(breeze(position),1.);
      toEye=-p.xyz;
      gl_Position=projectionMatrix*p;
    }`,
      fragmentShader: `
    varying vec2 tex; varying vec3 n, toEye;
    uniform sampler2D bark;
    void main(){
      vec3 l=normalize(vec3(-.32,.61,-.76));
      vec3 N=normalize(n);
      vec3 c=texture2D(bark,tex).rgb;
      float key=max(dot(l,N)+.15,0.);
      float edge=pow(clamp(1.-abs(dot(N,normalize(toEye))),0.,1.),2.7);
      float sky=max(0.,N.y*.77-N.x*.57);
      gl_FragColor=vec4(vec3(.048,.072,.083)+c*vec3(.38,.32,.32)
        +vec3(.95,.55,.23)*(key*.63+sky*edge*.51)*(.21+1.5*c.r),1.);
    }`,
    }),
  )
  group.add(branch)
  const makeLeaves = (count, loose) => {
    const mat = new T.ShaderMaterial({
      uniforms: { clock, leafMap: textures.mapleLeafTex },
      defines: loose ? { LOOSE: 1 } : {},
      transparent: true,
      side: T.DoubleSide,
      vertexShader:
        bend +
        `
        varying vec2 tex;
        varying vec3 tint;
        varying vec3 norm;
        void main(){
          tex=uv;
          tint=instanceColor;
          vec3 p=position;
          float phase=instanceColor.z+clock*2.77+instanceMatrix[3].x*3.4;
          p.z+=p.y*(.105*sin(phase)+.069*sin(phase*1.68));
          vec3 q=(instanceMatrix*vec4(p,1.)).xyz;
          norm=normalize(mat3(instanceMatrix)*normal);
          #ifndef LOOSE
            q=breeze(q);
          #endif
          gl_Position=projectionMatrix*modelViewMatrix*vec4(q,1.);
        }`,
      fragmentShader: `
        varying vec2 tex;
        varying vec3 tint;
        varying vec3 norm;
        uniform sampler2D leafMap;
        void main(){
          vec4 leaf=texture2D(leafMap,tex);
          if(leaf.a<.17) discard;
          vec3 n=normalize(norm);
          float lit=abs(dot(n,normalize(vec3(-.47,.37,-.84))));
          float val=tint.y*(.61+.42*lit);
          float translucent=leaf.r*(.94+.09*tex.y);
          vec3 c=vec3(translucent*1.14,leaf.g*(.95-.47*tint.x)+translucent*(.04+.63*tint.x),leaf.b*.8+leaf.g*.19*tint.x);
          gl_FragColor=vec4(c*val*vec3(.94,.98,.94)+vec3(.09,.062,.054),smoothstep(.17,.63,leaf.a));
        }`,
    })
    const mesh = new T.InstancedMesh(bladeGeometry(), mat, count)
    mesh.frustumCulled = false
    mesh.setColorAt(0, new T.Color())
    return mesh
  }
  const canopy = makeLeaves(sprouts.length, false)
  const rng = random(188)
  sprouts.forEach(({ mat, amber, light }, i) => {
    canopy.setMatrixAt(i, mat)
    canopy.setColorAt(i, new T.Color(amber, light, rng(0, TAU)))
  })
  group.add(canopy)
  const falling = makeLeaves(mobile ? 7 : 10, true)
  falling.instanceMatrix.setUsage(T.DynamicDrawUsage)
  falling.name = '山外 · 离枝'
  scene.add(falling)
  const seeds = Array.from({ length: falling.count }, (_, i) => {
    falling.setColorAt(i, new T.Color(rng(0.13, 0.93), rng(1.04, 1.4), rng(0, TAU)))
    return {
      depth: rng(5, 16),
      tilt: rng(0.1, 1.2),
      pace: rng(0.61, 1.13),
      spin: rng(-1, 1),
      size: rng(0.115, 0.212) * (i % 3 === 0 ? 1.45 : 1),
      phase: rng(0, TAU),
      offset: (i + rng(0, 0.8)) / falling.count,
    }
  })
  const leaf = new T.Object3D()
  let width, height
  return (time, camera, diveSeconds) => {
    group.visible = falling.visible = diveSeconds < 1.6
    if (!group.visible) return
    clock.value = time
    if (diveSeconds < 0 || !height) {
      height = Math.tan(T.MathUtils.degToRad(camera.fov * 0.5))
      width = height * camera.aspect
      const size = 0.91 * Math.min(height / 0.5205, (1.48 * width) / 0.925)
      // Anchor the bough at the top right of the *initial* frustum. The camera
      // travels away independently at takeoff; the branch never chases it.
      group.matrix.set(
        size,
        0,
        size * 0.925 - width,
        0,
        0,
        size,
        size * 0.5205 - height,
        170,
        0,
        0,
        1,
        390,
        0,
        0,
        0,
        1,
      )
      group.matrixWorldNeedsUpdate = true
    }
    seeds.forEach(({ depth, tilt, pace, spin, size, phase, offset }, i) => {
      const t = time * pace
      const h = (t / 9 + offset) % 1
      const sway = t * 2.36 + phase
      const x = 0.73 + spin * 0.38 - h * (0.66 + tilt * 0.8) + 0.088 * Math.sin(sway * 0.43)
      const y = 1.17 - 2.44 * h + 0.038 * Math.sin(sway)
      const d = depth + Math.sin(t * 0.59 + phase) * 0.79
      leaf.position.set(x * width * d, 170 + y * height * d, 390 - d)
      leaf.rotation.set(
        0.76 * Math.cos(sway * 0.76) + 0.2,
        t * spin * 1.72 + tilt,
        tilt * 2.5 + 0.88 * Math.sin(sway * 0.52) + spin * t * 0.77,
      )
      leaf.scale.setScalar(size * clamp((camera.position.z - leaf.position.z - 1.3) / 2))
      leaf.updateMatrix()
      falling.setMatrixAt(i, leaf.matrix)
    })
    falling.instanceMatrix.needsUpdate = true
  }
}
