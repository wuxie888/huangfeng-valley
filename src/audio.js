import { clamp, random } from './world/mesh.js'
import { mixAt } from './mix.js'

const layers = ['sky', 'life', 'birds', 'creek', 'wind', 'falls', 'night', 'bamboo', 'market', 'fire']
const strings = [50, 57, 62, 65, 69, 74]
const library = [
  ...strings.map((n) => 'z' + n),
  'drum',
  'tap',
  'gust',
  'chime',
  'birds',
  'creek',
  'sky',
  'wind',
  'bamboo',
  'step0',
  'step1',
  'step2',
  'step3',
  'falls',
  'wood',
  'life',
  'market',
  'page',
  'cup',
  'pour',
  'bell',
  'night',
  'fire',
]
const preference = 'huangfeng.sound.v4'

async function sample(name) {
  const data = window.HFG_sound?.[name]
  if (data) {
    const encoded = data.slice(data.indexOf(',') + 1)
    if (Uint8Array.fromBase64) return Uint8Array.fromBase64(encoded).buffer
    const txt = atob(encoded),
      bytes = new Uint8Array(txt.length)
    for (let i = 0; i < txt.length; i++) bytes[i] = txt.charCodeAt(i)
    return bytes.buffer
  }
  const file = await fetch(new URL('sound/' + name + '.mp3', document.baseURI))
  if (!file.ok) throw new Error(name + ' (' + file.status + ')')
  return file.arrayBuffer()
}

export class Soundscape {
  constructor() {
    this.enabled = true
    this.levels = { music: 80, world: 85 }
    try {
      const saved = JSON.parse(localStorage.getItem(preference))
      for (const id of Object.keys(this.levels))
        if (Number.isFinite(saved?.[id])) this.levels[id] = clamp(saved[id], 0, 100)
    } catch {
      /* Private browsing can disable storage. */
    }
    this.buffers = {}
    this.layers = {}
    this.hits = {}
    this.rand = random(4274)
    this.step = 0
    this.nextMarket = 0
    this.pending = {}
    // Decode short entry cues first. Two workers limit peak memory on phones.
    // No speakers are opened until a gesture.
    this.ready = this.prepare()
  }
  async prepare() {
    if (!window.OfflineAudioContext) return
    const decoder = new OfflineAudioContext(2, 1, 32000)
    const queue = library.slice()
    const load = async () => {
      while (queue.length) {
        const name = queue.shift()
        try {
          this.buffers[name] = await decoder.decodeAudioData(await sample(name))
          if (this.pending[name]) {
            this.pending[name]()
            delete this.pending[name]
          }
        } catch (error) {
          console.warn('无法载入音频', name, error)
        }
      }
    }
    await Promise.all([load(), load()])
  }
  activate() {
    if (!this.enabled || !window.AudioContext) return
    if (!this.ctx) {
      const c = (this.ctx = new AudioContext())
      const limiter = c.createDynamicsCompressor()
      limiter.threshold.value = -5
      limiter.knee.value = 5
      limiter.ratio.value = 9
      limiter.attack.value = 0.003
      limiter.release.value = 0.16
      this.master = c.createGain()
      this.master.gain.value = document.hidden ? 0 : 1
      this.master.connect(limiter).connect(c.destination)
      this.buses = {}
      for (const [id, n] of Object.entries(this.levels)) {
        const volume = (this.buses[id] = c.createGain())
        volume.gain.value = n / 100
        volume.connect(this.master)
      }
    }
    if (this.ctx.state === 'suspended' || this.ctx.state === 'interrupted') this.ctx.resume().catch(() => {})
  }
  volume(id, n) {
    this.levels[id] = clamp(n, 0, 100)
    if (this.buses) this.buses[id].gain.setTargetAtTime(this.levels[id] / 100, this.ctx.currentTime, 0.025)
    try {
      localStorage.setItem(preference, JSON.stringify(this.levels))
    } catch {}
  }
  mute(value) {
    this.enabled = !value
    if (this.enabled) this.activate()
    this.visibility(document.hidden)
  }
  solo(value) {
    this.listening = value
    this.visibility(document.hidden)
  }
  visibility(hidden) {
    if (this.ctx)
      this.master.gain.setTargetAtTime(
        this.enabled && !hidden && !this.listening ? 1 : 0,
        this.ctx.currentTime,
        0.024,
      )
  }
  loop(name, delay = 0) {
    if (this.layers[name] || !this.buffers[name]) return
    const c = this.ctx
    const node = c.createBufferSource(),
      v = c.createGain(),
      p = c.createStereoPanner()
    node.buffer = this.buffers[name]
    node.loop = true
    v.gain.value = 0
    const music = name === 'sky' || name === 'life'
    node
      .connect(p)
      .connect(v)
      .connect(music ? this.buses.music : this.buses.world)
    node.start(c.currentTime + delay)
    this.layers[name] = { gain: v.gain, pan: p.pan, music }
  }
  hit(name, level, delay = 0, pan = 0, rate = 1) {
    const c = this.ctx
    const when = c.currentTime + delay
    const play = () => {
      if (!this.enabled || c.currentTime > when + 0.45) return
      const src = c.createBufferSource(),
        gain = c.createGain(),
        p = c.createStereoPanner()
      src.buffer = this.buffers[name]
      src.playbackRate.value = rate
      gain.gain.value = level
      p.pan.value = pan
      src.connect(p).connect(gain).connect(this.buses.world)
      src.start(Math.max(c.currentTime, when))
    }
    if (this.buffers[name]) play()
    else this.pending[name] = play
  }
  // Notes are individual recorded guzheng strings, transposed to D gong.
  phrase(notes, level, spacing = 0.104, delay = 0) {
    notes.forEach((n, i) => {
      const root = strings.reduce((a, b) => (Math.abs(n - b) < Math.abs(n - a) ? b : a))
      this.hit(
        'z' + root,
        level * (i === notes.length - 1 ? 1 : 0.82),
        delay + i * spacing,
        -0.21 + (0.39 * i) / notes.length,
        2 ** ((n - root) / 12),
      )
    })
  }
  event(id) {
    if (!this.ctx || !this.enabled) return
    const now = this.ctx.currentTime
    const elapsed = now - (this.hits[id] ?? -Infinity)
    if (elapsed < (id === 'bell' ? 4.45 : id === 'step' ? 0.144 : id === 'gateway' ? 2.4 : 0.16)) return
    this.hits[id] = now
    switch (id) {
      case 'departure':
        this.phrase([50, 57, 62, 66, 69, 74], 0.56, 0.094)
        this.hit('chime', 0.093, 0, 0.33, 0.93)
        break
      case 'dive':
        this.hit('gust', 0.94, 0, -0.26, 1.02)
        this.hit('drum', 0.52, 0.12, 0.1, 0.94)
        this.hit('tap', 0.32, 0.42, -0.09, 1.07)
        this.phrase([81, 76, 74, 69, 64], 0.34, 0.084, 0.38)
        break
      case 'breakthrough':
        this.hit('gust', 0.65, 0, 0.38, 1.88)
        this.phrase([57, 62, 69, 71, 76], 0.49, 0.127, 0.1)
        break
      case 'summon':
        this.phrase([50, 57, 62, 64, 69], 0.58, 0.125)
        this.hit('gust', 0.46, 0, -0.2, 1.55)
        break
      case 'unseal':
        this.loop('sky')
        this.phrase([74, 76, 81], 0.36, 0.136)
        this.hit('tap', 0.38, 0, -0.1, 0.94)
        break
      case 'gateway':
        this.loop('sky')
        this.hit('drum', 0.58, 0, 0, 1.12)
        this.hit('tap', 0.26, 0.29, 0.22, 1.06)
        this.hit('tap', 0.38, 0.59, -0.11, 0.97)
        break
      case 'open':
        this.hit('drum', 0.51, 0.28, 0, 1.12)
        this.phrase([57, 62, 64, 66, 69, 71, 74, 76, 81], 0.32, 0.061, 0.12)
        this.hit('gust', 0.49, 0, 0.13, 1.35)
        break
      case 'lift':
        this.hit('gust', 0.82, 0, -0.26, 1.91)
        this.phrase([62, 69, 76], 0.37, 0.112)
        break
      case 'board':
        this.hit('wood', 0.33, 0, -0.32)
        this.hit('chime', 0.095, 0.17, 0.5, 0.86)
        break
      case 'step':
        this.hit(
          'step' + (this.step % 4),
          this.last?.cave ? 0.51 : 0.35,
          0,
          this.step % 2 ? 0.13 : -0.13,
          this.rand(0.91, 1.09),
        )
        this.step++
        break
      case 'bell':
        this.hit('bell', 0.225, 0, 0.08, 1.037)
        break
      case 'tea':
        this.hit('pour', 0.86, 0, -0.19)
        this.hit('cup', 0.46, 2.54, 0.12)
        break
      case 'herbGate':
        this.hit('wood', 0.23, 0, 0.26, 1.45)
        this.phrase([69, 74], 0.35, 0.16, 0.15)
        break
      case 'wave':
        this.hit('page', 0.48)
        this.phrase([62, 66, 69, 74, 76], 0.47, 0.103, 0.74)
        break
      case 'water':
      case 'lotus':
        this.hit('pour', 0.69, 0, 0.16, 1.1)
        this.phrase([69, 71, 74, 81], 0.42, 0.167, 0.46)
        break
      case 'transport':
        this.hit('gust', 0.55, 0, 0.2, 2.45)
        this.phrase([50, 57, 62, 69, 74, 81], 0.54, 0.103)
        break
      case 'fire':
        this.hit('drum', 0.48, 0, 0, 1.1)
        this.phrase([62, 66, 69, 71, 74], 0.45, 0.096, 1.36)
        break
      case 'page':
      case 'book':
      case 'scroll':
      case 'duty':
        this.hit('page', 0.82, 0, 0.11, this.rand(0.94, 1.1))
        break
      case 'study':
      case 'rest':
        this.phrase([69, 64, 62], 0.42, 0.39)
        break
      case 'gem':
      case 'pearl':
      case 'clock':
        this.phrase([74, 69, 76, 81], 0.42, 0.168)
        break
    }
  }
  update(pilot, night, fx) {
    if (!this.ctx) return
    const now = this.ctx.currentTime
    const mix = (this.last = mixAt(pilot, night, fx, this.last?.local))
    if (pilot.phase === 'hidden') {
      mix.sky = [0]
      mix.life = [0]
      if (pilot.lift > 0.1) {
        mix.wind = [0.27 + (0.34 * pilot.speed) / 77]
        mix.birds = [0.14 * (1 - pilot.lift * 0.42), -0.29]
      }
    }
    for (const name of layers) {
      const [level, pan = 0] = mix[name]
      if (!this.layers[name]) {
        if (name === 'sky' && (pilot.phase === 'hidden' || (pilot.phase === 'reveal' && pilot.age < 1.31)))
          continue
        if (level < 0.001) continue
        this.loop(name, name === 'life' && mix.street > 0 ? 0.56 : 0)
      }
      const layer = this.layers[name]
      if (!layer) continue
      const smoothing = layer.music ? (level > layer.level ? 0.57 : 0.33) : 0.26
      if (layer.level !== level) layer.gain.setTargetAtTime(level, now, smoothing)
      if (layer.direction !== pan) layer.pan.setTargetAtTime(pan, now, 0.17)
      layer.level = level
      layer.direction = pan
    }
    // Individual stalls come in from different sides; no recurrent bell on proximity.
    if (this.enabled && mix.street > 0.71 && mix.shop < 0.45 && now >= this.nextMarket) {
      const side = this.rand(0, 1) < 0.5 ? 0.48 : -0.48
      if (!this.nextMarket || this.rand(0, 1) < 0.56) {
        this.hit('cup', 0.3, 0, side, this.rand(0.88, 1.04))
        this.hit('pour', 0.37, 0.48, -side)
        this.hit('cup', 0.19, 3.2, -side, 1.09)
      } else {
        for (let i = 0; i < 4; i++)
          this.hit('step' + i, [0.11, 0.16, 0.14, 0.09][i], i * 0.39, side * (1 - i * 0.55))
      }
      this.nextMarket = now + this.rand(9, 18)
    }
  }
}
