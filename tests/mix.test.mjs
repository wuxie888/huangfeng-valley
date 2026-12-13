import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mixAt } from '../src/mix.js'
import { places } from '../src/travel.js'
function scene(index, night = 0, ages = {}, local = false, position) {
  const [x, y, z] = position ?? places[index].pos
  return mixAt(
    { eye: { x, y, z }, phase: places[index].phase, yaw: 0, lift: 0, speed: 0, clock: 0 },
    night,
    { age: (id) => ages[id] ?? Infinity },
    local,
  )
}
test('Only one score has a nonzero target even on the edge of a district', () => {
  for (const night of [0, 0.5, 1])
    for (const i of places.keys()) {
      const s = scene(i, night)
      assert.ok(s.sky[0] + s.life[0] > 0 && !(s.sky[0] && s.life[0]))
      for (const vals of Object.values(s)) if (Array.isArray(vals)) assert.ok(vals.every(Number.isFinite))
    }
  const edge = [241, -37, -25]
  assert.equal(scene(18, 0, {}, false, edge).local, false)
  assert.equal(scene(18, 0, {}, true, edge).local, true)
})
test('Life at street level, attenuated voices in the shop, quiet above the street', () => {
  const town = scene(18),
    book = scene(22, 0, { book: 0.3 }, true, [277, -37, -34]),
    high = scene(18, 0, {}, true, [285, 34, -14])
  assert.ok(town.market[0] > 0.5 && town.life[0] > 0.5)
  assert.ok(book.market[0] < 0.5 * town.market[0] && book.life[0] < 0.5 * town.life[0])
  assert.ok(high.sky[0] > 0.7 && high.market[0] === 0)
})
test('The water curtain parts, the spring flows and fire follows the cauldron', () => {
  assert.ok(scene(25, 0, { wave: 3 }).falls[0] < 0.2 * scene(25).falls[0])
  assert.equal(scene(25, 0, { wave: 30 }).falls[0], scene(25).falls[0])
  assert.ok(scene(5, 0, { water: 2 }).creek[0] > scene(5).creek[0])
  assert.ok(scene(21, 0, { fire: 2 }).fire[0] > 4 * scene(21).fire[0])
  assert.equal(scene(21).birds[0] + scene(21).wind[0] + scene(21, 1).night[0], 0)
})
test('Crickets take over at night, and a manual bell ducks the score', () => {
  assert.ok(scene(0).birds[0] > 0 && scene(0).night[0] === 0)
  assert.ok(scene(0, 1).night[0] > 0 && scene(0, 1).birds[0] === 0)
  assert.ok(scene(12, 0, { bell: 0.9 }).sky[0] < 0.5 * scene(12).sky[0])
})
