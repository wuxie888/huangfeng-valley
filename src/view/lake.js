import * as T from 'three'
import { clamp, vec, smooth } from '../world/mesh.js'
import { waterLevel, landHeight } from '../world/terrain.js'

// Reflected light gets its own camera. The near banks occlude the sky but the
// lake itself is kept off layer 2 to avoid sampling its own render target.
export function lakeMirror(renderer, scene, land, camera, u, mirrorMats, materials, mobile) {
  const n = 768,
    bed = new Uint8Array(n * 384)
  for (let j = 0; j < 384; j++)
    for (let i = 0; i < n; i++) {
      const y = landHeight(i - 383.5, j - 271.5)
      bed[i + j * n] = Math.round(255 * clamp(0.5 + (y - waterLevel) / 16))
    }
  const banks = new T.DataTexture(bed, n, 384, T.RedFormat)
  banks.minFilter = banks.magFilter = T.LinearFilter
  banks.needsUpdate = true
  const target = new T.WebGLRenderTarget(4, 4)
  const cam = new T.PerspectiveCamera()
  cam.layers.set(2)
  const proj = new T.Matrix4(),
    matrix = new T.Matrix4(),
    test = new T.Frustum()
  const pool = new T.Box3(vec(-324, waterLevel - 0.1, -141), vec(314, waterLevel + 0.1, 64))
  const position = vec(),
    rot = new T.Quaternion(),
    dir = vec()
  let last = -Infinity
  const uniforms = {
    banks: { value: banks },
    refracted: { value: target.texture },
    riverProjection: { value: proj },
    reflectionGain: { value: 0 },
  }
  const clipY = { value: waterLevel }
  const simple = {}
  for (const [k, m] of Object.entries(mirrorMats)) {
    simple[k] = m.clone()
    simple[k].uniforms = { ...u, clipY }
  }
  const good = land.children.filter((m) => !/^(山道|峡口|悬桥|丹陛|宗门|群院|药圃|竹舍|药畦|市集)/.test(m.name))
  for (const m of good) m.layers.enable(2)
  return {
    uniforms,
    draw() {
      const now = u.uTime.value
      const eye = camera.position
      const weight =
        (1 - smooth((eye.y - 65) / 87)) * (1 - smooth((eye.z - 4) / 52)) * (1 - smooth((-eye.z - 203) / 86))
      uniforms.reflectionGain.value = 0
      if (weight < 0.002 || eye.y <= waterLevel) return
      test.setFromProjectionMatrix(matrix.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse))
      if (!test.intersectsBox(pool)) return
      uniforms.reflectionGain.value = weight
      if (
        now - last < (mobile ? 0.087 : 0.055) &&
        position.distanceToSquared(eye) < 0.93 &&
        rot.angleTo(camera.quaternion) < 0.019
      )
        return
      last = now
      rot.copy(camera.quaternion)
      position.copy(eye)
      const width = mobile ? 400 : 656
      target.setSize(width, Math.min(928, Math.ceil(width / camera.aspect)))
      cam.position.set(eye.x, waterLevel * 2 - eye.y, eye.z)
      cam.projectionMatrix.copy(camera.projectionMatrix)
      camera.getWorldDirection(dir)
      dir.y = -dir.y
      cam.up.setFromMatrixColumn(camera.matrixWorld, 1)
      cam.up.y = -cam.up.y
      cam.lookAt(dir.add(cam.position))
      cam.updateMatrixWorld()
      proj.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)
      test.setFromProjectionMatrix(proj)
      scene.userData.reflectedTrees(test)
      for (const m of good) {
        m.visible = test.intersectsBox(m.userData.bounds) && m.userData.bounds.distanceToPoint(eye) < 394
        m.material = simple[m.userData.family]
      }
      renderer.setRenderTarget(target)
      renderer.render(scene, cam)
      for (const m of good) m.material = materials[m.userData.family]
    },
  }
}
