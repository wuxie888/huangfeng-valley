import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const page = 'https://wuxie888.github.io/huangfeng-valley/'
const cover = 'cover-v1.jpg'

// Skip length-prefixed JPEG segments until the baseline or progressive frame header.
function jpegSize(bytes) {
  assert.equal(bytes.readUInt16BE(0), 0xffd8, 'Missing JPEG signature')
  for (let pos = 2; pos < bytes.length;) {
    assert.equal(bytes[pos++], 0xff, 'Invalid JPEG marker')
    while (bytes[pos] === 0xff) pos++
    const marker = bytes[pos++]
    if (marker === 0xc0 || marker === 0xc2)
      return { width: bytes.readUInt16BE(pos + 5), height: bytes.readUInt16BE(pos + 3) }
    if (marker === 0xda || marker === 0xd9) break
    const size = bytes.readUInt16BE(pos)
    assert.ok(size >= 2, 'Invalid JPEG segment')
    pos += size
  }
  assert.fail('Missing JPEG frame header')
}

test('Static Open Graph and X cards share the published Pages URL and JPEG', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8')
  const head = html
    .replace(/<!--[\s\S]*?-->|<script\b[^>]*>[\s\S]*?<\/script>/gi, '')
    .match(/<head\b[^>]*>([\s\S]*?)<\/head>/i)[1]
  const tags = [...head.matchAll(/<(meta|link)\b[^>]*>/gi)].map(([tag, element]) => {
    const attrs = [...tag.matchAll(/\s([\w-]+)\s*=\s*(["'])(.*?)\2/gs)]
    return { element, ...Object.fromEntries(attrs.map(([, key, , value]) => [key, value])) }
  })
  function get(key) {
    const field = key.startsWith('og:') ? 'property' : 'name'
    const matches = tags.filter((tag) => tag.element === 'meta' && tag[field] === key)
    assert.equal(matches.length, 1, key)
    assert.ok(matches[0].content?.trim(), key)
    return matches[0].content
  }
  const canonical = tags.filter((tag) => tag.element === 'link' && tag.rel === 'canonical')
  assert.deepEqual(
    canonical.map((tag) => tag.href),
    [page],
  )
  assert.equal(get('og:url'), page)
  assert.equal(get('twitter:card'), 'summary_large_image')
  for (const key of ['title', 'description', 'image', 'image:alt'])
    assert.equal(get('twitter:' + key), get('og:' + key), key)
  assert.equal(get('og:image'), page + cover)
  assert.equal(get('og:image:secure_url'), get('og:image'))
  assert.equal(get('og:image:type'), 'image/jpeg')
  const bytes = readFileSync(new URL('../public/' + cover, import.meta.url))
  assert.ok(bytes.length < 5_000_000, 'Cover must be under 5 MB')
  const { width, height } = jpegSize(bytes)
  assert.equal(width, 2 * height, 'Cover should keep the 2:1 layout')
  assert.equal(get('og:image:width'), String(width))
  assert.equal(get('og:image:height'), String(height))
})
