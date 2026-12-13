// Offline importer for the four CC0 glTFs. Run in the source assets folder
// with meshoptimizer installed and the output path supplied as process.argv[2].
import { readFileSync, writeFileSync } from 'node:fs'
import { MeshoptSimplifier as simplifier } from 'meshoptimizer'
await simplifier.ready
const all = []
for (const [name, budget] of [
  ['ceramic_pot', 820],
  ['antique_ceramic_vase_01', 980],
  ['wicker_basket_01', 3200],
  ['rock_moss_set_01', 610],
]) {
  const gltf = JSON.parse(readFileSync(name + '.gltf'))
  const bin = readFileSync(name + '.bin')
  function unpack(id, n) {
    const a = gltf.accessors[id],
      view = gltf.bufferViews[a.bufferView]
    const ArrayType = { 5123: Uint16Array, 5125: Uint32Array, 5126: Float32Array }[a.componentType]
    return new ArrayType(bin.buffer, bin.byteOffset + (view.byteOffset || 0) + (a.byteOffset || 0), n * a.count)
  }
  for (const mesh of gltf.meshes) {
    const p = mesh.primitives[0],
      att = p.attributes
    const pts = unpack(att.POSITION, 3),
      uv = unpack(att.TEXCOORD_0, 2)
    const faces = new Uint32Array(unpack(p.indices, 1))
    const [idx] = simplifier.simplifyWithAttributes(faces, pts, 3, uv, 2, [0.12, 0.12], null, budget * 3, 0.21, [
      'Permissive',
    ])
    const [remap, count] = simplifier.compactMesh(idx)
    let y = Infinity
    const v = new Int16Array(count * 5)
    pts.forEach((f, i) => {
      if (i % 3 === 1) y = Math.min(y, f)
    })
    for (let i = 0; i < pts.length / 3; i++) {
      const j = remap[i] * 5
      if (j >= v.length) continue
      for (let k = 0; k < 3; k++) v[j + k] = Math.round((pts[i * 3 + k] - (k === 1 ? y : 0)) * 4096)
      v[j + 3] = Math.round(uv[i * 2] * 16384)
      v[j + 4] = Math.round((1 - uv[i * 2 + 1]) * 16384)
    }
    const enc = (a) => Buffer.from(a.buffer).toString('base64')
    console.log(name, count, idx.length / 3)
    all.push([enc(v), enc(new Uint16Array(idx))])
  }
}
writeFileSync(
  process.argv[2],
  '// Poly Haven CC0. Generated with tools/models.mjs\nexport const props = ' + JSON.stringify(all) + '\n',
)
