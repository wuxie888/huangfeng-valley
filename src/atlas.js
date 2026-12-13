import { landHeight, riverZ, estates } from './world/terrain.js'
import { clamp, random, TAU, PI, cos, sin, mix } from './world/mesh.js'
import { reader } from './album.js'
import { places } from './travel.js'
import { errands, entryAt } from './journey.js'
const $ = (id) => document.getElementById(id)
const project = (x, z) => [(x + 226) / 0.75, (z + 277) / 0.715]
const sites = [
  [25, 350, -156, -63, -14],
  [19, -120, -155, 32, -44],
  [6, -37, -124, -9, 33],
  [3, 68, -168, -11, 41],
  [8, 126, -208, 32, -35],
  [5, -98, -35, -32, 38],
  [17, 168, -31, -10, 40],
  [18, 285, -73, 42, 36],
  [0, 0, 116, 0, 43],
  [1, 0, 2, 11, 40],
  [12, 0, 64, 98, -2],
  [16, -24, -55, 87, -10],
  [7, 199, -101, 46, 6],
]
function line(g, pts, tone, width, close = false) {
  g.beginPath()
  for (const q of pts) g.lineTo(...q)
  if (close) g.closePath()
  g.strokeStyle = tone
  g.lineWidth = width
  g.stroke()
}
function dot(g, x, y, r, c) {
  g.fillStyle = c
  g.beginPath()
  g.arc(x, y, r, 0, TAU)
  g.fill()
}
function pagoda(g, x, y, count, gate = false) {
  g.save()
  g.translate(x, y)
  const colors = ['#16413e', '#934729', '#684532']
  for (let j = 0; j < count; j++) {
    const u = 1 - j * 0.087
    g.save()
    g.translate(0, -j * 8.43)
    g.scale(u, u)
    const w = gate ? 21 : count > 2 ? 13 : 18
    g.fillStyle = gate ? '#9d4125' : colors[1]
    g.fillRect(-w * 0.6, -10, w * 1.2, 10)
    g.fillStyle = '#ffdf9e'
    for (let k = -2; k <= 2; k++) g.fillRect(k * w * 0.225 - 1.1, -7, 2.1, 4)
    if (j === 0) {
      g.fillStyle = '#152e2b'
      g.fillRect(-3, -7, 6, 7)
    }
    g.beginPath()
    g.moveTo(-w, -11)
    g.quadraticCurveTo(-w * 0.5, -8, -4, -16)
    g.lineTo(4, -16)
    g.quadraticCurveTo(w * 0.5, -8, w, -11)
    g.lineTo(w * 0.67, -7)
    g.lineTo(-w * 0.67, -7)
    g.closePath()
    g.fillStyle = colors[0]
    g.fill()
    g.strokeStyle = '#ead09d'
    g.lineWidth = 0.82
    g.stroke()
    g.restore()
  }
  g.restore()
}
function renderSurvey(canvas) {
  // Relief comes from exactly the triangles used to walk and fly. The small
  // shrines, stepped river inks and pictorial peaks form the drawn legend.
  const g = canvas.getContext('2d')
  g.setTransform(2, 0, 0, 2, 0, 0)
  const rng = random(5192)
  const w = 800,
    h = 700
  const scroll = g.createLinearGradient(0, 0, w, h)
  scroll.addColorStop(0, '#dbc09b')
  scroll.addColorStop(0.37, '#efe1bd')
  scroll.addColorStop(0.66, '#ede3c6')
  scroll.addColorStop(1, '#d2b78f')
  g.fillStyle = scroll
  g.fillRect(0, 0, w, h)
  g.lineJoin = 'round'
  g.lineCap = 'round'
  const pixels = g.getImageData(0, 0, w * 2, h * 2)
  const p = pixels.data
  for (let y = 0; y < h * 2; y += 2) {
    let prev = 0
    for (let x = 0; x < w * 2; x += 2) {
      const X = x * 0.375 - 226,
        Z = y * 0.3575 - 277
      const alt = landHeight(X, Z),
        rise = landHeight(X - 2.26, Z - 1.89) - alt
      const band = Math.floor((alt + 54) / 12.5)
      const ink = clamp((alt + 27) / 156, 0, 0.87)
      const shade = clamp(rise * 0.055, -0.106, 0.23)
      const valley = clamp((alt - 4) * 0.0026, 0, 0.161)
      const mark = band !== prev ? 0.18 : 0
      const k = clamp(ink * 0.372 + shade + mark + valley, 0.0, 0.82)
      prev = band
      for (let j = 0; j < 2; j++)
        for (let i = 0; i < 2; i++) {
          const a = ((y + j) * w * 2 + x + i) * 4
          let grain = rng(-7, 7)
          p[a] = mix(p[a], 34, k) + grain
          p[a + 1] = mix(p[a + 1], 84, k) + grain
          p[a + 2] = mix(p[a + 2], 81, k) + grain
        }
    }
  }
  g.putImageData(pixels, 0, 0)
  // Small broken ink washes describe the feet of the ridges.
  for (let i = 0; i < 6600; i++) {
    const x = rng(-229, 378),
      z = rng(-275, 226)
    let alt = landHeight(x, z)
    if (alt < -25 || alt > 148) continue
    const [u, v] = project(x, z)
    dot(g, u, v, rng(0.18, 1.74), i % 3 ? '#28534d31' : '#95803e3c')
  }
  for (const [x, z, h] of [
    [-165, -180, 89],
    [-82, -208, 66],
    [42, -241, 66],
    [157, -163, 54],
    [226, -190, 89],
    [298, -199, 49],
    [-158, 57, 94],
    [92, 128, 73],
    [174, 181, 65],
    [-69, 158, 74],
    [291, 48, 55],
  ]) {
    const [a, b] = project(x, z)
    for (let j = 0; j < 5; j++) {
      const X = a + (j - 2) * 16,
        Y = b + rng(-4, 8),
        H = h * (1.21 - 0.25 * Math.abs(j - 2)) * rng(0.78, 1.08)
      const contour = []
      for (let n = -14; n <= 14; n++) {
        const q = n / 14
        const z = rng(-4, 5)
        contour.push([X + 22 * q + z, Y - (1 - Math.pow(Math.abs(q), 0.514)) * H - z])
      }
      g.beginPath()
      for (const pt of contour) g.lineTo(...pt)
      const brush = g.createLinearGradient(X, Y - H, X, Y)
      brush.addColorStop(0, '#285452b0')
      brush.addColorStop(1, '#d4c69920')
      g.fillStyle = brush
      g.fill()
      line(g, contour, '#254d4a77', 1.05)
      for (let i = 0; i < 11; i++) {
        const [u, v] = contour[9 + i]
        line(
          g,
          [
            [u, v],
            [u + rng(-2, 4), v + 8],
            [u + rng(2, 7), v + rng(13, 22)],
          ],
          '#345b4844',
          0.84,
        )
      }
    }
  }
  const stream = Array.from({ length: 240 }, (_, i) => project(-210 + 2 * i, riverZ(-210 + 2 * i)))
  for (const [c, size] of [
    ['#395b52ba', 19],
    ['#e4ddbc', 16],
    ['#529c95c9', 14],
    ['#84b0a5be', 10],
    ['#cfe2ccbd', 1.2],
  ])
    line(g, stream, c, size)
  const paths = [
    [
      [0, 182],
      [0, 2],
      [-10, -60],
      [-37, -124],
      [-120, -155],
    ],
    [
      [-37, -124],
      [43, -124],
      [68, -124],
      [68, -168],
    ],
    [
      [168, -31],
      [166, -45],
      [198, -87],
      [199, -101],
    ],
  ]
  for (const route of paths) {
    const l = route.map((q) => project(...q))
    line(g, l, '#a28857', 7)
    line(g, l, '#fff0c3', 4)
    g.setLineDash([3, 5])
    line(g, l, '#b48946', 1.4)
    g.setLineDash([])
  }
  for (const [x, z] of estates) {
    const [u, v] = project(x, z)
    g.save()
    g.translate(u, v)
    g.scale(0.56, 0.56)
    g.globalAlpha = 0.53
    pagoda(g, -19, 0, 1)
    pagoda(g, 0, -4, 2)
    pagoda(g, 19, 0, 1)
    g.restore()
  }
  for (const [id, x, z] of sites) {
    const [u, v] = project(x, z)
    if (id === 16) {
      const t = [
        [u - 18, v - 4],
        [u - 12, v + 3],
        [u + 9, v + 4],
        [u + 19, v - 3],
      ]
      line(g, t, '#492d20', 4)
      g.fillStyle = '#ac5129'
      g.beginPath()
      g.moveTo(u - 9, v - 9)
      g.lineTo(u - 4, v - 29)
      g.lineTo(u + 14, v - 8)
      g.fill()
      line(
        g,
        [
          [u - 4, v - 33],
          [u - 4, v - 4],
        ],
        '#5f4125',
        1.8,
      )
    } else if (id === 5) {
      for (let j = 0; j < 3; j++)
        for (let k = 0; k < 2; k++) {
          g.fillStyle = (j + k) % 2 === 0 ? '#75834d' : '#a16936'
          g.fillRect(u - 21 + j * 15, v - 14 + k * 8, 13, 6)
        }
      pagoda(g, u, v - 15, 1)
    } else {
      if (id === 18 || id === 3) {
        pagoda(g, u - 24, v + 3, 1)
        pagoda(g, u + 24, v + 3, 1)
      }
      pagoda(g, u, v, id === 8 ? 5 : id === 3 ? 3 : [0, 6, 17, 18].includes(id) ? 2 : 1, id === 0)
    }
  }
  g.font = '34px MaShan'
  g.textAlign = 'center'
  g.fillStyle = '#385043'
  for (let [i, ch] of Array.from('太岳山脉').entries()) g.fillText(ch, 56, 71 + i * 38)
  g.fillStyle = '#a6482d'
  g.fillRect(43, 204, 29, 53)
  g.fillStyle = '#f6e0ad'
  g.font = '22px MaShan'
  g.fillText('越', 57, 227)
  g.fillText('国', 57, 249)
  const sigil = [730, 88]
  for (let j = 0; j < 8; j++) {
    const a = j * PI * 0.25,
      r = j % 2 === 0 ? 26 : 14
    line(
      g,
      [
        [730, 88],
        [730 + r * sin(a), 88 + r * cos(a)],
      ],
      '#38574c',
      1.4,
    )
  }
  g.beginPath()
  g.arc(...sigil, 16.8, 0, TAU)
  g.stroke()
  g.fillStyle = '#284b46'
  g.fillText('北', 730, 53)
  for (const i of [9, 14]) {
    g.strokeStyle = '#72563780'
    g.lineWidth = i === 9 ? 2.51 : 0.91
    g.strokeRect(i, i, w - i * 2, h - i * 2)
  }
}

export function fieldGuide({ log, fx, pilot, teleport, reset, menuToggle, lightNext, sound }) {
  const atlas = $('atlas'),
    engage = $('engage'),
    note = $('entry'),
    arrow = $('continue')
  let rendered = false,
    wait = null,
    noteTimer,
    last,
    cooldown = -Infinity
  let activePage = null,
    previousMap = false
  const album = reader(sound, reset, () => {
    if (previousMap) {
      previousMap = false
      open()
    } else {
      $('land').focus({ preventScroll: true })
      if (!note.hidden) hold(8300)
    }
  })
  function hold(ms) {
    clearTimeout(noteTimer)
    noteTimer = setTimeout(() => {
      note.hidden = true
    }, ms)
  }
  $('read').onclick = () => {
    clearTimeout(noteTimer)
    album.open(activePage)
  }
  $('reread').onclick = () => {
    previousMap = true
    close()
    album.open('book')
  }
  function refresh() {
    $('reread').hidden = !log.stamps.has('book')
    $('score').textContent = log.stamps.size + ' / ' + errands.length
    for (const el of $('marks').children) {
      const on = log.stamps.has(el.dataset.key)
      el.classList.toggle('done', on)
      el.setAttribute('aria-label', el.title + (on ? '，已完成' : '，未完成'))
    }
    const next = log.next()
    $('story').textContent = next
      ? next.name + ' · ' + next.hint + '。'
      : '五印齐了。可往传功阁静坐，也可登舟看满谷秋色。'
    $('nextPlace').textContent = next ? '前往' + next.name : '回到观云台'
  }
  function quiet() {
    cooldown = -Infinity
    wait = null
    engage.hidden = true
    note.hidden = true
    clearTimeout(noteTimer)
    last = null
  }
  function close() {
    if (album.visible) {
      album.close()
      return
    }
    if (atlas.open) atlas.close()
    reset()
    $('land').focus({ preventScroll: true })
  }
  function prepare() {
    quiet()
    if (atlas.open) close()
  }
  const go = (i) => teleport(() => pilot.place(i))
  const placePin = (el, x, y) => {
    el.style.left = clamp(x / 8, 2, 98) + '%'
    el.style.top = clamp(y / 7, 2, 98) + '%'
  }
  for (const [i, x, z, dx, dy] of sites) {
    const el = document.createElement('button')
    el.textContent = places[i].name
    el.onclick = () => go(i)
    el.dataset.site = i
    const [u, v] = project(x, z)
    placePin(el, u + dx, v + dy)
    $('markers').append(el)
  }
  for (const item of errands) {
    const btn = document.createElement('button')
    btn.dataset.key = item.id
    btn.textContent = item.verb
    btn.title = item.name + ' · ' + item.action
    btn.onclick = () => go(item.site)
    $('marks').append(btn)
  }
  function open() {
    menuToggle(false)
    if (!rendered) {
      renderSurvey($('map').querySelector('canvas'))
      rendered = true
    }
    const { x, y, z } = pilot.eye
    placePin($('you'), ...project(...(y < -143 ? [-120, -155] : [x, z])))
    refresh()
    atlas.showModal()
    atlas.scrollTop = 0
    $('closeAtlas').focus({ preventScroll: true })
  }
  function next() {
    go(log.next()?.site ?? 1)
  }
  $('atlasOpen').onclick = open
  $('mapFromMenu').onclick = open
  $('nextPlace').onclick = next
  $('boardShip').onclick = () => go(16)
  $('daybook').onclick = () => {
    close()
    menuToggle(true)
  }
  $('closeAtlas').onclick = close
  atlas.addEventListener('cancel', (e) => {
    e.preventDefault()
    close()
  })
  atlas.addEventListener('click', (e) => {
    if (e.target === atlas) close()
  })
  refresh()
  const board = { id: 'board', action: '登上接引舟' }
  function near() {
    if (pilot.canBoard()) return board
    if (!['foot', 'cave'].includes(pilot.phase)) return null
    return entryAt(pilot.eye, fx.isOpen(pilot.clock))
  }
  function write(item, gained) {
    note.querySelector('strong').textContent = item.title + (gained ? '　' + log.stamps.size + ' / 5' : '')
    note.querySelector('p').textContent = item.text
    arrow.hidden = !item.site
    arrow.textContent = log.next() ? '前往' + log.next().name + '　›' : '翻阅手记　›'
    arrow.onclick = () => (log.next() ? next() : open())
    activePage = item.id
    $('read').hidden = !['book', 'scroll'].includes(item.id)
    note.hidden = false
    hold(!$('read').hidden ? 20000 : item.site ? 13200 : 5700)
  }
  function act() {
    const item = near()
    if (!item || wait) return
    if (item === board) {
      pilot.land()
      return
    }
    if (item.id === activePage && cooldown > pilot.clock) return
    cooldown = pilot.clock + 0.9
    const id = item.id
    fx.activate(id, pilot)
    sound.event(id)
    if (id === 'rest' || id === 'clock') lightNext()
    if (id === 'transport') {
      wait = item
      engage.hidden = true
      note.hidden = true
      last = null
      return
    }
    const gained = log.record(id)
    if (gained) refresh()
    write(item, gained)
  }
  engage.onclick = () => {
    engage.blur()
    act()
  }
  function tick() {
    if (wait) {
      if (near() !== wait) {
        wait = null
      } else if (fx.age('transport', pilot.clock) >= 1.04) {
        const item = wait
        teleport(() => {
          pilot.place(20)
          const gained = log.record(item.id)
          refresh()
          write(item, gained)
        })
        return
      } else return
    }
    const target = near()
    const current = !note.hidden && target?.id === activePage ? null : target
    if (current !== last) {
      last = current
      if (current) engage.querySelector('span').textContent = current.action
      engage.hidden = !current
    }
  }
  return {
    act,
    tick,
    prepare,
    quiet,
    open,
    close,
    get visible() {
      return atlas.open || album.visible
    },
  }
}
