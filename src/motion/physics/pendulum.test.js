import { test } from 'node:test'
import assert from 'node:assert/strict'
import { REF, STEP, dropProfile, stepPendulum, energy, createPendulum, placeAt, angleDeg } from './pendulum.js'

// Reference drop: 640 × 400 frame, pivot (320, −320), L 600, start 20° at y −90, g 2225, 1/240 s step.
test('reference drop catches at 19.8° ± 1° and first peaks right at 28.6° ± 1°', () => {
  const r = dropProfile(20, REF)
  assert.ok(Math.abs(r.catchDeg - 19.8) <= 1, `catch ${r.catchDeg}`)
  assert.ok(Math.abs(r.peakDeg - 28.6) <= 1, `first right peak ${r.peakDeg}`)
})

test('energy stays within 3% of its value at the first right peak over 60 s', () => {
  const r = dropProfile(20, REF), s = r.state, E0 = energy(s, REF)
  let worst = 0
  while (s.t < r.peakT + 60) {
    stepPendulum(s, STEP, REF)
    worst = Math.max(worst, Math.abs(energy(s, REF) - E0) / Math.abs(E0))
  }
  assert.ok(worst < 0.03, `drift ${worst}`)
})

test('placeAt puts the tag on the rope circle at rest', () => {
  const s = placeAt(createPendulum(REF), 28, REF)
  assert.ok(Math.abs(angleDeg(s, REF) - 28) < 1e-9)
  assert.ok(Math.abs(Math.hypot(s.x - REF.px, s.y - REF.py) - REF.L) < 1e-9)
  assert.equal(s.vx, 0); assert.equal(s.vy, 0)
})
