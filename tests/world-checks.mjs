import assert from 'node:assert/strict'
import { test } from 'node:test'
import { Batch, vec } from '../src/world/mesh.js'
import { Euler, Ray } from 'three'
import { buildCavern } from '../src/world/cavern.js'
import { entryAt, errands, sights } from '../src/journey.js'
import { arrivalRoute, ferryFrame, ferryDuration } from '../src/world/convoy.js'
import { restingVisitors } from '../src/world/disciples.js'
import { sectors } from '../src/world/valley.js'
import {
  Landscape,
  duration,
  tourPoint,
  places,
  Pilot,
  entryDuration,
  entryFrame,
  unveilDuration,
  unveilFrame,
  passageVeil,
} from '../src/travel.js'

export function checkScene(lite) {
  const w = new Landscape()
  const clear = (p, r) => {
    w.check.center.copy(p)
    w.check.radius = r
    return (
      !w.obstacles.some((ball) => ball.intersectsSphere(w.check)) &&
      !w.solids.some(({ box, tree }) => box.intersectsSphere(w.check) && tree.intersectsSphere(w.check))
    )
  }
  test('build all sectors and collision data', () => {
    for (const [name, generate] of sectors) {
      const b = new Batch(name)
      b.lite = lite
      generate(b)
      const colliders = []
      b.finish(
        {},
        {
          add(mesh) {
            const g = mesh.geometry
            g.computeBoundingSphere()
            assert.ok(g.boundingSphere.radius > 0, mesh.name)
          },
        },
        colliders,
      )
      for (const m of colliders) w.add(m)
    }
    const cave = buildCavern(lite)
    const hits = []
    cave.finish({}, { add() {} }, hits)
    assert.ok(hits.length > 0)
    for (const m of hits) w.add(m)
    assert.ok(w.solids.length >= 20)
  })
  test('each arrival is outside scenery', () => {
    for (const dest of places) assert.ok(clear(vec(...dest.pos), 0.8), dest.name)
  })
  test('cinematic path is clear at 30 samples per second', () => {
    const from = vec(),
      to = vec()
    for (let i = 0; i <= duration * 30; i++) {
      tourPoint(i / 30, from, to)
      assert.ok(clear(from, 1.23), 'collision at ' + i / 30)
      assert.ok(from.distanceTo(to) > 11)
      assert.ok(from.distanceTo(ferryFrame(i / 30).origin) > 16, 'ferry ' + i / 30)
    }
  })
  test('the approach stays clear on desktop and portrait displays', () => {
    for (const aspect of [0, 0.56, 1]) {
      let prev = 200
      const gate = entryFrame(0, aspect)
      const { x, y, z, pitch, yaw } = unveilFrame(unveilDuration, aspect)
      assert.ok(Math.hypot(gate.x - x, gate.y - y, gate.z - z, gate.pitch - pitch, gate.yaw - yaw) < 0.001)
      for (let i = 0; i <= unveilDuration * 30; i++) {
        const pose = unveilFrame(i / 30, aspect)
        assert.ok(clear(vec(pose.x, pose.y, pose.z), 0.9))
      }
      for (let i = 0; i < entryDuration * 30; i++) {
        const { x, y, z } = entryFrame(i / 30, aspect)
        assert.ok(z < prev, 'approach reverses at ' + i / 30)
        for (const [px, py, pz] of restingVisitors) {
          assert.ok(Math.hypot(x - px, z - pz) > 1.26, 'visitor at ' + i / 30 + 's near ' + z)
        }
        assert.ok(clear(vec(x, y, z), 0.69), 'blocked at ' + i / 30 + 's near ' + z)
        prev = z
      }
    }
  })
  test('the flying disciples clear both gates, bridge and hanging bell', () => {
    for (const lane of [0, 1]) {
      const route = arrivalRoute(lane)
      for (let i = 0; i < 900; i++) {
        const p = route.getPointAt(i / 900)
        assert.ok(clear(p, 0.77) && clear(p.add(vec(0, 1.67, 0)), 0.63), 'escort ' + lane + ' near ' + p.z)
      }
    }
  })
  test('the ferry clears the landscape and passenger remains on deck around the full circuit', () => {
    const a = vec(),
      angle = new Euler(0, 0, 0, 'YXZ')
    const rig = {
      camera: { aspect: 1.6, position: vec(), rotation: vec(), updateProjectionMatrix() {} },
      u: { uSeal: {} },
      post: { glare: {}, speed: {} },
    }
    const p = new Pilot(rig, w, () => {})
    const idle = { forward: 0, side: 0, up: 0, turn: 0, tilt: 0, boost: false }
    p.place(16)
    for (let i = 1; i <= ferryDuration * 30; i++) {
      const t = i / 30,
        f = ferryFrame(t)
      angle.set(f.pitch, f.yaw, f.bank)
      p.advance(1 / 30, t, idle)
      assert.equal(p.phase, 'deck')
      assert.ok(p.eye.distanceTo(f.origin) < 5)
      assert.ok(clear(p.eye, 0.8))
      if (i % 3 !== 0) continue
      for (const [x, y, z, r] of [
        [0, 0, 0, 5.44],
        [0, 0, 8, 5.21],
        [0, 0, -9, 5.03],
        [0, 6.81, 4, 6.1],
        [0, 12, 0, 8],
        [0, 14, 7.5, 4.35],
      ]) {
        a.set(x, y, z).applyEuler(angle).add(f.origin)
        assert.ok(clear(a, r), 'barge: ' + t)
      }
    }
    p.act()
    assert.equal(p.phase, 'flight')
    p.advance(0.03, ferryDuration + 0.03, idle)
    assert.ok(p.vel.y > 0 && clear(p.eye, 0.8))
    assert.ok(p.canBoard())
    p.land()
    assert.equal(p.phase, 'deck')
    p.act()
    p.eye.y += 28
    assert.equal(p.canBoard(), false)
    p.place(1)
    assert.equal(p.canBoard(), false)
  })
  test('walk to all the errands, and approach the side rooms', () => {
    for (const item of [...errands, ...sights]) {
      assert.equal(entryAt(vec(...item.center))?.id, item.id)
    }
    for (const item of errands) {
      const site = places[item.site],
        p = vec(...site.pos),
        v = vec(-Math.sin(site.yaw), 0, -Math.cos(site.yaw))
      for (let i = 0; i < 240 && entryAt(p, true)?.id !== item.id; i++) w.move(p, v, 0.1, true)
      assert.equal(entryAt(p, true)?.id, item.id, JSON.stringify(p))
    }
    for (const [side, id] of [
      [-1, 'pearl'],
      [1, 'lotus'],
    ]) {
      const pos = vec(0, -209.92, -82)
      for (let j = 0; j < 490; j++) w.move(pos, vec(0.8660254 * side, 0, 0.5), 0.1, true)
      assert.equal(entryAt(pos)?.id, id, JSON.stringify(pos))
    }
  })
  test('the stone lip does not hide the lotus from the interaction zone', () => {
    const flower = vec(49.62326, -211.48, -53.35)
    const right = vec(-0.5, 0, 0.8660254)
    const passage = vec(0.8660254, 0, 0.5)
    for (const back of [10.04, 9, 8.1]) {
      for (const lateral of [-1.44, 0, 1.44]) {
        const eye = flower.clone().addScaledVector(passage, -back).addScaledVector(right, lateral)
        eye.y = -210.245
        const ray = new Ray(eye, flower.clone().sub(eye).normalize())
        // Stop just before the two outer rows of petals.
        assert.ok(w.clearSight(ray, eye.distanceTo(flower) - 1.92), JSON.stringify(eye))
      }
    }
  })
  test('walk the connected bridges and the stairs in both directions', () => {
    const crossings = [
      [
        [350, 12.93, -146.6],
        [350, 12.93, -188.6],
      ],
      [
        [350, 12.93, -188.6],
        [332.72, 13.018, -188.6],
      ],
      [
        [285, -37.48, -13.4],
        [285, -37.48, -133],
      ],
      [
        [-98, -10.74, -7],
        [-98, -10.74, -41],
      ],
      [
        [-37, 4.72, -114],
        [-37, 5.17, -130],
      ],
      [
        [-120, 10.82, -145.15],
        [-120, 11.08, -155],
      ],
      [
        [0, -209.92, -81.23],
        [0, -210.26, -131.12],
      ],
      [
        [6.69, -210.28, -132.86],
        [6.69, -205.98, -146.49],
      ],
      [
        [0, -4.64, 151],
        [0, 1.72, 1.85],
      ],
      [
        [-11.37, 26.265, 62.902],
        [11.37, 26.265, 65.098],
      ],
      [
        [64.09, 19.72, -143.61],
        [67.36, 21.403, -164.01],
      ],
      [
        [0, -2.95, -18],
        [-6, -5.88, -52],
      ],
      [
        [-10, -5.88, -70],
        [-33, 4.72, -115],
      ],
      [
        [-25, 4.72, -120],
        [32, 13.22, -123.9],
      ],
      [
        [-49, 4.72, -126],
        [-105, 10.82, -155],
      ],
      [
        [68, 13.22, -124],
        [68, 19.72, -143],
      ],
      [
        [-98, -10.48, -14],
        [-98, -10.48, -35],
      ],
    ]
    for (const pair of crossings)
      for (let d = 0; d < 2; d++) {
        const pos = vec(...pair[d]),
          dest = vec(...pair[1 - d]),
          v = dest.clone().sub(pos)
        v.y = 0
        const steps = Math.round(v.length() * 8)
        v.normalize()
        for (let i = 0; i < steps; i++) w.move(pos, v, 0.125, true)
        assert.ok(Math.hypot(dest.x - pos.x, dest.z - pos.z) < 0.25, JSON.stringify({ pair, d, pos }))
      }
  })
  test('fast flight cannot penetrate masonry or leave the flight envelope', () => {
    // Aim at the solid bay to the right of the new open central doors.
    const eye = vec(73.5, 21, -136)
    for (let i = 0; i < 34; i++) w.move(eye, vec(0, 0, -41), 0.054, false)
    assert.ok(eye.z > -168 && eye.z < -140, JSON.stringify(eye))
    assert.ok(clear(eye, 0.256))
    const up = vec(0, 309.7, -80)
    assert.equal(w.move(up, vec(0, 41, 0), 0.05, false), false)
    assert.ok(up.y <= 310)
  })
  test('open hall and the instrument are distinct from the surrounding walls', () => {
    const visitor = vec(64.09, 19.72, -143.61)
    for (let i = 0; i < 160; i++) w.move(visitor, vec(Math.sin(0.16), 0, -Math.cos(0.16)), 0.2, true)
    assert.ok(visitor.z < -164 && visitor.z > -170, JSON.stringify(visitor))
    const flight = vec(66.97, 23.98, -161)
    for (let i = 0; i < 11; i++) w.move(flight, vec(6.5, 0, -40), 0.043, false)
    assert.equal(w.obstacles.length, 1)
    assert.ok(flight.distanceTo(w.obstacles[0].center) > 2.6)
    assert.ok(flight.z > -170)
  })
  test('the formation opens at the exit and cannot fog aerial or lateral views', () => {
    assert.equal(passageVeil(vec(0, 0, 32)), 1)
    assert.equal(passageVeil(vec(0, 0, 5)), 0)
    assert.equal(passageVeil(vec(0, 27.86, 64)), 0)
    assert.equal(passageVeil(vec(-44, 3, 17)), 0)
  })
  test('walking forward from the gate reaches the terrace without steering', () => {
    const fake = {
      camera: {
        aspect: lite ? 390 / 844 : 16 / 9,
        position: vec(),
        rotation: vec(),
        updateProjectionMatrix() {},
      },
      u: { uSeal: {} },
      post: { glare: {}, speed: {} },
    }
    const p = new Pilot(fake, w, () => {})
    p.place(0, false)
    const forward = { forward: 1, side: 0, up: 0, boost: true, turn: 0, tilt: 0 }
    for (let i = 0; i < 1800 && p.eye.z > 1.85; i++) p.advance(1 / 60, i / 60, forward)
    assert.ok(Math.abs(p.eye.x) < 1 && p.eye.z <= 1.85 && p.eye.y > 1.71, JSON.stringify(p.eye))
    assert.equal(p.phase, 'foot')
    assert.equal(fake.u.uSeal.value, 0)
  })
  test('the complete tour ends in free flight over the same spot', () => {
    const camera = {
      aspect: lite ? 390 / 844 : 16 / 9,
      position: vec(),
      rotation: vec(),
      updateProjectionMatrix() {},
    }
    const view = { camera, u: { uSeal: {} }, post: { glare: {}, speed: {} } }
    const notes = []
    const p = new Pilot(view, w, (id, value) => {
      if (id === 'notice') notes.push(value)
    })
    const idle = { forward: 0, side: 0, up: 0, turn: 0, tilt: 0, boost: false }
    p.startTour()
    let previous = null
    for (let frame = 0; frame < duration * 60 + 60; frame++) {
      const dt = 1 / 60
      p.advance(dt, (frame + 1) * dt, idle)
      if (frame < duration * 60 - 2) assert.equal(p.phase, 'tour')
      if (previous)
        assert.ok(
          Math.abs(p.yaw - previous.yaw) < 0.2 && Math.abs(p.pitch - previous.pitch) < 0.2,
          'camera discontinuity at ' + frame / 60,
        )
      previous = { yaw: p.yaw, pitch: p.pitch }
    }
    const last = vec()
    tourPoint(duration, last, vec())
    assert.equal(notes.filter((x) => x.includes('云游已毕')).length, 1)
    assert.equal(p.phase, 'flight')
    assert.ok(camera.position.distanceTo(last) < 0.15)
    assert.equal(view.u.uSeal.value, 0)
  })
  test('walk in, lift off, hover, quick travel, land and take over the tour', () => {
    const fake = {
      camera: {
        aspect: lite ? 390 / 844 : 16 / 9,
        position: vec(),
        rotation: vec(),
        updateProjectionMatrix() {},
      },
      u: { uSeal: {} },
      post: { glare: {}, speed: {} },
    }
    const p = new Pilot(fake, w, () => {})
    let input = { forward: 0, side: 0, up: 0, turn: 0, tilt: 0, boost: false },
      t = 0
    const go = (seconds) => {
      for (let i = 0; i < 60 * seconds; i++) {
        p.advance(1 / 60, (t += 1 / 60), input)
        assert.ok(clear(fake.camera.position, 0.26), 'Eye collided at ' + t)
      }
    }
    go(0.25)
    p.act()
    assert.equal(p.phase, 'reveal')
    go(unveilDuration + 0.08)
    assert.equal(p.phase, 'walk')
    go(entryDuration + 0.13)
    assert.equal(p.phase, 'terrace')
    assert.equal(fake.u.uSeal.value, 0)
    p.act()
    go(4.6)
    assert.equal(p.phase, 'flight')
    assert.ok(p.eye.y > 10 && p.eye.z < -26)
    assert.ok(p.vel.length() < 0.2)
    p.eye.set(-98, -5, -16)
    p.land()
    assert.equal(p.phase, 'landing')
    go(1.8)
    assert.equal(p.phase, 'foot')
    p.startTour()
    go(1)
    input.forward = 1
    go(0.3)
    assert.equal(p.phase, 'flight')
  })
}
