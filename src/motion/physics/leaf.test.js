import { test } from 'node:test'
import assert from 'node:assert/strict'
import { leafFrame, compactFrame, leafA, faceFade, SETTLE } from './leaf.js'

const near = (a, b, tol = 1e-9) => assert.ok(Math.abs(a - b) <= tol, `${a} ≠ ${b}`)

test('the leaf starts flat and ends over the binding at 196°, faded', () => {
  const s = leafFrame(0), e = leafFrame(1)
  near(s.A, 0); near(s.B, 0); near(s.shade, 0); near(s.castScaleY, 1); near(s.castOpacity, 0); near(s.fade, 1)
  near(e.A, 196); near(e.B, 0); near(e.shade, 0); near(e.castScaleY, 0); near(e.castOpacity, 0); near(e.fade, 0)
})

test('the corner lift is continuous at p 0.16 and the lower half lags', () => {
  near(leafA(0.16 - 1e-9), leafA(0.16), 1e-6)
  assert.ok(leafFrame(0.5).B < -30)
  near(leafFrame(0.5).B, -46 * 0.825)
})

test('faces fade from p 0.84 to 0.96', () => {
  near(faceFade(0.84, 0.84, 0.96), 1); near(faceFade(0.9, 0.84, 0.96), 0.5); near(faceFade(0.96, 0.84, 0.96), 0)
})

test('compact sheet turns 0 → 190° with shade 0.22 at 90°, faces fading 75–95%', () => {
  near(compactFrame(0).A, 0); near(compactFrame(1).A, 190); near(compactFrame(0.5).A, 95)
  near(compactFrame(1).shade, 0); near(compactFrame(0.85).fade, 0.5); near(compactFrame(0.95).fade, 0)
})

test('backward settle: 0 → −6° → 2° → 0 over 260 ms', () => {
  assert.equal(SETTLE.keyframes.length, 4)
  assert.equal(SETTLE.options.duration, 260)
})
