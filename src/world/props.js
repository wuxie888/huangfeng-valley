import { props } from './scans.js'
import { K } from './mesh.js'
function unpack(txt, Type) {
  const buf = Uint8Array.from(atob(txt), (c) => c.charCodeAt(0))
  return new Type(buf.buffer)
}
const models = props.map(([p, f]) => [unpack(p, Int16Array), unpack(f, Uint16Array)])
export function prop(b, id, x, y, z, scale = 1, yaw = 0, tint = 0xffffff) {
  const [p, f] = models[id],
    kind = K.pot + Math.min(3, id),
    g = b.group(kind)
  let base = g.k.length
  b.at(x, y, z, yaw, scale, () => {
    for (let i = 0; i < p.length; i += 5)
      b.v(g, [p[i] / 4096, p[i + 1] / 4096, p[i + 2] / 4096], kind, tint, p[i + 3] / 16384, p[i + 4] / 16384)
    for (const ix of f) g.idx.push(base + ix)
  })
}
