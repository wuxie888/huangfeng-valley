// Skadi 1 arc second N30E118 tile. Extract just a small part of the massif.
// The game samples this field at a compressed, fictional horizontal scale.
import { readFileSync, writeFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
const data = gunzipSync(readFileSync(process.argv[2]))
if (data.length !== 3601 * 3601 * 2) throw Error('Expected 3601 × 3601 × 16 bit DEM')
const out = Buffer.alloc(513 * 513)
for (let z = 0; z < 513; z++)
  for (let x = 0; x < 513; x++) {
    const h = data.readInt16BE(2 * ((2840 + z) * 3601 + 335 + x))
    if (h < 0 || h > 2040) throw Error('No elevation sample')
    out[z * 513 + x] = Math.round(h / 8)
  }
writeFileSync(
  'src/world/huangshan.js',
  '// Mapzen Terrain Tiles / USGS SRTM, processed by tools/elevation.mjs\nexport const dem = atob("' +
    out.toString('base64') +
    '")\n',
)
