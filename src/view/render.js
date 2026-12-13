import { lakeMirror } from './lake.js'
import * as T from 'three'
import { lampOrigin, lampExtent, lampVolume } from './lanterns.js'
import { random, vec, clamp } from '../world/mesh.js'
import {
  vertex,
  surface,
  reflectedSurface,
  depthFrag,
  skyFrag,
  fullVert,
  postFrag,
  raysFrag,
  fogFrag,
} from './shaders.js'

const names =
  'summit bark brick carving cloud crag crag-n grass ground maple moss pine sky flagstone stone jade polychrome mapleLeaf shrub fern trail teak straw bamboo pot basket vase boulder hill loam tufts art36166 art41488 marble marble-n sand sand-n coursing coursing-n'.split(
    ' ',
  )
const assetUrl = (key) => window.HFG_embedded?.[key] || './art/' + key + '.webp'
const U = (value) => ({ value })

export async function loadArt(progress) {
  const loader = new T.TextureLoader()
  const textures = {}
  let n = 0
  await Promise.all(
    names.map(async (name) => {
      const t = await loader.loadAsync(assetUrl(name))
      if (
        ![
          'summit',
          'cloud',
          'maple',
          'pine',
          'carving',
          'jade',
          'polychrome',
          'fern',
          'mapleLeaf',
          'shrub',
          'trail',
        ].includes(name)
      ) {
        t.wrapS = t.wrapT = T.RepeatWrapping
      }
      if (name === 'sky') {
        t.wrapS = T.MirroredRepeatWrapping
        t.wrapT = T.ClampToEdgeWrapping
      }
      t.anisotropy = ['teak', 'flagstone', 'stone', 'carving', 'brick', 'jade', 'polychrome'].includes(name)
        ? 8
        : 2
      textures[name.endsWith('-n') ? name.split('-')[0] + 'Norm' : name + 'Tex'] = U(t)
      progress(++n / names.length)
    }),
  )
  await document.fonts.load('64px MaShan', '黄枫谷')
  // All inscriptions share an atlas. World geometry stores the row, so rear faces
  // need not mirror the calligraphy on the front of the gate.
  const canvas = document.createElement('canvas')
  const lines = [
    '黄枫谷',
    '黄枫殿',
    '百药园',
    '问道门',
    '太岳千峰凌碧落',
    '黄枫万树引仙踪',
    '传功阁',
    '望月楼',
    '百机堂',
    '岳麓殿',
    '万宝楼',
    '五行书店',
    '黄枫谷坊市',
    '青石岭',
    '云来客栈',
    '灵药斋',
    '青竹居',
    '采云坊',
    '迎宾楼',
    '麒麟阁',
    '太岳山脉',
    '升仙令',
    '丹房',
    '藏室',
  ]
  canvas.width = 3072
  canvas.height = 320 * 8
  const g = canvas.getContext('2d')
  for (let j = 0; j < lines.length; j++) {
    g.save()
    g.translate(1024 * Math.floor(j / 8), canvas.height - ((j % 8) + 1) * 320)
    const vertical = j === 4 || j === 5
    g.scale(1, 1)
    let base = g.createLinearGradient(0, 0, 0, 320)
    base.addColorStop(0, vertical ? '#1e0f0d' : '#091a17')
    base.addColorStop(0.49, vertical ? '#542822' : '#163939')
    base.addColorStop(1, vertical ? '#1f100f' : '#0e2524')
    g.fillStyle = base
    g.fillRect(0, 0, 1024, 320)
    for (let i = 0; i < 4; i++) {
      const a = [6, 13, 22, 27][i]
      g.lineWidth = [8, 4.5, 1.5, 3.5][i]
      g.strokeStyle = ['#76532b', '#cc9654', '#aa7e49', '#e6c07a'][i]
      g.strokeRect(a, a, 1024 - 2 * a, 320 - 2 * a)
    }
    for (const x of [0, 1024])
      for (const y of [0, 320]) {
        g.save()
        g.translate(x, y)
        g.scale(x ? -1 : 1, y ? -1 : 1)
        g.strokeStyle = '#cf9f5a'
        g.lineWidth = 4
        g.beginPath()
        for (const [x1, y1] of [
          [26, 91],
          [43, 91],
          [43, 42],
          [78, 42],
          [78, 64],
          [61, 64],
          [61, 26],
          [98, 26],
          [98, 50],
        ])
          g.lineTo(x1, y1)
        g.stroke()
        g.restore()
      }
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    g.shadowColor = '#100a07'
    const count = lines[j].length
    const fontSize = vertical ? 133 : Math.min(239, 824 / count)
    g.font = fontSize + 'px MaShan'
    for (let i = 0; i < count; i++) {
      const ch = lines[j][i]
      g.save()
      g.translate(512 + (i - (count - 1) * 0.5) * (vertical ? 131 : Math.min(287, 913 / count)), 162)
      if (vertical) {
        g.rotate(-Math.PI * 0.5)
        g.scale(1.57, 1)
      }
      g.shadowBlur = 8
      g.shadowOffsetY = 8
      g.strokeStyle = '#361e0f'
      g.lineWidth = 5
      g.strokeText(ch, 1, 2)
      g.shadowBlur = 0
      g.shadowOffsetY = 0
      g.fillStyle = '#ae6923'
      g.fillText(ch, 0.75, 2)
      const grad = g.createLinearGradient(0, -fontSize * 0.5, 0, fontSize * 0.5)
      grad.addColorStop(0, '#ffedaa')
      grad.addColorStop(0.36, '#ffe4a3')
      grad.addColorStop(0.55, '#cf923e')
      grad.addColorStop(0.82, '#ffe7a2')
      grad.addColorStop(1, '#c28435')
      g.fillStyle = grad
      g.fillText(ch, 0, -1)
      g.restore()
    }
    g.restore()
  }
  const sign = new T.CanvasTexture(canvas)
  sign.anisotropy = 8
  textures.boardTex = U(sign)
  const paper = document.createElement('canvas')
  paper.width = 1024
  paper.height = 512
  const ctx = paper.getContext('2d')
  ctx.fillStyle = '#f0deb1'
  ctx.fillRect(0, 0, 1024, 512)
  const ink = [
    '青石岭记',
    '谷中初降秋霜',
    '松风动竹影',
    '新泉绕药畦',
    '朝来开北牖',
    '暮待白云归',
    '一炉香将尽',
    '又见满山飞叶',
    '黄枫谷弟子书',
  ]
  const jitter = random(1741)
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  for (let j = 0; j < ink.length; j++) {
    const size = j === 0 ? 70 : j === 8 ? 36 : 49
    ctx.font = size + 'px MaShan'
    ctx.fillStyle = '#3c291a'
    for (let k = 0; k < ink[j].length; k++) {
      ctx.fillText(ink[j][k], 918 - j * 95 + jitter(-2, 2), (j === 8 ? 125 : 72) + k * size * 1.12)
    }
  }
  ctx.fillStyle = '#a03622'
  ctx.fillRect(59, 357, 56, 55)
  ctx.fillStyle = '#eed1a1'
  ctx.font = '45px MaShan'
  ctx.fillText('枫', 86, 384)
  textures.letterTex = U(new T.CanvasTexture(paper))
  textures.letterTex.value.anisotropy = 8
  const cloth = document.createElement('canvas')
  cloth.width = 1440
  cloth.height = 864
  const c = cloth.getContext('2d')
  for (const [i, word] of ['茶', '丹', '药', '书', '酒', '客栈', '符', '灵石'].entries()) {
    c.save()
    c.translate(i * 180, 0)
    c.fillStyle = ['#255453', '#7b3024', '#945029', '#2b4e59', '#962b23', '#222f40', '#c8792b', '#345451'][i]
    c.fillRect(0, 0, 180, 864)
    for (let t of [8, 14, 21]) {
      c.strokeStyle = t === 8 ? '#eabd6f' : '#b48548'
      c.lineWidth = t === 14 ? 1.5 : 3
      c.strokeRect(t, t, 180 - 2 * t, 864 - 2 * t)
    }
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.fillStyle = '#ffe4aa'
    c.font = '128px MaShan'
    for (let j = 0; j < word.length; j++) c.fillText(word[j], 91, 311 + j * 158)
    c.font = '56px MaShan'
    for (let j = 0; j < 3; j++) c.fillText('黄枫谷'[j], 91, 598 + 65 * j)
    for (let j = 0; j < 2; j++) {
      c.save()
      c.translate(90, 106 + j * 40)
      c.strokeStyle = '#e6c47a'
      c.lineWidth = 4
      c.beginPath()
      c.moveTo(-54, 0)
      c.quadraticCurveTo(-9, 0, -4, -28)
      c.quadraticCurveTo(8, 0, 54, 0)
      c.quadraticCurveTo(13, 5, 0, 22)
      c.quadraticCurveTo(-9, 5, -54, 0)
      c.stroke()
      c.restore()
    }
    c.restore()
  }
  textures.tradesTex = U(new T.CanvasTexture(cloth))
  textures.tradesTex.value.anisotropy = 4
  const rand = random(),
    bytes = Uint8Array.from({ length: 256 * 256 }, () => rand(0, 256))
  const noise = new T.DataTexture(bytes, 256, 256, T.RedFormat)
  noise.magFilter = noise.minFilter = T.LinearFilter
  noise.wrapS = noise.wrapT = T.RepeatWrapping
  noise.needsUpdate = true
  textures.noiseTex = U(noise)
  return textures
}

function shadowPass(size, side) {
  const target = new T.WebGLRenderTarget(size, size, { format: T.RedFormat })
  const depth = new T.DepthTexture(size, size, T.UnsignedIntType)
  depth.minFilter = depth.magFilter = T.LinearFilter
  depth.compareFunction = T.LessEqualCompare
  target.depthTexture = depth
  const camera = new T.OrthographicCamera(-side, side, side, -side, 1, 1300)
  return { camera, target, size, proj: new T.Matrix4() }
}

export function createView(canvas, textures, mobile) {
  const gl = canvas.getContext('webgl2', {
    alpha: false,
    antialias: false,
    powerPreference: 'high-performance',
  })
  if (!gl) throw new Error('WebGL2')
  const renderer = new T.WebGLRenderer({ canvas, context: gl, alpha: false, antialias: false })
  renderer.info.autoReset = false
  const cavern = new T.Scene()
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(57, 1, 0.065, 1800)
  camera.rotation.order = 'YXZ'
  const land = new T.Group()
  scene.add(land)
  // Keep the nearby mount in front of the depth-resolved mist.
  const foreground = new T.Scene(),
    localCamera = new T.PerspectiveCamera()
  const near = shadowPass(mobile ? 1536 : 3072, 23),
    far = shadowPass(mobile ? 2048 : 4096, 394)
  const gorge = shadowPass(mobile ? 2048 : 4096, 103)
  const bounce = vec(-0.902, 0.84, 0.416).normalize()
  const sun = vec(-0.475, 0.332, -0.815).normalize(),
    key = vec(-0.84, 0.617, -0.48).normalize()
  const u = {
    ...textures,
    woodShadow: U(null),
    uTime: U(0),
    uSun: U(sun),
    uKey: U(key),
    uBounce: U(bounce),
    pathProj: U(gorge.proj),
    pathDepth: U(gorge.target.depthTexture),
    pathTexel: U(1 / gorge.size),
    uDusk: U(0),
    uNight: U(0),
    uSeal: U(1),
    clipY: U(-2.59),
    lampOrigin: U(lampOrigin),
    celestialCenter: U(vec()),
    lampExtent: U(lampExtent),
    radiance: U(null),
    focus: U(vec(0, 3, 9)),
    texels: U(new T.Vector2(1 / near.size, 1 / far.size)),
    localProj: U(near.proj),
    farProj: U(far.proj),
    localShadow: U(near.target.depthTexture),
    farShadow: U(far.target.depthTexture),
  }

  const materials = {},
    reflectionMats = {},
    depthMats = {}
  for (const name of ['rock', 'hall', 'leaf', 'slope']) {
    const defs = { [name.toUpperCase()]: 1 }
    materials[name] = new T.ShaderMaterial({
      name,
      vertexShader: vertex,
      fragmentShader: surface,
      uniforms: u,
      defines: defs,
      side: T.DoubleSide,
      alphaToCoverage: name === 'leaf' && !mobile,
    })
    reflectionMats[name] = new T.ShaderMaterial({
      vertexShader: vertex,
      fragmentShader: reflectedSurface,
      uniforms: u,
      defines: defs,
      side: T.DoubleSide,
    })
    depthMats[name] = new T.ShaderMaterial({
      vertexShader: vertex,
      fragmentShader: depthFrag,
      uniforms: u,
      defines: defs,
      side: T.DoubleSide,
      colorWrite: false,
    })
  }
  function bake(map, point, light = key) {
    map.camera.position.copy(point).addScaledVector(light, 630)
    map.camera.lookAt(point)
    map.camera.updateMatrixWorld()
    map.proj.multiplyMatrices(map.camera.projectionMatrix, map.camera.matrixWorldInverse)
    for (const m of land.children) {
      m.visible = true
      m.material = depthMats[m.userData.family]
      // The western granite face bounces the low sun across the processional way.
      if (map !== gorge && m.userData.family === 'slope' && m.name.startsWith('山脉')) m.visible = false
      if (map === gorge && ['rock', 'slope'].includes(m.userData.family)) m.visible = false
    }
    renderer.setRenderTarget(map.target)
    renderer.render(land, map.camera)
    renderer.setRenderTarget(null)
    for (const m of land.children) {
      m.material = materials[m.userData.family]
      m.visible = true
    }
  }
  const sky = new T.Mesh(
    new T.SphereGeometry(1300, 48, 24),
    new T.ShaderMaterial({
      uniforms: u,
      side: T.BackSide,
      depthWrite: false,
      vertexShader: `varying vec3 direction;
      void main(){direction=position;gl_Position=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);}`,
      fragmentShader: skyFrag,
    }),
  )
  sky.renderOrder = 4
  sky.frustumCulled = false
  sky.layers.enable(2)
  sky.layers.enable(1)
  scene.add(sky)

  // Use multisampled coverage for the thin leaf silhouettes.
  const colorRT = new T.WebGLRenderTarget(1, 1, { samples: mobile ? 0 : 4 })
  colorRT.depthTexture = new T.DepthTexture(1, 1, T.UnsignedIntType)
  const fogRT = new T.WebGLRenderTarget(1, 1, { depthBuffer: false })
  const rng = random(81721),
    data = Uint8Array.from({ length: 64 ** 3 }, () => rng(0, 256))
  const weather = new T.Data3DTexture(data, 64, 64, 64)
  weather.format = T.RedFormat
  weather.minFilter = weather.magFilter = T.LinearFilter
  weather.wrapS = weather.wrapT = weather.wrapR = T.RepeatWrapping
  weather.needsUpdate = true
  const hazeRT = new T.WebGLRenderTarget(1, 1, { depthBuffer: false })
  const screenUniforms = {
    ...u,
    eye: U(camera.position),
    eyeMatrix: U(camera.matrixWorld),
    plane: U(new T.Vector2()),
    fogMap: U(fogRT.texture),
    depthMap: U(colorRT.depthTexture),
    weather: U(weather),
    approach: U(0),
    framing: U(new T.Vector4()),
    quality: U(mobile ? 13 : 26),
    source: U(colorRT.texture),
    scattered: U(hazeRT.texture),
    light: U(new T.Vector2()),
    delta: U(new T.Vector2()),
    strength: U(1),
    glare: U(0),
    lite: U(+mobile),
    speed: U(0),
    unmask: U(0),
    passage: U(null),
  }
  const quadCamera = new T.Camera()
  function pass(frag) {
    const m = new T.Mesh(
      new T.PlaneGeometry(2, 2),
      new T.ShaderMaterial({
        vertexShader: fullVert,
        fragmentShader: frag,
        uniforms: screenUniforms,
        depthTest: false,
        depthWrite: false,
      }),
    )
    m.frustumCulled = false
    return m
  }
  const combine = pass(postFrag),
    rays = pass(raysFrag),
    volume = pass(fogFrag)
  let width = 0,
    height = 0,
    resolution = 1
  const screen = new T.Vector2()
  // Only the pass, trees and galleries are visible from the water. Reuse their
  // geometry for a smaller reflected view, with the ground below the plane clipped.
  const waterline = -2.583
  const reflection = new T.WebGLRenderTarget(1, 1)
  const streamCam = new T.PerspectiveCamera()
  streamCam.layers.set(1)
  const mirrorMatrix = new T.Matrix4()
  const mirror = {
    reflection: U(reflection.texture),
    projected: U(mirrorMatrix),
    planeY: U(waterline),
    strength: U(0),
  }
  const mirrorTarget = vec()
  const mirrorFrustum = new T.Frustum()
  const streamBounds = [-1, 1].map(
    (s) =>
      new T.Box3(vec(7.44 * s - 2.39, waterline - 0.1, 26.4), vec(7.44 * s + 2.39, waterline + 0.09, 107.2)),
  )
  const mirrorVP = new T.Matrix4(),
    mirrorSectors = []
  const savedPosition = vec(),
    savedLook = new T.Quaternion()
  // The spring and the pass are in disjoint scenes, so they can share a
  // single planar mirror. Invalidate the old projection when changing planes.
  let lastReflection = -Infinity,
    lastPlane = waterline
  function reflectWater(pool) {
    const { x, y, z } = camera.position
    const plane = pool ? pool.height : waterline
    const s = pool
      ? clamp((33 - camera.position.distanceTo(pool.center)) / 14)
      : clamp((163 - z) / 24) * clamp((z + 21) / 39) * clamp((59 - y) / 23) * clamp((51 - Math.abs(x)) / 23)
    mirror.strength.value = 0
    if (s <= 0 || y < plane + 0.02) return
    mirrorVP.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)
    mirrorFrustum.setFromProjectionMatrix(mirrorVP)
    if (
      pool
        ? !mirrorFrustum.intersectsBox(pool.box)
        : !streamBounds.some((b) => mirrorFrustum.intersectsBox(b))
    )
      return
    // Briefly reuse the last reflection in world space when the ripples
    // move faster than the image. Redraw immediately on a sharp turn.
    const now = u.uTime.value
    if (
      plane === lastPlane &&
      now - lastReflection < (pool && mobile ? 0.065 : 0.037) &&
      savedPosition.distanceToSquared(camera.position) < 0.35 ** 2 &&
      savedLook.angleTo(camera.quaternion) < 0.009
    ) {
      mirror.strength.value = s
      return
    }
    lastReflection = now
    lastPlane = plane
    savedPosition.copy(camera.position)
    savedLook.copy(camera.quaternion)
    streamCam.projectionMatrix.copy(camera.projectionMatrix)
    streamCam.position.set(x, plane * 2 - y, z)
    mirrorTarget.copy(camera.getWorldDirection(gaze))
    mirrorTarget.y *= -1
    streamCam.up.setFromMatrixColumn(camera.matrixWorld, 1)
    streamCam.up.y *= -1
    streamCam.lookAt(mirrorTarget.add(streamCam.position))
    streamCam.updateMatrixWorld()
    mirrorMatrix.multiplyMatrices(streamCam.projectionMatrix, streamCam.matrixWorldInverse)
    if (pool) {
      renderer.setRenderTarget(reflection)
      renderer.render(pool.scene, streamCam)
      mirror.strength.value = s
      return
    }
    mirrorFrustum.setFromProjectionMatrix(mirrorMatrix)
    for (const m of mirrorSectors) {
      m.visible = mirrorFrustum.intersectsBox(m.userData.bounds)
      m.material = reflectionMats[m.userData.family]
    }
    renderer.setRenderTarget(reflection)
    renderer.render(scene, streamCam)
    for (const m of mirrorSectors) m.material = materials[m.userData.family]
    mirror.strength.value = s
  }
  // Each static sector already uses world coordinates. An axis-aligned bound
  // culls the tall, narrow cliffs better than the default bounding sphere.
  const viewFrustum = new T.Frustum(),
    clip = new T.Matrix4()
  function cullTerrain() {
    const { x, y, z } = camera.position
    viewFrustum.setFromProjectionMatrix(
      clip.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse),
    )
    scene.userData.visibleTrees(viewFrustum)
    // Preserve the silhouettes of the two high summits visible between the pillars.
    // The rock walls occlude the lower garden, eastern spur and waterfall.
    const inside = z > 58 && z < 171 && y < 4 && y > -7 && Math.abs(x) < 7
    for (const group of scene.children) if (group.userData.behindPass) group.visible = !inside
    for (const m of land.children) {
      m.visible = (!inside || !m.userData.behindPass) && viewFrustum.intersectsBox(m.userData.bounds)
      if (m.visible && m.userData.family !== 'leaf')
        m.renderOrder = Math.min(1.9, m.userData.bounds.distanceToPoint(camera.position) / 205)
    }
  }
  const light = vec(),
    gaze = vec()
  function resize(ratio = resolution) {
    resolution = ratio
    lastReflection = -Infinity
    width = canvas.clientWidth
    height = canvas.clientHeight
    camera.aspect = width / height
    const dpr = Math.min(devicePixelRatio, Math.sqrt((mobile ? 1350000 : 2560000) / (width * height))) * ratio
    renderer.setPixelRatio(dpr)
    renderer.setSize(width, height, false)
    renderer.getDrawingBufferSize(screen)
    colorRT.setSize(screen.x, screen.y)
    const res = Math.min(mobile ? 0.34 : 0.49, 896 / screen.x, 512 / screen.y)
    reflection.setSize(Math.ceil(res * screen.x), Math.ceil(res * screen.y))
    fogRT.setSize(Math.ceil(screen.x / (mobile ? 3 : 2)), Math.ceil(screen.y / (mobile ? 3 : 2)))
    hazeRT.setSize(Math.ceil(screen.x / 4), Math.ceil(screen.y / 4))
    screenUniforms.delta.value.set(1 / screen.x, 1 / screen.y)
    camera.updateProjectionMatrix()
  }
  resize()
  window.addEventListener('resize', () => resize())
  // The mountain pass has its own depth and shadow maps. Only during
  // the opening do we draw both worlds through the same moving lens.
  const veil = { active: false, scene: new T.Scene(), land: new T.Group(), open: 0 }
  let crossing
  function initVeil(builder) {
    const map = shadowPass(mobile ? 1280 : 2048, 26)
    const light = vec(-0.69, 0.74, -0.177).normalize(),
      center = vec(0, 0, 151)
    const sc = veil.scene,
      thicket = veil.land
    sc.add(thicket)
    const wind = {
      ...u,
      localShadow: U(map.target.depthTexture),
      farShadow: U(map.target.depthTexture),
      localProj: U(map.proj),
      farProj: U(map.proj),
      texels: U(new T.Vector2(1 / map.size, 1 / map.size)),
      focus: U(center),
      uKey: U(light),
      uBounce: U(light),
      uSun: U(vec(-0.326, 0.307, -0.892).normalize()),
    }
    const outside = sky.clone()
    outside.material = new T.ShaderMaterial({
      vertexShader: sky.material.vertexShader,
      fragmentShader: skyFrag,
      side: T.BackSide,
      depthWrite: false,
      uniforms: wind,
    })
    sc.add(outside)
    const paint = {}
    for (const kind of ['leaf', 'hall', 'rock', 'slope']) {
      paint[kind] = new T.ShaderMaterial({
        name: 'wild ' + kind,
        vertexShader: vertex,
        fragmentShader: surface,
        defines: { [kind.toUpperCase()]: 1, WILD: 1 },
        side: T.DoubleSide,
        alphaToCoverage: kind === 'leaf' && !mobile,
        uniforms: wind,
      })
    }
    veil.u = wind
    veil.materials = paint
    builder(veil)
    map.camera.position.copy(center).addScaledVector(light, 630)
    map.camera.lookAt(center)
    map.camera.updateMatrixWorld()
    map.proj.multiplyMatrices(map.camera.projectionMatrix, map.camera.matrixWorldInverse)
    for (const m of thicket.children) m.material = depthMats[m.userData.family]
    renderer.setRenderTarget(map.target)
    renderer.render(thicket, map.camera)
    renderer.setRenderTarget(null)
    for (const m of thicket.children) m.material = paint[m.userData.family]
  }
  function draw() {
    renderer.info.reset()
    camera.updateMatrixWorld()
    const underground = camera.position.y < -143
    if (
      !underground &&
      (!veil.active || veil.open > 0) &&
      u.focus.value.distanceToSquared(camera.position) > 15 ** 2
    ) {
      u.focus.value.copy(camera.position).addScaledVector(camera.getWorldDirection(gaze), 6)
      bake(near, u.focus.value)
    }
    light
      .copy(camera.position)
      .addScaledVector(veil.active ? veil.u.uSun.value : sun, 100)
      .project(camera)
    screenUniforms.light.value.set(0.5 + 0.5 * light.x, 0.5 + 0.5 * light.y)
    screenUniforms.strength.value =
      light.z > 1 || underground ? 0 : clamp((1.09 - Math.max(Math.abs(light.x), Math.abs(light.y))) * 8)
    const opening = veil.active && veil.open > 0
    if (underground) reflectWater(cavern.userData.pool)
    else if (!veil.active || opening) {
      reflectWater()
      lake.draw()
      cullTerrain()
    }
    if (opening) {
      if (!crossing) crossing = new T.WebGLRenderTarget(1, 1, { samples: mobile ? 0 : 2 })
      crossing.setSize(screen.x, screen.y)
      renderer.setRenderTarget(crossing)
      renderer.render(scene, camera)
      screenUniforms.passage.value = crossing.texture
    } else if (crossing) {
      crossing.dispose()
      crossing = null
      screenUniforms.passage.value = null
    }
    screenUniforms.unmask.value = opening ? veil.open : 0
    renderer.setRenderTarget(colorRT)
    renderer.render(underground ? cavern : veil.active ? veil.scene : scene, camera)
    const plane = Math.tan((camera.fov * Math.PI) / 360)
    screenUniforms.plane.value.set(camera.aspect * plane, plane)
    renderer.setRenderTarget(fogRT)
    renderer.render(volume, quadCamera)
    renderer.setRenderTarget(hazeRT)
    renderer.render(rays, quadCamera)
    renderer.setRenderTarget(null)
    renderer.render(combine, quadCamera)
    if (foreground.visible) {
      localCamera.projectionMatrix.copy(camera.projectionMatrix)
      renderer.autoClear = false
      renderer.render(foreground, localCamera)
      renderer.autoClear = true
    }
  }
  let lake
  function init() {
    lake = lakeMirror(renderer, scene, land, camera, u, reflectionMats, materials, mobile)
    Object.assign(scene.getObjectByName('河面').material.uniforms, lake.uniforms)
    u.radiance.value = lampVolume(land.userData.lights || [], mobile)
    for (const m of land.children) {
      if (/^(宗门|丹陛|山道|峡口|山门|悬桥)/.test(m.name)) {
        m.layers.enable(1)
        mirrorSectors.push(m)
      }
      m.userData.behindPass = /^(百药园|东峰|飞瀑|泉眼)/.test(m.name)
      if (!m.geometry.boundingBox) m.geometry.computeBoundingBox()
      m.userData.bounds = m.geometry.boundingBox.clone().expandByScalar(0.96)
    }
    bake(far, vec(12, 0, -71))
    bake(gorge, vec(0, 6, 96), bounce)
    bake(near, u.focus.value)
  }
  return {
    renderer,
    mirror,
    scene,
    land,
    camera,
    foreground,
    mobile,
    u,
    materials,
    initVeil,
    veil,
    cavern,
    init,
    draw,
    resize,
    post: screenUniforms,
  }
}
