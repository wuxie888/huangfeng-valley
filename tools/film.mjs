// Per-frame instructions shared by the storyboard preview and the final capture.
// Only the actual WebGL view, place presets and interactive effects are recorded.
export function filmStep({ i, fps, portrait, render }) {
  const t = (window.clip = i / fps)
  const at = (time) => t >= time && lastTime < time
  const during = (start, end) => t >= start && t < end
  const ramp = (start, end) => {
    const x = Math.min(1, Math.max(0, (t - start) / (end - start)))
    return x * x * (3 - 2 * x)
  }
  const hold = (code, down) => window.dispatchEvent(new KeyboardEvent(down ? 'keydown' : 'keyup', { code }))
  const walk = (start, end, fast = false) => {
    if (at(start) || at(end)) {
      const on = t < end
      hold('KeyW', on)
      if (fast) hold('ShiftLeft', on)
    }
  }
  window.checkTimers()
  const r = dev.pilot
  const place = (id, clock) => {
    const title = document.getElementById('caption')
    title.classList.remove('appear')
    title.getAnimations().forEach((a) => a.finish())
    if (clock !== undefined) r.sailClock = clock
    r.place(id)
  }
  if (at(portrait ? 1.77 : 2.16)) document.getElementById('action').click()
  if (at(portrait ? 24.26 : 24.95)) dispatchKey('Space')
  if (portrait) {
    walk(26.64, 30.24)
    if (t >= 26.11) r.lookPitch = -0.102 + 0.22 * ramp(26.11, 30.67)
  } else {
    // Leave the platform, board the reception vessel, climb the double falls.
    if (at(28.47)) place(16, -1.66)
    if (during(28.47, 35.67)) {
      r.lookPitch = 0.008 - 0.167 * ramp(28.47, 34.83)
      r.lookYaw += 0.066 / fps
    }
    if (at(35.67)) travel(11.43)
    // A circuit of the main hall, then a descent onto the merchant street.
    if (at(49.14)) travel(93.21)
    if (at(53.16)) dispatchKey('KeyT')
    if (at(60.68)) place(22)
    walk(60.71, 61.92)
    if (at(62.13)) dispatchKey('KeyF')
    if (during(61.89, 64.9)) r.lookPitch = 0.051 - 0.182 * ramp(61.89, 64.24)
    // Through the garden ward. Stop on the flagstone to call the spring.
    if (at(64.9)) {
      place(5)
      document.querySelector('[data-light="0"]').click()
      dev.v.u.uDusk.value = 0
    }
    if (at(65.45)) dispatchKey('KeyF')
    walk(66.11, 68.68)
    if (during(65.11, 74.02)) r.lookPitch = 0.048 - 0.212 * ramp(65.11, 68.43) + 0.117 * ramp(70.6, 73.42)
    if (at(69.05)) dispatchKey('KeyF')
    // Enter the mountain vault through its actual in-game interaction.
    if (at(74.02)) place(19)
    walk(74.34, 75.97)
    if (during(74.24, 77.21)) r.lookPitch = -0.043 - 0.172 * ramp(74.24, 75.98)
    if (at(76.12)) dispatchKey('KeyF')
    walk(78.02, 81.86)
    if (during(77.84, 82.19)) r.lookPitch = 0.174 - 0.157 * ramp(77.84, 81.67)
    if (at(82.19)) {
      if (!dev.log.stamps.has('transport') || r.phase !== 'cave') throw Error('Failed to enter the vault')
      place(21)
    }
    if (at(82.84)) dispatchKey('KeyF')
    if (during(82.84, 88.68)) r.lookPitch = 0.139 + 0.173 * ramp(83.9, 87.14)
    // Through the water curtain in the east. Look left as the valley opens.
    if (at(88.68)) place(25)
    if (at(89.31)) dispatchKey('KeyF')
    if (during(89.82, 99.75)) r.lookPitch = 0.21 - 0.239 * ramp(89.82, 92.15)
    walk(91.75, 97.17, true)
    if (during(95.94, 99.75)) r.lookYaw = 0.657 * ramp(95.94, 99.7)
    // End with a view back over the eaves before the last light disappears.
    if (at(99.75)) {
      place(12)
      dispatchKey('KeyT')
    }
    if (at(100.55)) dispatchKey('KeyF')
    if (during(99.75, 104.57)) r.lookPitch = -0.228 + 0.221 * ramp(99.75, 104.34)
    if (at(104.57)) {
      dispatchKey('KeyH')
      travel(128.42)
      r.sailClock = -12.4
    }
    if (at(112.08)) dispatchKey('KeyT')
    if (at(116.4)) {
      for (const id of ['book', 'water', 'transport', 'fire'])
        if (!dev.log.stamps.has(id)) throw Error('Missing interaction ' + id)
      if (!Number.isFinite(dev.fx.age('wave', r.clock))) throw Error('No letter at the falls')
    }
  }
  const draw = dev.v.draw
  if (!render) dev.v.draw = () => {}
  dev.draw(1 / fps)
  dev.v.draw = draw
  window.lastTime = t
  for (const a of document.getAnimations()) {
    if (a.playState !== 'paused') {
      a.pause()
      a.currentTime = 0
    }
    a.currentTime += 1000 / fps
  }
  return [
    r.phase,
    Math.round(r.age),
    dev.ui.light,
    r.eye
      .toArray()
      .map((v) => Math.round(v))
      .join(','),
    [...dev.log.stamps].join(','),
  ]
}
