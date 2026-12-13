import {
  createElement,
  Volume2,
  VolumeX,
  Maximize,
  Minimize,
  Menu,
  X,
  Pause,
  Wind,
  Sun,
  Sunset,
  Moon,
  Camera,
  Eye,
  EyeOff,
  ChevronUp,
  ChevronDown,
  Feather,
  Map as MapIcon,
  BookOpen,
  Film,
  Settings2,
  ChevronsRight,
  House,
} from 'lucide'
import { fieldGuide } from './atlas.js'
import { places, duration } from './travel.js'
const icons = {
  sound: Volume2,
  off: VolumeX,
  full: Maximize,
  exit: Minimize,
  menu: Menu,
  close: X,
  pause: Pause,
  wind: Wind,
  sun: Sun,
  dusk: Sunset,
  moon: Moon,
  camera: Camera,
  eye: Eye,
  eyeOff: EyeOff,
  up: ChevronUp,
  down: ChevronDown,
  tour: Feather,
  map: MapIcon,
  book: BookOpen,
  reel: Film,
  settings: Settings2,
  skip: ChevronsRight,
  home: House,
}
const $ = (id) => document.getElementById(id)
const icon = (el, key) => el.replaceChildren(createElement(icons[key]))
// Small brass cloud terminals for the single primary action.
const ornament = `<svg viewBox="0 0 124 18" aria-hidden="true" fill="currentColor">
<path d="M0 9.3 49 8C54 8 53 2.2 61 3c4-4 12-4 16.2 1.8 4.9-2.3 10-1.1 12.2 2.7L124 9l-38 1c-2.9-4.7-7.4-4-9 .2C75 3 69 1.6 65 4.8c7-1 9.8 5.1 7.3 9.1-2.5 4-10 5.2-15.1.5-4.1-3.8-7-3.7-14.9-4ZM61 7c-2.4-1-5 1.2-2.1 4.6 4 4.9 12.5 3.8 11.1-2.1-.7-3.2-5.4-3.6-6.5-1.2 1.1-.6 4.9-.3 3.9 2.1-1.6 3.6-8.1.5-6.4-3.4Z" fill-rule="evenodd"/></svg>`

export function interfaceFor(sound, view, selectQuality, touch, log, fx) {
  const canvas = $('land'),
    menu = $('menu'),
    action = $('action'),
    hint = $('hint'),
    caption = $('caption')
  const keys = new Set(),
    sticks = { x: 0, y: 0 },
    buttons = new Set()
  let guide
  let titleTimer, hintTimer, hideTimer, toastTimer, pointer, padId
  let pilot,
    fade = false,
    light = 0,
    hidden = false
  let lastPlace = -1
  document.body.classList.toggle('touch', touch)
  document.querySelectorAll('[data-icon]').forEach((el) => icon(el, el.dataset.icon))
  action.insertAdjacentHTML('afterbegin', ornament)
  action.insertAdjacentHTML('beforeend', ornament)
  if (!document.fullscreenEnabled && !document.webkitFullscreenEnabled) $('full').hidden = true
  function notice(msg) {
    $('notice').textContent = msg
    $('notice').classList.add('appear')
    clearTimeout(toastTimer)
    toastTimer = setTimeout(() => $('notice').classList.remove('appear'), 2250)
  }
  function title(name, seconds = 4) {
    caption.classList.remove('appear')
    caption.querySelector('h1').textContent = name
    void caption.offsetWidth
    caption.classList.add('appear')
    clearTimeout(titleTimer)
    titleTimer = setTimeout(() => caption.classList.remove('appear'), seconds * 1000)
  }
  function prompt(str, msec = 6800) {
    clearTimeout(hintTimer)
    clearTimeout(hideTimer)
    hint.hidden = !str
    hint.textContent = str || ''
    hint.style.opacity = '1'
    if (str)
      hintTimer = setTimeout(() => {
        hint.style.opacity = '0'
        hideTimer = setTimeout(() => (hint.hidden = true), 650)
      }, msec)
  }
  function phase(p) {
    guide?.quiet()
    document.body.dataset.phase = p
    caption.querySelector('.seal').textContent = ['hidden', 'reveal'].includes(p) ? '越国' : '太岳'
    const actions = {
      cave: '回到巫钧山',
      hidden: '祭出升仙令',
      reveal: '直抵山门',
      deck: touch ? '御剑离舟' : '空格御剑离舟',
      gate: '步入山门',
      walk: '跳过',
      terrace: touch ? '御剑而行' : '按下空格，御剑而行',
      foot: touch ? '御剑' : '空格御剑',
    }
    action.hidden = !actions[p]
    action.querySelector('span').textContent = actions[p] || ''
    $('tourStop').hidden = p !== 'tour'
    $('tour').querySelector('span span').textContent = p === 'tour' ? '接管飞剑' : '云游全谷'
    $('tour').querySelector('small').textContent =
      p === 'tour' ? '结束云游' : '自动御剑 · ' + duration + ' 秒'
    if (['walk', 'launch', 'tour', 'hidden', 'reveal', 'gate'].includes(p)) {
      caption.classList.remove('appear')
      lastPlace = -1
    }
    prompt('')
    if (p === 'hidden') title('太岳山脉', 120)
    if (p === 'flight' && lastPlace < 2)
      prompt(
        touch
          ? '左手移动　右手环顾'
          : 'W A S D 移动　·　拖动环顾　·　E 升 Q 降　·　Shift 加速　·　F 收剑　·　N 山河图',
      )
  }
  function signal(id, value) {
    switch (id) {
      case 'leaveCavern':
        teleport(() => pilot.place(19))
        break
      case 'notice':
        notice(value)
        break
      case 'phase':
        phase(value)
        break
      case 'arrive':
        lastPlace = value
        if (value > 1) prompt('')
        if (value === 16)
          prompt(touch ? '左手在船头走动，右手环顾山水' : 'W A S D 在船头走动　·　拖动环顾', 5100)
        if (value === 1) {
          title('黄枫谷', 5.7)
          prompt(touch ? '轻点船身登舟　·　点地图领差' : '点击船身登舟　·　N 山河图　·　G 自动云游', 7800)
        } else if (value !== 0 && value !== 15) title(places[value].name, 3.5)
        break
      default:
        sound.event(id)
    }
  }
  function reset() {
    keys.clear()
    buttons.clear()
    sticks.x = sticks.y = 0
    pointer = null
    padId = null
    $('pad').firstElementChild.style.transform = ''
  }
  function menuToggle(on = !menu.open) {
    reset()
    if (on) {
      menu.showModal()
      menu.scrollTop = 0
      $('close').focus({ preventScroll: true })
    } else {
      menu.close()
      canvas.focus({ preventScroll: true })
    }
  }
  function teleport(fn) {
    guide?.prepare()
    menuToggle(false)
    fade = true
    view.post.glare.value = 0.7
    window.setTimeout(() => {
      fn()
      view.post.glare.value = 0.43
      fade = false
    }, 100)
  }
  function toggleAll(value = !hidden) {
    hidden = value
    document.body.classList.toggle('clear', hidden)
    $('returnUI').hidden = !(hidden && touch)
    if (!hidden) canvas.focus()
  }
  function mute() {
    sound.mute(sound.enabled)
    $('sound').setAttribute('aria-label', sound.enabled ? '静音' : '开启声音')
    $('sound').setAttribute('aria-pressed', String(sound.enabled))
    icon($('sound'), sound.enabled ? 'sound' : 'off')
  }
  async function full() {
    try {
      if (document.fullscreenElement || document.webkitFullscreenElement)
        await (document.exitFullscreen || document.webkitExitFullscreen).call(document)
      else {
        const root = document.documentElement
        await (root.requestFullscreen || root.webkitRequestFullscreen).call(root)
      }
    } catch {
      notice('当前浏览器未允许全屏')
    }
  }
  function fullChange() {
    const yes = !!(document.fullscreenElement || document.webkitFullscreenElement)
    $('full').setAttribute('aria-label', yes ? '退出全屏' : '全屏')
    icon($('full'), yes ? 'exit' : 'full')
  }
  document.addEventListener('fullscreenchange', fullChange)
  document.addEventListener('webkitfullscreenchange', fullChange)
  function cycle(n) {
    light = n
    document
      .querySelectorAll('[data-light]')
      .forEach((el) => el.setAttribute('aria-pressed', String(+el.dataset.light === n)))
  }
  function startTour() {
    if (pilot.phase === 'tour') {
      menuToggle(false)
      pilot.resume()
    } else teleport(() => pilot.startTour())
  }
  function picture() {
    if (menu.open) menuToggle(false)
    const previous = hidden
    hidden = true
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        view.draw()
        canvas.toBlob((blob) => {
          if (!blob) {
            notice('留影失败')
            return
          }
          const link = document.createElement('a')
          link.href = URL.createObjectURL(blob)
          link.download = '黄枫谷-' + ['晨光', '暮霞', '月夜'][light] + '-' + Date.now() + '.png'
          link.click()
          setTimeout(() => URL.revokeObjectURL(link.href), 20000)
          if (!previous) notice('留影已生成')
        })
        hidden = previous
      }),
    )
  }
  function bind() {
    guide = fieldGuide({
      log,
      fx,
      pilot,
      teleport,
      reset,
      menuToggle,
      lightNext: () => cycle((light + 1) % 3),
      sound,
    })
    const click = (el, fn) =>
      $(el).addEventListener('click', (e) => {
        e.currentTarget.blur()
        fn()
      })
    click('sound', mute)
    click('full', full)
    click('settings', () => menuToggle(true))
    click('close', () => menuToggle(false))
    click('hide', () => {
      menuToggle(false)
      toggleAll(true)
    })
    click('returnUI', () => toggleAll(false))
    click('tour', startTour)
    click('tourStop', () => pilot.resume())
    click('capture', picture)
    click('action', () => pilot.act())
    click('foot', () => pilot.land())
    // Keep arrival ids stable for routes. Present the paths in travelling order.
    const order = [
      15, 0, 1, 14, 16, 3, 17, 6, 5, 23, 18, 22, 24, 19, 20, 21, 25, 2, 4, 7, 8, 13, 9, 10, 11, 12,
    ]
    order.forEach((i) => {
      const place = places[i]
      const link = document.createElement('button')
      link.textContent = place.name
      link.addEventListener('click', () => teleport(() => pilot.place(i)))
      $('places').append(link)
    })
    document.querySelectorAll('[data-light]').forEach((el) => (el.onclick = () => cycle(+el.dataset.light)))
    document.querySelectorAll('[data-level]').forEach(
      (el) =>
        (el.onclick = () => {
          document
            .querySelectorAll('[data-level]')
            .forEach((btn) => btn.setAttribute('aria-pressed', String(el === btn)))
          selectQuality(+el.dataset.level)
        }),
    )
    menu.addEventListener('cancel', (e) => {
      e.preventDefault()
      menuToggle(false)
    })
    menu.addEventListener('click', (e) => {
      if (e.target === menu && e.clientX < menu.getBoundingClientRect().left) menuToggle(false)
    })
    cycle(0)
    for (const id of ['music', 'world']) {
      const input = $(id + 'Volume')
      input.value = String(sound.levels[id])
      const display = () => {
        $(id + 'Value').textContent = input.value + '%'
        input.setAttribute('aria-valuetext', input.value + '%')
      }
      display()
      input.oninput = () => {
        sound.volume(id, Number(input.value))
        display()
      }
    }
    for (let event of ['keydown', 'pointerdown', 'pointerup'])
      window.addEventListener(event, () => sound.activate(), { capture: true })
    window.addEventListener('blur', reset)
    document.addEventListener('visibilitychange', () => {
      reset()
      sound.visibility(document.hidden)
    })
    window.addEventListener('keydown', (e) => {
      if (document.body.dataset.home) return
      if (e.metaKey || e.ctrlKey || e.altKey || e.isComposing) return
      const key = e.code
      if (fade) return
      if (key === 'KeyN' && !e.repeat) {
        if (guide.visible) guide.close()
        else guide.open()
        return
      }
      if (menu.open || guide.visible) return
      if (e.target instanceof HTMLButtonElement && ['Enter', 'Space'].includes(key)) return
      if (['Space', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowUp'].includes(key)) e.preventDefault()
      if (e.repeat) return
      if (key === 'Escape') {
        e.preventDefault()
        if (hidden) toggleAll(false)
        else menuToggle(true)
        return
      }
      if (key === 'KeyM') mute()
      if (key === 'KeyH') toggleAll()
      if (key === 'KeyP') picture()
      if (key === 'KeyG') startTour()
      if (key === 'KeyT') cycle((light + 1) % 3)
      if (key === 'KeyF') {
        if (pilot.phase === 'flight') pilot.land()
        else guide.act()
      }
      if (key === 'KeyR') teleport(() => pilot.place(1))
      if (key === 'Space' || key === 'Enter') {
        let was = pilot.phase
        pilot.act()
        if (was !== 'flight') return
      }
      keys.add(key)
    })
    window.addEventListener('keyup', (e) => keys.delete(e.code))
    canvas.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'touch' && !touch) {
        touch = true
        document.body.classList.add('touch')
        phase(pilot.phase)
      }
      if (pointer || e.button !== 0) return
      canvas.setPointerCapture(e.pointerId)
      const box = canvas.getBoundingClientRect()
      const aboard =
        !hidden &&
        !fade &&
        pilot.picksFerry(
          (2 * (e.clientX - box.left)) / box.width - 1,
          1 - (2 * (e.clientY - box.top)) / box.height,
        )
      pointer = { id: e.pointerId, x: e.clientX, y: e.clientY, total: 0, aboard }
    })
    canvas.addEventListener('pointermove', (e) => {
      if (!pointer || pointer.id !== e.pointerId) return
      const dx = e.clientX - pointer.x,
        dy = e.clientY - pointer.y
      pointer.x = e.clientX
      pointer.y = e.clientY
      pointer.total += Math.hypot(dx, dy)
      const sensitivity = Math.min(0.0062, 2.6 / Math.min(canvas.clientHeight, canvas.clientWidth))
      if (pointer.total > 3) pilot.drag(dx * sensitivity, dy * sensitivity)
    })
    canvas.addEventListener('pointerup', (e) => {
      if (!pointer || pointer.id !== e.pointerId) return
      if (pointer.total < 6) {
        if (hidden) toggleAll(false)
        else if (pilot.phase === 'gate' || pilot.phase === 'hidden') pilot.act()
        else if (pilot.phase === 'tour') pilot.resume()
        else if (pointer.aboard && pilot.active) teleport(() => pilot.place(16))
      }
      pointer = null
    })
    canvas.addEventListener('lostpointercapture', (e) => {
      if (pointer?.id === e.pointerId) pointer = null
    })
    canvas.addEventListener('contextmenu', (e) => e.preventDefault())
    const pad = $('pad')
    function push(e) {
      if (e.pointerId !== padId) return
      const r = pad.getBoundingClientRect(),
        x = e.clientX - r.x - r.width * 0.5,
        y = e.clientY - r.y - r.height * 0.5
      const f = Math.max(35, Math.hypot(x, y))
      sticks.x = x / f
      sticks.y = y / f
      pad.firstElementChild.style.transform = `translate(${sticks.x * 32}px,${sticks.y * 32}px)`
    }
    pad.onpointerdown = (e) => {
      padId = e.pointerId
      pad.setPointerCapture(padId)
      push(e)
    }
    pad.onpointermove = push
    pad.onlostpointercapture = () => {
      sticks.x = sticks.y = 0
      pad.firstElementChild.style.transform = ''
      padId = null
    }
    for (let id of ['faster', 'up', 'down']) {
      let el = $(id)
      el.onpointerdown = (e) => {
        el.setPointerCapture(e.pointerId)
        buttons.add(id)
      }
      el.onlostpointercapture = () => buttons.delete(id)
    }
  }
  const is = (k) => (keys.has(k) ? 1 : 0)
  return {
    signal,
    toTitle() {
      guide.prepare()
      menuToggle(false)
      cycle(0)
      toggleAll(false)
      reset()
      pilot.place(15, false)
    },
    bind(p) {
      pilot = p
      bind()
    },
    get paused() {
      return menu.open || guide?.visible || fade
    },
    get hidden() {
      return hidden
    },
    get light() {
      return light
    },
    visit() {
      if (menu.open || guide.visible || fade) return
      guide.tick()
      if (!pilot.active && !['tour'].includes(pilot.phase)) return
      if (pilot.phase === 'terrace') return
      const p = pilot.eye
      let best = 43,
        index = -1
      for (let i = 2; i < places.length; i++) {
        if (i === 15 || i === 16) continue
        let [x, y, z] = places[i].pos
        let d = Math.hypot(x - p.x, y - p.y, z - p.z)
        if (d < best) {
          index = i
          best = d
        }
      }
      if (best < 17 && index !== lastPlace && pilot.clock > 5) {
        lastPlace = index
        title(places[index].name, 2.6)
      }
    },
    input: () => ({
      forward: is('KeyW') - is('KeyS') - sticks.y,
      side: is('KeyD') - is('KeyA') + sticks.x,
      up:
        Math.max(is('KeyE'), is('Space'), +buttons.has('up')) -
        Math.max(is('KeyQ'), is('KeyC'), +buttons.has('down')),
      boost: keys.has('ShiftLeft') || keys.has('ShiftRight') || buttons.has('faster'),
      turn: is('ArrowRight') - is('ArrowLeft'),
      tilt: is('ArrowDown') - is('ArrowUp'),
    }),
  }
}
