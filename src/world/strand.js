import { random, PI, TAU, sin, cos, abs, shade, K, mix } from './mesh.js'
import { landHeight, waterLevel } from './terrain.js'
import { rock } from './mountains.js'
import { pine, grass, scrub } from './grove.js'
import { prop } from './props.js'
export function strand(b) {
  const rng = random(1730)
  for (let x = -304; x <= 272; x += 3.32)
    for (let z = -132; z <= 9; z += 2.19) {
      const xx = x + rng(-1, 1),
        zz = z + rng(-1, 1)
      const y = landHeight(xx, zz)
      if (y < waterLevel - 0.51 || y > waterLevel + 5) continue
      if ((xx > 65 && xx < 82 && zz < -77) || (xx < -96 && xx > -114 && zz < -104)) continue
      const r = rng(0.6, 2.69)
      const dist = Math.min(abs(y - waterLevel), 5)
      rock(b, xx, y - r * 0.348, zz, r * 1.123, r * 0.8, r * rng(0.68, 1.21), true, 8)
      for (let s = 0; s < 3; s++) {
        const a = rng(0, TAU),
          u = xx + r * 0.93 * cos(a),
          v = zz + r * 0.743 * sin(a),
          h = landHeight(u, v)
        if (h < waterLevel - 0.95 || h > waterLevel + 6) continue
        rock(b, u, h - 0.11, v, r * 0.5, r * 0.42, r * 0.33, true, 7)
        if (h > waterLevel + 0.09)
          scrub(b, u, h + 0.04, v, r * 0.993, s === 0 ? K.fern : K.shrub, s === 2 ? 0xdfa440 : 0x699056, 3)
      }
      if (rng() < 0.26 && dist > 1.9) pine(b, xx, y + r * 0.32, zz, r * 2.24, xx, 0)
    }
  for (const [x, z, w] of [
    [73, -88, 13],
    [-106, -118, 9],
    [186, -60, 10],
  ]) {
    for (let j = 0; j < 62; j++) {
      let theta = rng(0.12, PI - 0.12),
        l = rng(w * 0.45, w * 1.42)
      if (Math.abs(cos(theta)) < 0.55) continue
      const u = x + l * cos(theta),
        v = z + l * sin(theta) * 0.76
      const r = rng(0.239, 1.66)
      if (j % 5 === 0) prop(b, 3 + (j % 6), u, waterLevel - r * 0.82, v, r * 1.26, rng(0, 6))
      else rock(b, u, waterLevel - 0.34, v, r, r * 0.9, r * 0.78, true)
    }
  }
}
