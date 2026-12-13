import * as T from 'three'
import { K, Batch, vec, shade, random, smooth, clamp, mix, abs, sin, cos, PI, TAU } from './mesh.js'
import { crag, rock } from './mountains.js'
import { maple, pine, grass, scrub, tendrils, fallen } from './grove.js'
import { prop } from './props.js'
import { common } from '../view/shaders.js'
import { unveilFrame } from '../travel.js'
import { ascensionToken } from './token.js'

const waterY = -6.55
const rng = random(50208)
const sides = [-1, 1]

// The pass before the ward dissolves. Stepping stones and the channel between
// the two massifs echo the geometry of the stair beyond the illusion.
function bed(x, z) {
  const d = 165.6 - z,
    bend = sin(d * 0.249) * 1.4 - 0.5
  const bank = Math.abs(x - bend) - (2.4 + 0.158 * d + 1.04 * sin(d * 0.506))
  const shore = 0.22 * cos(x * 0.77 + z * 0.875) + 0.135 * sin(z * 1.87 + sin(x * 0.831))
  return (
    waterY -
    0.7 +
    0.39 * clamp(1 - d / 13) +
    smooth(bank * 0.56 + 0.51) * 1.184 +
    Math.max(bank, 0) ** 1.2 * 0.226 +
    shore
  )
}
function wilds(veil, mobile) {
  const b = new Batch('太岳山 · 乱石滩')
  b.lite = mobile
  b.grid(K.meadow, 0xcbd1c6, 104, 114, (u, v) => {
    const x = 68 * (u - 0.5),
      z = 172 - v * 91
    return [x, bed(x, z), z, u, v, shade(0xc3bb9c, rng(0.85, 1.15))]
  })
  for (let n = 0; n < 750; n++) {
    const x = rng(-18.8, 18.8),
      z = rng(130, 167),
      h = bed(x, z)
    if (h < waterY - 0.18) {
      if (n < 80) rock(b, x, h, z, 0.67, 0.38, rng(0.16, 0.88), false, 8)
      continue
    }
    let a = rng(0.15, 1.24)
    if (n % 8 === 1 && z > 150) prop(b, 3 + (n % 6), x, h - a * 0.23, z, a * 0.69, rng(-PI, PI))
    else if (n % 7 === 3) rock(b, x, h - 0.25, z, 1.37 * a, a * 0.93, a * 0.78, true, 10)
    else if (n % 4 === 2) grass(b, x, h - 0.09, z, a * 0.67, 8)
    else scrub(b, x, h - 0.05, z, a * 1.278, n % 4 === 0 ? K.shrub : K.fern, n % 13 < 3 ? 0xdd9c3f : 0x89a659)
  }
  for (const [x, z, y, r] of [
    [-0.4, 163.3, -6.25, 1.5],
    [-1.65, 161.6, -6.46, 1.1],
    [0.47, 159.3, -6.47, 0.9],
    [1.63, 158.3, -6.49, 0.83],
    [1.68, 155.88, -6.48, 0.65],
  ]) {
    rock(b, x, y - 0.517, z, r, 1.35 * r, 0.543, true, 16)
  }
  for (let j = 0; j < 131; j++) {
    const x = rng(-5, 5),
      z = rng(146, 164)
    if (bed(x, z) < waterY - 0.1) fallen(b, x, waterY + 0.014, z, rng(0.91, 1.69), rng(-PI, PI))
  }
  for (const [x, z, rad] of [
    [-4.3, 160.7, 2.6],
    [4.38, 161.21, 2.85],
    [3.84, 159, 1.47],
    [-7.42, 150.2, 4.32],
    [7.28, 151.7, 2.33],
  ]) {
    prop(b, x > 0 ? 5 : 7, x, waterY - rad * 0.128, z, rad * 0.37, rng(-PI, PI))
    for (let i = 0; i < 15; i++) {
      const a = i * 2.4,
        X = x + rad * 0.419 * cos(a),
        Z = z + rad * 0.68 * sin(a)
      if (bed(X, Z) > waterY - 0.05) grass(b, X, bed(X, Z) - 0.05, Z, rng(0.27, 0.96), 8)
    }
  }
  for (const s of sides) {
    for (let j = 0; j < 27; j++) {
      const z = rng(114, 157)
      const x = s * rng(5.1 + (165.6 - z) * 0.138, 21.3)
      const h = bed(x, z)
      if (h < waterY - 0.24) continue
      if (j % 3 === 2) {
        maple(b, x, h, z, rng(3.3, 8), s * 1.23, 0, j % 2)
      } else pine(b, x, h, z, rng(3.6, 9.78), rng(0, TAU), 0)
    }
  }
  maple(b, -6.82, bed(-6.82, 159.8), 159.8, 9.44, -0.29, 1, 1)
  pine(b, 6.56, bed(6.56, 160.49), 160.49, 8.4, PI * 0.65, 1)
  maple(b, 7.2, bed(7.2, 155), 155, 7.12, -0.37, 1, 0)
  maple(b, -9.4, bed(-9.4, 152), 152, 9.8, 0.68, 1, 2)
  for (let i = 0; i < 98; i++) {
    const s = i % 2 === 0 ? -1 : 1,
      t = rng(0, 1)
    const x = s * rng(2.32, 3.89) * (1 + 0.78 * t),
      z = 164.4 - t * 6
    const y = bed(x, z)
    if (y < waterY - 0.08) continue
    const r = rng(0.81, 1.22)
    if (i % 4 === 0) rock(b, x, y - 0.21, z, 0.44, 0.47, 0.51, true, 10)
    else scrub(b, x, y, z, r, i % 5 ? K.fern : K.shrub, i % 7 < 2 ? 0xd69536 : 0x6a9e61, 4)
  }
  b.finish(veil.materials, veil.land)
  const peaks = new Batch('远峰 · 太岳山')
  peaks.lite = mobile
  for (const [x, h, z, w, d, tilt = 0] of [
    [-23, 21, 129, 15, 13, -0.24],
    [-34, 51, 96, 16, 15, -0.27],
    [-20, 32, 71, 13, 19, -0.15],
    [-7, 25, 94, 7.3, 10, -0.21],
    [16, 26, 114, 14, 14, 0.21],
    [29, 42, 133, 12, 13, 0.24],
    [39, 71, 94, 17, 19, 0.23],
    [11, 47, 37, 22, 28, 0.15],
    [-52, 90, -12, 31, 22, 0.12],
    [-99, 129, -92, 51, 72],
    [111, 103, -7, 43, 43],
    [23, 159, -178, 80, 71],
    [-24, 131, -129, 44, 52],
    [-76, 82, 61, 28, 34],
    [47, 96, -102, 38, 24],
  ]) {
    for (let j = 0; j < 6; j++) {
      const dx = j === 0 ? 0 : w * rng(-0.86, 0.84),
        dz = j === 0 ? 0 : d * rng(-0.8, 0.7)
      const H = h * (j === 0 ? 1 : rng(0.38, 0.91)),
        r = j === 0 ? w : w * rng(0.19, 0.52)
      crag(peaks, x + dx, H, z + dz, r, (d * r) / w, H + 27, 0.13, j === 0 ? 40 : 18, K.cliff, tilt)
      if (j < 4) pine(peaks, x + dx, H - 0.51, z + dz, rng(2.3, 5.7), rng(-PI, PI), 0)
    }
  }
  // A wet stone ledge at the head of the cataract.
  for (const s of sides) {
    const x = s < 0 ? -15.4 : 17.52
    const z = s < 0 ? 135.3 : 119
    const h = s < 0 ? 13 : 25
    crag(peaks, x, h, z, 6.36, 6, h + 21, 0.54, 35)
    pine(peaks, x, h - 0.283, z, 5.2, s > 0 ? PI : 0, 1)
    for (let n = 0; n < 19; n++) {
      const X = x + rng(-5.1, 5.72),
        y = h * rng(-0.3, 1.01)
      rock(peaks, X, y - 1, z + 3.45, 1.56, 1.6, rng(2.3, 5.62), true, 10)
      scrub(peaks, X, y + 0.56, z + 4.46, rng(1, 2.3), K.shrub)
      tendrils(peaks, X, y - 0.82, z + 4.46, 1, rng(0.94, 4), 0)
    }
  }
  for (const [x, z, h, w] of [
    [-13.37, 139.63, 12.766, 3.21],
    [15.21, 123.43, 24.86, 5.47],
  ]) {
    for (const s of sides) {
      crag(peaks, x + s * w * 0.72, h + rng(2.1, 6.82), z - 3.72, w * 0.62, 4.3, h + 20, 0.17, 21)
      pine(peaks, x + s * w * 0.55, h - 0.97, z - 1.62, 3.89, s * 1.2, 0)
    }
    rock(peaks, x, h - 1.56, z - 2.16, w * 0.96, 2.71, 1.58, true, 14)
  }
  peaks.finish(veil.materials, veil.land)
}
import { streamVert, streamFrag } from './water.js'
const U = (value) => ({ value })
const poolVert = `
 varying vec3 p;
 varying vec2 vUv;
 void main(){
   vUv=uv;
   p=(modelMatrix*vec4(position,1.)).xyz;
   gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
 }`
function watercourse(veil, view) {
  const { scene, land, u } = veil
  const { camera, renderer, mobile } = view
  const waterCam = new T.PerspectiveCamera()
  const reservoir = new T.WebGLRenderTarget(mobile ? 449 : 672, mobile ? 384 : 512)
  const mirrorProjection = new T.Matrix4(),
    v = vec()
  const shore = new T.Mesh(
    new T.PlaneGeometry(155, 292),
    new T.ShaderMaterial({
      uniforms: { ...u, reflection: U(reservoir.texture), mirrorProjection: U(mirrorProjection) },
      vertexShader: poolVert,
      fragmentShader:
        common +
        `
   varying vec3 p;
   uniform mat4 mirrorProjection;
   uniform sampler2D reflection;
   void main(){
     vec2 q=p.xz*vec2(.89,1.9)-vec2(.31,.59)*uTime;
     float streak=ridge(q*.82);
     float r=ridge(q*.33+vec2(-.33,.58)*uTime);
     float wave=n2(q*vec2(1.16,3.58)+2.*streak-1.);
     float w=ridge(q*.235)+streak*.27;
     vec3 n=normalize(vec3((streak-.5)*.08,1.,(wave-.5)*.127+.128*(w-.61)));
     vec3 dir=normalize(p-cameraPosition);
     vec3 sky=reflect(dir,n);
     float fres=pow(1.-sat(dot(-dir,n)),3.);
     vec4 st=mirrorProjection*vec4(p,1.);
     vec2 at=st.xy/st.w*.5+.5;
     vec3 image=texture2D(reflection,at+n.xz*.344).rgb;
     vec3 bed=mix(vec3(.102,.268,.236),vec3(.135,.41,.313),r+streak-.44)*(.69+.51*w);
     float light=pow(sat(dot(sky,uSun)),342.);
     float sparkle=pow(sat(dot(sky,uSun)),27.)*smoothstep(.695,.869,wave+.093*w);
     float noise=ridge(q*4.1);
     vec3 water=mix(bed*daylight(),image,.314+.696*fres);
     water+=vec3(1.,.86,.51)*(light*1.3+sparkle*noise)*daylight();
     water+=smoothstep(.671,.93,.64*wave+.36*noise)*vec3(.19,.18,.163)*daylight();
     gl_FragColor=vec4(atmosphere(water,p),1.);
   }`,
    }),
  )
  shore.rotation.x = -PI / 2
  shore.position.set(0, waterY, 208)
  for (const [x, z, h, w] of [
    [-13.37, 139.63, 12.766, 3.21],
    [15.21, 123.43, 24.86, 5.47],
  ]) {
    for (let j = 0; j < 4; j++) {
      const drop = h - waterY + 0.24
      const width = w * (j === 0 ? 1 : j === 1 ? 0.71 : j === 2 ? 0.28 : 0.23)
      const geo = new T.PlaneGeometry(1, 1, 19, 33)
      const p = geo.attributes.position
      for (let k = 0; k < p.count; k++) {
        const a = p.getX(k),
          t = p.getY(k) + 0.5
        p.setXYZ(
          k,
          x +
            (j === 0 ? 0 : j === 1 ? 0.28 : j === 2 ? -w * 0.49 : w * 0.52) +
            width * (a * (1 + t * 0.093) + 0.069 * t * sin(t * 4.49 + j + a * 11.9)) +
            (x > 0 ? -2 : 1.5) * t,
          h - drop * t * t + 0.147 * t * sin(a * 3.32 + j),
          z + 5.3 * t - 0.22 * cos(a * 7.41 + j) + sin(t + a * 13.5) * 0.213 + j * 0.21,
        )
      }
      const fall = new T.Mesh(
        geo,
        new T.ShaderMaterial({
          uniforms: {
            ...u,
            seed: U(rng(0, 64)),
            span: U(width),
            seconds: U(Math.sqrt((drop * 2) / 9.81)),
            sheet: U(j > 1 ? 1 : 0),
          },
          vertexShader: streamVert,
          fragmentShader: streamFrag,
          side: T.DoubleSide,
          transparent: true,
          depthWrite: false,
        }),
      )
      fall.material.forceSinglePass = true
      fall.renderOrder = 4 + j * 0.1
      scene.add(fall)
    }
  }
  for (const [x, y, z, w, h] of [
    [-10, -5.8, 147, 17, 7],
    [13, -5.6, 134, 19, 9],
    [3, -4.4, 122, 52, 16],
    [0, 8, 86, 91, 21],
    [15, 23, 28, 198, 38],
  ]) {
    const mist = new T.Mesh(
      new T.PlaneGeometry(w, h),
      new T.ShaderMaterial({
        uniforms: u,
        transparent: true,
        depthWrite: false,
        vertexShader: poolVert,
        fragmentShader:
          common +
          `
     varying vec2 vUv;
     varying vec3 p;
     void main(){
       vec2 q=vec2(vUv.x*6.1,vUv.y*2.21)+vec2(p.z*1.87,0.);
       float curl=ridge(q*.873+vec2(-.21,-.08)*uTime);
       float a=n2(q*.81-.19*curl-vec2(.084,.049)*uTime);
       float n=ridge(q*2.49+vec2(-.237,-.135)*uTime+curl);
       float cloud=smoothstep(.06,.87,n*.69+.37*curl+.31*a);
       float fade=1.-smoothstep(.04,.51,length(vUv-.5));
       vec3 color=palette(vec3(.826,.898,.89),vec3(.878,.655,.49),vec3(.25,.383,.488));
       gl_FragColor=vec4(color*(.72+.405*curl),cloud*fade*.85);
     }`,
      }),
    )
    mist.position.set(x, y, z)
    mist.renderOrder = 6
    scene.add(mist)
  }
  scene.traverse((o) => o.layers.enable(3))
  waterCam.layers.set(3)
  scene.add(shore)
  let last = -9
  const rotation = new T.Quaternion()
  return (t) => {
    if (t - last < 0.115 && rotation.angleTo(camera.quaternion) < 0.023) return
    camera.updateMatrixWorld()
    rotation.copy(camera.quaternion)
    last = t
    waterCam.position.copy(camera.position)
    waterCam.position.y = 2 * waterY - camera.position.y
    waterCam.projectionMatrix.copy(camera.projectionMatrix)
    camera.getWorldDirection(v)
    v.y *= -1
    waterCam.up.setFromMatrixColumn(camera.matrixWorld, 1)
    waterCam.up.y *= -1
    waterCam.lookAt(v.add(waterCam.position))
    waterCam.updateMatrixWorld()
    mirrorProjection.multiplyMatrices(waterCam.projectionMatrix, waterCam.matrixWorldInverse)
    u.below.value = 1
    renderer.setRenderTarget(reservoir)
    renderer.render(scene, waterCam)
    renderer.setRenderTarget(null)
    u.below.value = 0
  }
}

export function wildMountain(view) {
  let refresh, token
  view.initVeil((veil) => {
    veil.u.below = U(0)
    wilds(veil, view.mobile)
    refresh = watercourse(veil, view)
    token = ascensionToken(veil, view)
  })
  const { veil } = view
  return (time, pilot, raised = 1) => {
    const t = pilot.phase === 'reveal' ? pilot.age : 0
    veil.active = pilot.phase === 'hidden' || (pilot.phase === 'reveal' && t < 3.73)
    if (!veil.active) return
    veil.open = unveilFrame(t, pilot.portrait).open
    if (view.camera.position.y < 57) refresh(time)
    token(time, t, pilot, raised)
  }
}
