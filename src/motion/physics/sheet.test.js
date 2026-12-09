import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createSheet, step, advance, tiltDeg, centre, normals, opacity, isDone, N } from './sheet.js'

// Reference frame: 600 px sheet, top edge at y = 300 from x = 560, in a 1280 × 760 frame (× s when scaled).
function run(s = 1) {
  const S = createSheet({ width: 600 * s, x: 560 * s, y: 300 * s })
  const r = { S }
  while (!isDone(S, 1280 * s, 760 * s)) {
    const was = S.released
    step(S)
    if (!was && S.released) { r.relT = S.t; r.sag = S.P[0].y - S.P[N].y }
    if (S.released && r.cross == null && Math.abs(tiltDeg(S)) <= 3) r.cross = S.t - S.relT
    const c = centre(S)
    if (S.released && r.exit == null && c.x > 1280 * s) r.exit = { y: c.y, tilt: tiltDeg(S) }
  }
  return r
}

const ref = run(1)

test('releases at 0.64 s with the left end 150–200 px below the right', () => {
  assert.ok(Math.abs(ref.relT - 0.64) < 1 / 240, `release ${ref.relT}`)
  assert.ok(ref.sag >= 150 && ref.sag <= 200, `sag ${ref.sag}`)
})

test('first crosses |tilt| ≤ 3° within 0.45 s of release', () => {
  assert.ok(ref.cross != null && ref.cross <= 0.45, `cross ${ref.cross}`)
})

test('the centre passes x = 1280 above y = 760, right side lower by more than 10°', () => {
  assert.ok(ref.exit, 'centre never passed x = 1280')
  assert.ok(ref.exit.y < 760, `y ${ref.exit.y}`)
  assert.ok(ref.exit.tilt > 10, `tilt ${ref.exit.tilt}`)
})

test('scaled to s = 0.57: same normalised sag (3%) and first level crossing (0.01 s)', () => {
  const r = run(0.57)
  assert.ok(Math.abs(r.sag / 0.57 - ref.sag) / ref.sag < 0.03, `sag/s ${r.sag / 0.57} vs ${ref.sag}`)
  assert.ok(Math.abs(r.cross - ref.cross) <= 0.01, `cross ${r.cross} vs ${ref.cross}`)
})

test('advance runs simulation time at 1.1× real time', () => {
  const S = createSheet({ width: 600 })
  for (let i = 0; i < 60; i++) advance(S, 1 / 60)
  assert.ok(Math.abs(S.t - 1.1) <= 1 / 240, `t ${S.t}`)
})

test('normals are unit, point down a level sheet; fade and end timing', () => {
  const S = createSheet({ width: 600, y: 100 })
  for (const n of normals(S)) { assert.ok(Math.abs(n.x) < 1e-12); assert.equal(n.y, 1) }
  assert.equal(opacity(S), 1)
  assert.equal(isDone(S, 1280, 760), false)
  S.released = true; S.relT = 0; S.t = 2.4
  assert.ok(Math.abs(opacity(S) - 0.5) < 1e-9)
  S.t = 2.6
  assert.equal(isDone(S, 1280, 760), true)
})
