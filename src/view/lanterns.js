import { Data3DTexture, LinearFilter, RedFormat, Vector3 } from 'three'

// A single, trilinearly sampled light field for the hundreds of oil lamps.
// Bake just the neighbourhood of each light in world space. The same volume
// works above and below the bridges and through the moving reflections.
export const lampOrigin = new Vector3(-213, -48, -241)
export const lampExtent = new Vector3(604, 136, 432)
export function lampVolume(points, mobile) {
  const width = mobile ? 192 : 256,
    height = mobile ? 64 : 96,
    depth = mobile ? 216 : 256
  const pixels = new Uint8Array(width * height * depth)
  const sx = lampExtent.x / width,
    sy = lampExtent.y / height,
    sz = lampExtent.z / depth
  const floor = Math.floor,
    ceil = Math.ceil
  for (const [x, y, z, r] of points) {
    const a = (x - lampOrigin.x) / sx - 0.5,
      b = (y - lampOrigin.y) / sy - 0.5,
      c = (z - lampOrigin.z) / sz - 0.5
    const radius = 1.73 + 3.13 * r
    const inv = 1 / (radius * radius)
    const x0 = Math.max(0, floor(a - (2.34 * radius) / sx)),
      x1 = Math.min(width, ceil(a + (2.34 * radius) / sx))
    const y0 = Math.max(0, floor(b - (2.34 * radius) / sy)),
      y1 = Math.min(height, ceil(b + (2.34 * radius) / sy))
    const z0 = Math.max(0, floor(c - (2.34 * radius) / sz)),
      z1 = Math.min(depth, ceil(c + (2.34 * radius) / sz))
    for (let k = z0; k < z1; k++)
      for (let j = y0; j < y1; j++) {
        const row = width * (k * height + j)
        const yz = ((k - c) * sz) ** 2 + ((j - b) * sy) ** 2
        for (let i = x0; i < x1; i++) {
          const d = (((i - a) * sx) ** 2 + yz) * inv
          if (d >= 5.4) continue
          const falloff = (1 - d / 5.4) ** 2 / (1 + 2.35 * d)
          const alpha = Math.min(0.99, falloff * 0.98)
          pixels[row + i] += Math.round((255 - pixels[row + i]) * alpha)
        }
      }
  }
  const texture = new Data3DTexture(pixels, width, height, depth)
  texture.format = RedFormat
  texture.minFilter = texture.magFilter = LinearFilter
  texture.needsUpdate = true
  return texture
}
