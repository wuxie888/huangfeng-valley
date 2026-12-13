import { test } from 'node:test'
import assert from 'node:assert/strict'
import { descentDuration as duration, descentFrame } from '../src/world/descent.js'
import { unveilFrame } from '../src/travel.js'

test('The title camera holds outside the shot and lands at the first desktop seal frame', () => {
  const start = descentFrame(0)
  const end = descentFrame(duration)
  assert.deepEqual(descentFrame(-1), start)
  assert.deepEqual(descentFrame(duration + 1), end)
  const { x, y, z, pitch, yaw, fov } = unveilFrame(0)
  const seal = [x, y, z, pitch, yaw, 0, fov]
  assert.equal(end.length, seal.length)
  seal.forEach((value, i) => assert.ok(Math.abs(end[i] - value) < 1e-9))
  assert.ok(start[1] - end[1] > 160)
  assert.ok(start[2] - end[2] > 200)
})

test('The dive travels down and forward after the opening beat', () => {
  const start = descentFrame(0)
  let previous = start
  for (let i = 1; i <= Math.ceil(duration * 120); i++) {
    const t = i / 120
    const frame = descentFrame(t)
    assert.equal(frame.length, 7)
    assert.ok(frame.every(Number.isFinite))
    assert.ok(frame[6] > 0 && frame[6] < 180)
    for (const axis of [1, 2]) {
      // Allow a small lift as the camera pulls away from the title.
      const upper = t < 0.75 ? start[axis] + 1 : previous[axis]
      assert.ok(frame[axis] <= upper, `Reversal on axis ${axis} at ${t}s`)
    }
    previous = frame
  }
})

test('Position, rotation and lens ease to rest and stay smooth through the spline joins', () => {
  const dt = 1 / 120
  // Bound changes in velocity in world units, radians and degrees per second squared.
  const limits = [120, 120, 120, 2.5, 2.5, 2.5, 45]
  let earlier = descentFrame(-dt)
  let current = descentFrame(0)
  for (let i = 0; i <= Math.ceil(duration / dt); i++) {
    const next = descentFrame((i + 1) * dt)
    limits.forEach((limit, axis) => {
      const change = next[axis] - 2 * current[axis] + earlier[axis]
      assert.ok(Math.abs(change) < limit * dt ** 2, `Abrupt motion on axis ${axis} at ${i * dt}s`)
    })
    earlier = current
    current = next
  }
  for (const t of [0, duration]) {
    const end = descentFrame(t)
    const adjacent = descentFrame(t === 0 ? 1e-5 : t - 1e-5)
    end.forEach((value, i) => assert.ok(Math.abs(value - adjacent[i]) < 1e-8))
  }
})
