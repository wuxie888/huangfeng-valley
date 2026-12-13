import './style.css'
import { titleScreen } from './title.js'
import { rituals } from './world/rituals.js'
import { journal } from './journey.js'
import { installCavern } from './world/cavern.js'
import { wildMountain } from './world/wild.js'
import { forest } from './world/forest.js'
import { loadArt, createView } from './view/render.js'
import { buildValley } from './world/valley.js'
import { haze, water } from './world/water.js'
import { spirits } from './world/spirits.js'
import { flyingSword } from './world/flight.js'
import { Soundscape } from './audio.js'
import { Landscape, Pilot } from './travel.js'
import { interfaceFor } from './interface.js'
import { mix } from './world/mesh.js'

const canvas = document.getElementById('land')
const curtain = document.getElementById('loading')
const progress = (t, text) => {
  curtain.querySelector('i').style.width = 100 * t + '%'
  curtain.querySelector('p').textContent = text
}
function fail(error) {
  console.error(error)
  curtain.classList.remove('done')
  curtain.hidden = false
  progress(
    1,
    error.message === 'WebGL2'
      ? '当前设备未开启 WebGL 2，请启用硬件加速，或换用支持 WebGL 2 的浏览器。'
      : '山中连接中断，请重新进入。',
  )
  document.getElementById('retry').hidden = false
  document.getElementById('retry').onclick = () => location.reload()
}
canvas.addEventListener('webglcontextlost', (e) => {
  e.preventDefault()
  fail(Error('GPU context lost'))
})
const tick = () => new Promise((r) => requestAnimationFrame(r))

async function start() {
  const mobile =
    matchMedia('(pointer:coarse)').matches || navigator.maxTouchPoints > 0 || 'ontouchstart' in window
  const textures = await loadArt((t) => progress(0.09 + t * 0.35, '正在入山'))
  const view = createView(canvas, textures, mobile)
  const world = new Landscape()
  const solids = await buildValley(view, (t) => progress(0.44 + t * 0.26, '正在入山'))
  for (let i = 0; i < solids.length; i++) {
    world.add(solids[i])
    if (i % 6 === 5) {
      progress(0.71 + (0.16 * i) / solids.length, '正在入山')
      await tick()
    }
  }
  const vault = installCavern(view)
  for (const m of vault.hits) world.add(m)
  forest(view)
  const fog = haze(view, water(view)),
    animate = spirits(view),
    sword = flyingSword(view)
  const sound = new Soundscape()
  let quality = 1,
    scale = 1,
    watch = 0,
    frames = 0,
    slow = 0,
    recovered = 0
  function selectQuality(index) {
    quality = index
    scale = index === 0 ? 0.67 : index === 2 ? (mobile ? 1.21 : 1.309) : 1
    view.resize(scale)
    view.post.quality.value = index === 0 ? 10 : mobile && index !== 2 ? 13 : index === 2 ? 40 : 26
    frames = 0
    watch = 0
    slow = recovered = 0
  }
  const log = journal(),
    fx = rituals(view, vault, log)
  const ui = interfaceFor(sound, view, selectQuality, mobile, log, fx)
  const pilot = new Pilot(view, world, ui.signal)
  ui.bind(pilot)
  progress(0.92, '山门将启')
  await tick()
  view.init()
  const wilderness = wildMountain(view)
  const home = await titleScreen(view, pilot, ui, sound, fx)
  let last = performance.now(),
    time = 0,
    painted = 0
  function draw(dt) {
    time += dt
    if (home.active) home.step(dt, time)
    else if (!ui.paused) pilot.advance(dt, time, ui.input())
    const k = 1 - Math.exp(-dt * 3.7)
    view.u.uNight.value = mix(view.u.uNight.value, ui.light === 2 ? 1 : 0, k)
    view.u.uDusk.value = mix(view.u.uDusk.value, ui.light === 1 ? 1 : 0, k)
    view.u.uTime.value = time
    if (!home.active) {
      fog(time)
      animate(time, pilot)
      sword(time, pilot, ui.hidden)
      fx.draw(time, pilot)
    } else view.foreground.visible = false
    wilderness(time, pilot, home.raised)
    if (painted % 6 === 0) {
      if (!home.active) ui.visit()
      sound.update(pilot, view.u.uNight.value, fx)
    }
    view.draw()
    if (home.active) home.foreground()
    painted++
  }
  function frame(t) {
    const elapsed = (t - last) * 0.001
    last = t
    if (!document.hidden) {
      draw(Math.min(0.055, Math.max(0, elapsed)))
      if (quality === 1 && elapsed < 0.2 && painted > 20) {
        frames++
        watch += elapsed
        if (watch > 2.5) {
          const fps = frames / watch
          slow = fps < 36 ? slow + 1 : 0
          recovered = fps > 55 ? recovered + 1 : 0
          if (slow >= 2 && scale > 0.67) {
            scale = Math.max(0.66, scale * 0.82)
            view.resize(scale)
            slow = 0
          } else if (recovered >= 5 && scale < 1) {
            // Wait several windows before ramping back up, avoiding a cycle
            // when a single waterfall or the mirror briefly taxes the GPU.
            scale = Math.min(1, scale / 0.82)
            view.resize(scale)
            recovered = 0
          }
          frames = 0
          watch = 0
        }
      }
    }
    requestAnimationFrame(frame)
  }
  // The first moving reveal composites two complete scenes. Warm the
  // occupied gate while the loading curtain still covers the canvas.
  home.finish()
  pilot.place(0, false)
  draw(0)
  pilot.place(15, false)
  draw(0.016)
  if (import.meta.env.DEV && new URLSearchParams(location.search).has('capture')) {
    delete document.body.dataset.home
  } else {
    home.show()
    draw(0)
  }
  progress(1, '山门将启')
  await tick()
  curtain.classList.add('done')
  setTimeout(() => (curtain.hidden = true), 650)
  last = performance.now()
  if (import.meta.env.DEV && new URLSearchParams(location.search).has('dev')) {
    window.dev = {
      v: view,
      vault,
      log,
      fx,
      pilot,
      world,
      ui,
      sound,
      home,
      draw,
      pose(x, y, z, pitch, yaw = 0, seal = 0) {
        pilot.set('flight')
        pilot.vel.set(0, 0, 0)
        pilot.eye.set(x, y, z)
        pilot.pitch = pilot.lookPitch = pitch
        pilot.yaw = pilot.lookYaw = yaw
        view.u.uSeal.value = seal
      },
    }
    Object.defineProperty(window, 'ready', { get: () => painted })
  }
  requestAnimationFrame(frame)
}
start().catch(fail)
