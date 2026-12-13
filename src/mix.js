import { clamp, smooth } from './world/mesh.js'
import { waterfalls } from './world/water.js'

// All falloffs use the listener's actual position, including height above the street.
// The same distances drive walking, free flight, the guided tour and the film.
export function mixAt(pilot, night, fx, wasLocal = false) {
  const { x, y, z } = pilot.eye
  const age = (id) => fx.age(id, pilot.clock)
  const near = (a, b, c, inner, outer) =>
    1 - smooth((Math.hypot(x - a, y - b, z - c) - inner) / (outer - inner))
  const pan = (a, c) => {
    const dx = a - x,
      dz = c - z
    return (0.62 * (dx * Math.cos(pilot.yaw) - dz * Math.sin(pilot.yaw))) / Math.max(6, Math.hypot(dx, dz))
  }
  const cave = y < -143
  const air = smooth((y - 3) / 52)
  const flying = clamp(pilot.speed / 31) * pilot.lift
  const road = clamp(z, -120, -10)
  const street = near(285, -37, road, 8, 59)
  const shop = near(277.64, -37, -34.5, 2.3, 6.4)
  const garden = near(-98, -11, clamp(z, -44, -7), 10, 36)
  const gate = near(0, -5, clamp(z, 128, 170), 6, 42)
  const inside = near(344, 13, -193, 16, 34)
  const tea = near(331.54, 13, -188.61, 4, 14)
  const shrine = near(-120, 11, -151, 9, 27)
  const spring = near(49.6, -210, -53, 5, 36)
  const hearth = near(0, -210, -137, 10, 40)
  const wall = near(350, 13, -160, 10, 43)
  const wave = age('wave')
  const split = smooth((wave - 0.91) / 1.736) * (1 - smooth((wave - 24.3) / 1.72))
  const quiet = 1 - 0.69 * (age('study') < 7.6 || age('rest') < 5 || age('tea') < 4 || age('bell') < 2.05)
  const reading = age('book') < 2 || age('scroll') < 2
  const outdoors = Number(!cave)
  // Enter a settlement on the inner boundary, leave on the outer. Hovering at
  // its edge must never leave two different melodies playing indefinitely.
  const presence = Math.max(near(285, -37, road, 24, 55), garden, shrine, tea, Number(cave))
  const local = presence > (wasLocal ? 0.18 : 0.46)
  const townColor = 0.79 - 0.19 * garden - 0.24 * shrine - 0.28 * inside - 0.46 * cave - 0.21 * shop
  const score = quiet * (reading ? 0.5 : 1) * (1 - 0.31 * night)
  const pace = pilot.phase === 'walk' || pilot.phase === 'launch' || pilot.phase === 'tour'
  const vistas = pace ? 1.09 : pilot.phase === 'terrace' ? 1.18 : 0.82 + 0.25 * Math.max(air, flying)
  const veil = wall * (1 - 0.85 * split) * (1 - 0.94 * inside)
  let falls = 0.77 * veil,
    direction = pan(350, -160)
  for (const [a, b, c] of waterfalls) {
    const level = 0.6 * near(a, clamp(y, -27, b), c, 6, 63)
    if (level > falls) {
      falls = level
      direction = pan(a, c)
    }
  }
  const brook = near(0, -1, 94, 8, 39)
  const water = garden * (age('water') < 5.72 ? 0.88 : 0.29)
  const fire = age('fire')
  const flames = smooth(fire / 0.69) * (1 - smooth((fire - 5.4) / 2))
  return {
    sky: [local ? 0 : score * vistas * (1 - 0.44 * Math.max(wall, inside))],
    life: [local ? score * townColor : 0],
    birds: [
      outdoors *
        (1 - night) *
        (0.26 + 0.25 * gate + 0.26 * garden + 0.37 * inside) *
        (1 - 0.83 * air) *
        (1 - 0.8 * street),
      -0.18,
    ],
    night: [night * outdoors * (0.36 - 0.23 * air) * (1 - 0.57 * street), 0.13],
    wind: [outdoors * (0.085 + 0.11 * air + 0.28 * flying + (pilot.phase === 'deck' ? 0.19 : 0))],
    creek: [
      Math.max(0.51 * gate, 0.7 * brook, water, 0.1 * cave + 0.63 * spring, 0.21 * inside),
      spring ? pan(49.6, -53) : garden ? pan(-96, -24) : -0.27,
    ],
    falls: [falls, direction],
    bamboo: [Math.max(0.35 * garden, 0.21 * inside, 0.16 * gate), 0.34],
    market: [0.69 * street * (1 - 0.62 * shop) * (1 - 0.4 * night), pan(285, road - 10) * 0.63],
    fire: [hearth * (0.16 + 0.78 * flames), pan(0, -137)],
    shop,
    street,
    local,
    cave,
  }
}
