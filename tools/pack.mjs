import {
  readFileSync as read,
  writeFileSync as write,
  mkdirSync,
  readdirSync,
  mkdtempSync,
  renameSync,
  rmSync,
} from 'node:fs'
import { resolve } from 'node:path'
import { execFileSync } from 'node:child_process'

const root = resolve('dist')
const out = resolve('成品')
mkdirSync(out, { recursive: true })
const text = (path) => read(resolve(root, path), 'utf8')
const uri = (file, mime) => 'data:' + mime + ';base64,' + read(resolve(root, file)).toString('base64')
let html = text('index.html')
// Fail closed on unexpected assets in the public directory or build output.
const permitted = [
  /^index\.html$/,
  /^credits\.txt$/,
  /^seal\.svg$/,
  /^cover-v1\.jpg$/,
  /^assets\/[\w-]+\.(?:js|css)$/,
  /^art\/[\w-]+\.webp$/,
  /^hall\/(?:\d\d\.webp|tour\.mp4)$/,
  /^fonts\/(?:ofl-(?:ma|song)\.txt|(?:ma|song)\.woff2)$/,
  /^sound\/(?:[\w-]+\.mp3|credits\.txt)$/,
]
function checkPublicFiles(directory, prefix = '') {
  for (const item of readdirSync(directory, { withFileTypes: true })) {
    const name = prefix + item.name
    if (item.isDirectory() && ['assets', 'art', 'hall', 'fonts', 'sound'].includes(name)) {
      checkPublicFiles(resolve(directory, item.name), name + '/')
    } else if (!item.isFile() || !permitted.some((rule) => rule.test(name))) {
      throw new Error('Unexpected file in static build: ' + name)
    }
  }
}
checkPublicFiles(root)
const jsFile = html.match(/<script [^>]*src="([^"]+)"/)[1]
const styleFile = html.match(/<link rel="stylesheet" [^>]*href="([^"]+)"/)[1]
const thirdParty = ['three', 'three-mesh-bvh', 'lucide', 'tailwindcss']
const artwork = {
  teak: 'teak_veneer',
  crag: 'rock_face_03',
  stone: 'rock_wall_03',
  brick: 'castle_brick_01',
  moss: 'mossy_rock',
  bark: 'knotted_pine_bark',
  ground: 'forest_floor',
  grass: 'grass_ground',
  straw: 'thatch_roof_angled',
  bamboo: 'bamboo_wall_03',
  loam: 'leaves_forest_ground',
  hill: 'aerial_grass_rock',
  marble: 'marble_cliff_04',
  sand: 'sand_03',
  coursing: 'rock_wall_12',
  pot: 'ceramic_pot',
  vase: 'antique_ceramic_vase_01',
  basket: 'wicker_basket_01',
  boulder: 'rock_moss_set_01',
}
const credits = [
  '黄枫谷 · 御剑行',
  '受忘语《凡人修仙传》启发的原创三维同人游览作品。场景比例、路线、建筑、人物和游历为创作演绎，未使用影视原片、游戏资源与配音。\n天空远景、部分草木、云气、地砖、石雕及梁枋纹样以及首页宗门远景、书法题字和分享封面使用 OpenAI 内置图像生成工具制作。',
  'Original project source code · MIT License\n' + text('../LICENSE'),
  text('../NOTICE.md'),
  text('sound/credits.txt'),
  'Models and photographic material maps from Poly Haven, CC0 1.0 https://polyhaven.com/license',
  ...Object.values(artwork).map((id) => 'https://polyhaven.com/a/' + id),
  'Terrain data. Mapzen Terrain Tiles. Global GMTED2010 and SRTM terrain data courtesy of the U.S. Geological Survey.\nhttps://github.com/tilezen/joerd/blob/master/docs/attribution.md\nTile N30E118, cropped, quantized and resampled as fictional landforms.\nhttps://s3.amazonaws.com/elevation-tiles-prod/skadi/N30/N30E118.hgt.gz',
  'The Metropolitan Museum of Art. Public Domain, Open Access (CC0).\nDai Benxiao, The Strange Pines of Mount Tiantai (1687), https://www.metmuseum.org/art/collection/search/41488\nZhang Xiong, Flower and Bird (1878), https://www.metmuseum.org/art/collection/search/36166\nMa Lin, Orchids, https://www.metmuseum.org/art/collection/search/40133\nUnidentified artist, Camellia Flowers, https://www.metmuseum.org/art/collection/search/51409\nUnidentified artist, Lotus, https://www.metmuseum.org/art/collection/search/51742',
  'Subset fonts from Google Fonts. Ma Shan Zheng and Noto Serif SC.',
  text('fonts/ofl-ma.txt'),
  text('fonts/ofl-song.txt'),
  ...thirdParty.map((name) => name + '\n' + text('../node_modules/' + name + '/LICENSE')),
].join('\n\n')
write(resolve(root, 'credits.txt'), credits)

const audio = Object.fromEntries(
  readdirSync(resolve(root, 'sound'))
    .filter((f) => f.endsWith('.mp3'))
    .map((f) => [f.slice(0, -4), uri('sound/' + f, 'audio/mpeg')]),
)
const hall = Object.fromEntries(
  readdirSync(resolve(root, 'hall'))
    .filter((f) => /\.(webp|mp4)$/.test(f))
    .map((f) => [f, uri('hall/' + f, f.endsWith('.mp4') ? 'video/mp4' : 'image/webp')]),
)
const pictures = Object.fromEntries(
  readdirSync(resolve(root, 'art'))
    .filter((f) => f.endsWith('.webp'))
    .map((f) => [f.slice(0, -5), uri('art/' + f, 'image/webp')]),
)
const css = text(styleFile).replaceAll(/\.\.\/fonts\/([\w-]+\.woff2)/g, (_, name) =>
  uri('fonts/' + name, 'font/woff2'),
)
const js = text(jsFile).replaceAll(/<\/script/gi, '<\\/script')
const bundled = html
  .replaceAll('./seal.svg', uri('seal.svg', 'image/svg+xml'))
  .replace(/<script type="module"[^>]+><\/script>/, '')
  .replace(/<link rel="stylesheet"[^>]+>/, () => '<style>' + css + '</style>')
  .replace(
    '</body>',
    () =>
      '<script type="module">window.HFG_hall=' +
      JSON.stringify(hall) +
      ';window.HFG_sound=' +
      JSON.stringify(audio) +
      ';window.HFG_embedded=' +
      JSON.stringify(pictures) +
      ';\n' +
      js +
      '</script>\n<!--\n' +
      credits.replaceAll('-->', '-- >') +
      '\n-->\n</body>',
  )
write(resolve(out, '黄枫谷.html'), bundled)
// Apply the same-origin policy only to the static build. The standalone
// download contains deliberately inlined script and CSS, and Vite dev uses HMR.
const policy = [
  "default-src 'none'",
  "base-uri 'none'",
  "form-action 'none'",
  "object-src 'none'",
  "script-src 'self'",
  "style-src 'self'",
  "img-src 'self' data:",
  "font-src 'self'",
  "connect-src 'self'",
  "media-src 'self'",
].join('; ')
const head = '<meta charset="utf-8" />'
if (!html.includes(head)) throw new Error('Static HTML is missing the charset marker')
write(
  resolve(root, 'index.html'),
  html.replace(
    head,
    head +
      '\n    <meta name="referrer" content="no-referrer" />' +
      '\n    <meta http-equiv="Content-Security-Policy" content="' +
      policy +
      '" />',
  ),
)

// Always create a fresh archive. Updating an older zip can preserve its
// host-specific owner IDs and extra timestamps even when -X is passed.
const temp = mkdtempSync(resolve(out, '.pack-'))
try {
  const zip = resolve(temp, 'site.zip')
  execFileSync('zip', ['-q', '-X', '-r', zip, '.', '-x', '*.DS_Store'], { cwd: root })
  renameSync(zip, resolve(out, '黄枫谷-静态站.zip'))
} finally {
  rmSync(temp, { recursive: true, force: true })
}
console.log('Offline file ready (' + (Buffer.byteLength(bundled) / 1048576).toFixed(2) + ' MiB).')
