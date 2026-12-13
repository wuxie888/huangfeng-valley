import './homeHall.css'
import {
  createElement,
  X,
  ChevronLeft,
  ChevronRight,
  Film,
  Music,
  Images,
  Compass,
  Play,
  Pause,
} from 'lucide'
import { plates } from '../tools/plates.mjs'

// The first two numbers are stable Pilot destinations and one-based gallery plates.
// Entries describe what the visitor can actually find in this interpretation of the valley.
const guide = [
  [
    0,
    2,
    '黄枫山门',
    '越国 · 太岳山',
    '山外人只见一溪清水。持令来客翻过手中黑牌，一面金书「升仙」，一面银书「令」。待金光照进水底，千级石阶才显出真容。',
  ],
  [
    16,
    6,
    '接引舟',
    '观云台 · 云海',
    '新弟子入谷，可搭一程接引舟。七裂枫旗在桅头转向，舟下便是成双的飞瀑。站在船头往上看，最高的那道飞檐已近在眼前。',
  ],
  [
    3,
    8,
    '黄枫殿',
    '主峰 · 殿前坪',
    '御剑至主峰，先在殿前石坪收剑。前殿供着一具浑仪，铜环上刻满星度。试着拨动它，窗外的群峰会从晨光里转入月色。',
  ],
  [
    17,
    10,
    '百机堂',
    '东峰 · 值守处',
    '新入门的弟子在此领差。值守弟子将木简推过案来，上面只写着照看药圃。要问那些花草的名字，还得去坊市借一册《草木图》。',
  ],
  [
    5,
    11,
    '百药园',
    '青石岭 · 竹舍',
    '两丘之间藏着一畦畦灵草，白雾把竹门遮得严严实实。持令进园，循小径走到田埂上。看园人留下的细渠，正好引山泉入畦。',
  ],
  [
    19,
    12,
    '巫钧山',
    '西峰 · 传送阵',
    '崖前一片红光，两个守阵弟子分立石坪两侧。越过光幕，踏入他们之间的圆阵。再睁眼时，足下的山石已经换成了白沙。',
  ],
  [
    21,
    14,
    '丹房',
    '岳麓殿 · 山腹',
    '岳麓殿有三条石道，循「丹」字便到炉前。地火一引，铜炉先亮起一道细纹。丹成之后，可从右侧登楼，看看前人留在卷边的批注。',
  ],
  [
    18,
    18,
    '坊市',
    '东谷 · 南街',
    '入暮，万宝楼的灯火先照到对街的五行书店。掌柜守着一册画有幽兰与山茶的旧书。沿街再往北走，散修已经摆开了摊子。',
  ],
  [
    25,
    16,
    '绿波洞',
    '东山 · 水幕',
    '修士登门拜访，先在大瀑前送一封传音符。水帘分开，石径尽头有鹿低头吃草。沿小径向左转，茶堂里还留着一盏热茶。',
  ],
  [
    12,
    20,
    '鸣钟桥',
    '洗尘溪 · 桥上',
    '站在桥头回望，来时的山路已隐在暮色里。敲一下檐下的铜钟，等余音散尽，溪流绕过石阶的声音又清楚了。',
  ],
].map(([place, plate, title, where, detail]) => ({ place, plate, title, where, detail }))

const album = plates.map(({ title, where, detail }, i) => ({ title, where, detail, plate: i + 1 }))
const tracks = [
  {
    track: 'sky',
    plate: 5,
    title: '枫起太岳',
    where: '山门 · 御剑',
    detail: '鼓声从太岳山下响起，一叶飞舟正越过云海。',
  },
  {
    track: 'life',
    plate: 18,
    title: '檐下春声',
    where: '坊市 · 药园',
    detail: '丝竹声沿着长街，穿过一盏盏初亮的灯。',
  },
]
const scenes = [
  [0, '一令开山'],
  [24, '御剑登舟'],
  [49, '暮入坊市'],
  [64.85, '百药园'],
  [76, '巫钧山'],
  [82, '丹房地火'],
  [88.6, '绿波洞'],
  [99.65, '鸣钟归谷'],
].map(([second, title]) => ({ second, title }))
const sections = { atlas: guide, film: scenes, music: tracks, gallery: album }
const art = (n) => asset(String(n).padStart(2, '0') + '.webp')
const asset = (filename) => window.HFG_hall?.[filename] || './hall/' + filename
const stamp = (seconds) =>
  [Math.floor(seconds / 60), Math.floor(seconds % 60)].map((i) => String(i).padStart(2, '0')).join(':')
const glyphs = { X, ChevronLeft, ChevronRight, Film, Music, Images, Compass, Play, Pause }
const icon = (name) => createElement(glyphs[name], { 'aria-hidden': 'true' })

export function createHall({ visit, onOpen, onClose }) {
  const hall = document.createElement('dialog')
  hall.id = 'homeHall'
  hall.setAttribute('aria-labelledby', 'hall-title')
  hall.innerHTML = `
    <div class="hall-shell">
      <header class="hall-head">
        <h2 id="hall-title"></h2>
        <nav aria-label="观影留声">
          <button data-section="film"><i data-glyph="Film"></i>实机短片</button>
          <button data-section="music"><i data-glyph="Music"></i>配乐</button>
          <button data-section="gallery"><i data-glyph="Images"></i>游山册</button>
        </nav>
        <button class="hall-close" aria-label="返回首页"><span>返回首页</span><i data-glyph="X"></i></button>
      </header>
      <div class="hall-spread">
        <div class="hall-feature">
          <div class="hall-frame"></div>
          <div class="hall-legend">
            <div class="hall-word" aria-live="polite">
              <strong></strong><span></span>
            </div>
            <div class="hall-pager">
              <button aria-label="上一幅"><i data-glyph="ChevronLeft"></i></button>
              <span></span>
              <button aria-label="下一幅"><i data-glyph="ChevronRight"></i></button>
            </div>
            <button class="hall-play" hidden></button>
          </div>
          <div class="hall-notes">
            <p></p>
            <button data-go><i data-glyph="Compass"></i>前往实地</button>
          </div>
          <p class="hall-error" role="alert" hidden></p>
        </div>
        <nav class="hall-index"></nav>
      </div>
    </div>`
  document.body.appendChild(hall)
  const $ = (selector) => hall.querySelector(selector)
  hall.querySelectorAll('[data-glyph]').forEach((el) => el.replaceWith(icon(el.dataset.glyph)))
  const tabs = $('.hall-head nav'),
    list = $('.hall-index'),
    frame = $('.hall-frame'),
    pager = $('.hall-pager'),
    action = $('[data-go]'),
    play = $('.hall-play'),
    error = $('.hall-error')
  const heading = $('.hall-word strong'),
    where = $('.hall-word span'),
    description = $('.hall-notes p')
  const photograph = new Image()
  photograph.draggable = false
  let section = '',
    position = 0,
    media = null,
    active = false,
    swipe = null

  function release() {
    if (!media) return
    const outgoing = media
    media = null
    outgoing.onplay = outgoing.onpause = outgoing.onerror = outgoing.ontimeupdate = null
    outgoing.pause()
    outgoing.removeAttribute('src')
    outgoing.load()
    outgoing.remove()
  }
  function finish() {
    if (!active) return
    active = false
    release()
    frame.replaceChildren()
    list.replaceChildren()
    photograph.removeAttribute('src')
    swipe = null
    onClose()
  }
  function close() {
    if (hall.open) hall.close()
    finish()
  }
  function showPlayer(src) {
    release()
    const film = section === 'film'
    const el = (media = document.createElement(film ? 'video' : 'audio'))
    el.setAttribute('aria-label', film ? '黄枫谷实机游览' : tracks[position].title)
    el.controls = true
    el.preload = 'metadata'
    if (film) {
      el.playsInline = true
      el.poster = art(4)
      el.ontimeupdate = () => {
        const cue = scenes.findLastIndex((item) => item.second <= el.currentTime + 0.005)
        if (cue >= 0 && cue !== position) mark(cue)
      }
    }
    const playback = () => {
      play.replaceChildren(icon(el.paused ? 'Play' : 'Pause'), el.paused ? '播放' : '暂停')
    }
    el.onplay = el.onpause = playback
    playback()
    el.onerror = () => {
      error.hidden = false
      error.textContent = '此浏览器无法播放这段' + (film ? '影片。' : '配乐。')
    }
    frame.appendChild(el)
    el.src = src
  }
  async function resume() {
    const player = media
    if (!player) return
    error.hidden = true
    try {
      await player.play()
    } catch (e) {
      if (media !== player || e.name === 'AbortError') return
      error.hidden = false
      error.textContent = '播放未能开始，请点播放器内的播放键重试。'
    }
  }
  function mark(i) {
    position = i
    Array.from(list.children).forEach((btn, n) => btn.setAttribute('aria-current', String(n === i)))
    const entry = list.children[i]
    // Keep the current chapter in view without moving the modal itself.
    const cell = entry.getBoundingClientRect(),
      rail = list.getBoundingClientRect()
    if (cell.left < rail.left - 1 || cell.right > rail.right + 1)
      list.scrollLeft += cell.left - rail.left - (list.clientWidth - cell.width) / 2
    if (cell.top < rail.top - 1 || cell.bottom > rail.bottom + 1)
      list.scrollTop += cell.top - rail.top - (list.clientHeight - cell.height) / 2
  }
  function display(i, selected = false) {
    const entries = sections[section]
    const n = (i + entries.length) % entries.length
    mark(n)
    const item = entries[n]
    error.hidden = true
    if (section === 'film') {
      if (selected) {
        media.currentTime = item.second
        resume()
      }
      return
    }
    photograph.alt = item.title + ' · ' + item.where
    photograph.src = art(item.plate)
    heading.textContent = item.title
    where.textContent = item.where
    description.textContent = item.detail
    $('.hall-pager span').textContent = n + 1 + ' / ' + entries.length
    if (section === 'music') {
      showPlayer(window.HFG_sound?.[item.track] || './sound/' + item.track + '.mp3')
      if (selected) resume()
    }
  }
  function chapter(item, i) {
    const b = document.createElement('button')
    const label = document.createElement('span')
    label.textContent = item.title
    if (section === 'film') {
      const time = document.createElement('time')
      time.textContent = stamp(Math.round(item.second))
      b.dataset.second = String(item.second)
      b.append(time)
    } else {
      const thumb = new Image()
      thumb.alt = ''
      thumb.loading = 'lazy'
      thumb.src = art(item.plate)
      b.append(thumb)
      if (section === 'atlas') b.dataset.place = String(item.place)
      if (section === 'music') b.dataset.track = item.track
      if (section === 'gallery') b.dataset.plate = String(item.plate)
    }
    b.append(label)
    b.onclick = () => display(i, true)
    return b
  }
  function choose(name) {
    release()
    hall.dataset.page = section = name
    const atlas = name === 'atlas',
      film = name === 'film'
    tabs.hidden = atlas
    tabs
      .querySelectorAll('button')
      .forEach((btn) => btn.setAttribute('aria-pressed', String(btn.dataset.section === name)))
    pager.hidden = film || name === 'music'
    play.hidden = !pager.hidden
    action.hidden = !atlas
    list.setAttribute(
      'aria-label',
      { atlas: '图鉴目录', film: '短片选段', music: '曲目', gallery: '游山册目录' }[name],
    )
    list.replaceChildren(...sections[name].map(chapter))
    list.scrollLeft = list.scrollTop = 0
    frame.replaceChildren()
    if (film) {
      heading.textContent = '御剑行'
      where.textContent = '实机游览 · 01:59'
      description.textContent = '从太岳山脚起行，乘接引舟过双瀑，入暮再回鸣钟桥。'
      showPlayer(asset('tour.mp4'))
    } else frame.append(photograph)
    display(0)
  }
  function open(mode) {
    if (!active) {
      active = true
      onOpen()
    }
    hall.dataset.mode = mode
    $('#hall-title').textContent = mode === 'atlas' ? '宗门图鉴' : '观影留声'
    if (!hall.open) hall.showModal()
    choose(mode === 'atlas' ? 'atlas' : 'film')
    hall.scrollTop = 0
    $('.hall-close').focus({ preventScroll: true })
  }
  play.onclick = () => (media?.paused ? resume() : media?.pause())
  action.onclick = () => {
    const dest = guide[position].place
    close()
    visit(dest)
  }
  tabs.querySelectorAll('button').forEach((btn) => {
    btn.onclick = () => {
      if (section !== btn.dataset.section) choose(btn.dataset.section)
    }
  })
  const step = (delta) => display(position + delta, true)
  pager.firstElementChild.onclick = () => step(-1)
  pager.lastElementChild.onclick = () => step(1)
  $('.hall-close').onclick = close
  hall.oncancel = (e) => {
    e.preventDefault()
    close()
  }
  hall.onclose = () => {
    if (!hall.open) finish()
  }
  hall.onkeydown = (e) => {
    e.stopPropagation()
    if (e.metaKey || e.ctrlKey || e.altKey || e.isComposing) return
    if (e.key === 'Escape') {
      e.preventDefault()
      close()
    } else if (e.target !== media && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) {
      e.preventDefault()
      step(e.key === 'ArrowLeft' ? -1 : 1)
    }
  }
  frame.addEventListener(
    'touchstart',
    (e) => {
      swipe = !pager.hidden && e.touches.length === 1 ? e.touches[0] : null
    },
    { passive: true },
  )
  frame.addEventListener(
    'touchend',
    (e) => {
      if (!swipe) return
      const dx = e.changedTouches[0].clientX - swipe.clientX,
        dy = e.changedTouches[0].clientY - swipe.clientY
      swipe = null
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.4) step(dx < 0 ? 1 : -1)
    },
    { passive: true },
  )
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) media?.pause()
  })
  return {
    open,
    close,
    get visible() {
      return hall.open
    },
  }
}
