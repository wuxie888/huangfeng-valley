import './title.css'
import { createHall } from './homeHall.js'
import { descentDuration, descentWorld } from './world/descent.js'
import { random, smooth } from './world/mesh.js'

const $ = (id) => document.getElementById(id)
// CSS variables used in the bundled stylesheet resolve relative URLs from
// assets/, while the art folder sits beside index.html.
const src = (name) => window.HFG_embedded?.[name] || new URL('./art/' + name + '.webp', document.baseURI).href
document.documentElement.style.setProperty('--home-bg', 'url("' + src('summit') + '")')
$('titleInk').src = src('lettering')

function burnish() {
  const canvas = $('specks'),
    ink = $('titleInk')
  const c = canvas.getContext('2d')
  const plate = document.createElement('canvas')
  plate.width = 446
  plate.height = 149
  const probe = plate.getContext('2d')
  probe.drawImage(ink, 0, 0, 446, 149)
  const pixels = probe.getImageData(0, 0, 446, 149).data
  const rand = random(2648)
  const seeds = []
  for (let i = 0; i < 7400; i++) {
    const x = rand(0, 446),
      y = rand(0, 149)
    if (pixels[4 * (446 * Math.floor(y) + Math.floor(x)) + 3] < 104) continue
    seeds.push([
      x / 446,
      y / 149,
      rand(0.31, 1.81),
      rand(0, 6.28),
      rand(0.21, 1.26),
      x / 1650 + rand(0, 0.168),
    ])
  }
  const embers = Array.from({ length: 97 }, () => [rand(0, 1), rand(0, 1), rand(0.25, 1.3), rand(0, 6.28)])
  return (time, t) => {
    const w = canvas.clientWidth,
      h = canvas.clientHeight
    if (w === 0 || h === 0) return
    const res = Math.min(1.75, devicePixelRatio)
    if (canvas.width !== Math.round(w * res) || canvas.height !== Math.round(h * res)) {
      canvas.width = Math.round(w * res)
      canvas.height = Math.round(h * res)
      c.setTransform(res, 0, 0, res, 0, 0)
    }
    c.clearRect(0, 0, w, h)
    c.fillStyle = '#ffda79'
    for (const [x, y, r, phase] of embers) {
      const a = phase + time * 0.46,
        life = (y + time * 0.026 * r) % 1
      const X = w * ((x + time * 0.012 * r + 0.02 * Math.sin(a) + 1) % 1)
      const Y = h * (1 - life)
      c.globalAlpha = (0.3 + 0.22 * Math.sin(3 * a)) * Math.sin(Math.PI * life) * (1 - smooth(t / 1.56))
      c.beginPath()
      c.arc(X, Y, r, 0, Math.PI * 2)
      c.fill()
    }
    if (t < 0 || t > 1.65) return
    const box = ink.getBoundingClientRect()
    c.fillStyle = '#ffe199'
    for (const [x, y, r, a, k, delay] of seeds) {
      const u = (t - delay) * 1.02
      if (u < 0 || u >= 1) continue
      const X = box.left + box.width * x + w * (0.21 * u * u * k + 0.045 * u * Math.sin(a + u * 5))
      const Y = box.top + box.height * y - h * (0.35 * u * u * k + 0.117 * u * Math.cos(a + u * 3))
      c.globalAlpha = (1 - u) * (0.82 + 0.17 * Math.sin(u * 12 + 5 * a))
      c.fillRect(X, Y, r * (1 + u), r)
    }
  }
}

export async function titleScreen(view, pilot, ui, sound, fx) {
  const screen = $('titleScreen')
  const home = descentWorld(view)
  const reduced = matchMedia('(prefers-reduced-motion:reduce)')
  let active = false,
    seconds = -1
  const settings = $('titleSettings'),
    group = document.querySelector('.mix-levels'),
    quality = document.querySelector('.quality')
  const hall = createHall({
    visit: (index) => leave(() => pilot.place(index)),
    onOpen() {
      sound.solo(true)
    },
    onClose() {
      sound.solo(false)
    },
  })
  await $('titleInk').decode()
  const sparkle = burnish()
  const iris = $('titleVeil')
  function leave(next) {
    active = false
    screen.hidden = true
    home.finish()
    delete document.body.dataset.home
    $('land').focus({ preventScroll: true })
    pilot.place(15, false)
    next()
    pilot.advance(0, pilot.clock, ui.input())
    sound.update(pilot, view.u.uNight.value, fx)
  }
  function show() {
    active = true
    seconds = -1
    ui.toTitle()
    view.u.uNight.value = view.u.uDusk.value = 0
    document.body.dataset.home = 'title'
    screen.hidden = false
    screen.removeAttribute('style')
    $('skipDescent').hidden = true
    screen.querySelector('.home-content').inert = false
    $('enterValley').disabled = false
    iris.style.opacity = ''
  }
  function land() {
    if (!active || seconds < 0) return
    leave(() => pilot.act())
  }
  function launch() {
    if (seconds >= 0 || !active) return
    seconds = 0
    document.body.dataset.home = 'descent'
    screen.querySelector('.home-content').inert = true
    $('skipDescent').hidden = false
    $('skipDescent').focus({ preventScroll: true })
    sound.activate()
    if (reduced.matches) land()
    else sound.event('departure')
  }
  $('backTitle').onclick = show
  $('enterValley').onclick = launch
  $('autoValley').onclick = () => leave(() => pilot.startTour())
  $('skipDescent').onclick = land
  $('openAtlas').onclick = () => hall.open('atlas')
  $('openMedia').onclick = () => hall.open('media')
  $('homeSettings').onclick = () => {
    settings.append(group, quality)
    settings.showModal()
    $('dismissSettings').focus({ preventScroll: true })
  }
  $('dismissSettings').onclick = () => settings.close()
  settings.addEventListener('close', () => {
    $('backTitle').before(group)
    $('menu').querySelector('.tools').before(quality)
  })
  settings.addEventListener('click', (e) => {
    if (e.target === settings && !settings.matches(':hover')) settings.close()
  })
  window.addEventListener('keydown', (e) => {
    if (
      !active ||
      e.altKey ||
      e.ctrlKey ||
      e.metaKey ||
      e.repeat ||
      hall.visible ||
      settings.open ||
      e.isComposing
    )
      return
    if (seconds >= 0) {
      if (['Escape', 'Enter', 'Space'].includes(e.code)) {
        e.preventDefault()
        land()
      }
      return
    }
    if (e.code === 'KeyM') $('sound').click()
    if (e.code === 'KeyG') $('autoValley').click()
    if (e.code === 'Escape') $('homeSettings').click()
    if (e.target instanceof HTMLButtonElement && e.target !== $('enterValley')) return
    if (e.code === 'Space' || e.code === 'Enter') {
      e.preventDefault()
      launch()
    }
  })
  function step(dt, time) {
    if (!active) return
    if (seconds >= 0) {
      const prev = seconds
      seconds += dt
      if (seconds >= descentDuration) {
        land()
        return
      }
      if (prev < 1.3 && seconds >= 1.3) sound.event('dive')
      if (prev < 4.31 && seconds >= 4.31) sound.event('breakthrough')
      if (prev < 1.83) {
        screen.style.setProperty('--uiOpacity', 1 - smooth(seconds / 0.42))
        screen.style.setProperty('--inkOpacity', 1 - smooth((seconds - 0.083) / 0.43))
        screen.style.setProperty('--lift', 15 * smooth(seconds / 0.73) + 'px')
        screen.style.setProperty('--shade', 1 - smooth(seconds / 1.22))
      }
    }
    const slow = reduced.matches
    if (!slow && seconds < 1.82) sparkle(time, seconds)
    home.draw(time, seconds, slow)
    const cam = view.camera
    pilot.eye.copy(cam.position)
    pilot.pitch = cam.rotation.x
    pilot.yaw = cam.rotation.y
    pilot.speed = 77 * smooth((seconds - 0.65) / 2.83) * (1 - smooth((seconds - 4) / 2.91))
    pilot.lift = 1 - smooth((seconds - 4.2) / 2.21)
  }
  return {
    show,
    step,
    get active() {
      return active
    },
    get elapsed() {
      return seconds
    },
    get raised() {
      return active ? smooth((seconds - 6.25) / 0.95) : 1
    },
    foreground: home.foreground,
    finish: home.finish,
  }
}
