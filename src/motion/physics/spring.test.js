import { test } from 'node:test'
import assert from 'node:assert/strict'
import { stepSpring, settled, SETTLE, SAG, MENU, menuDrop, stepMenu, kickMenu, criticalK, stepCritical } from './spring.js'

const DT = 1 / 240
const overshootFor = (zeta) => Math.exp((-Math.PI * zeta) / Math.sqrt(1 - zeta * zeta))

// From rest at 0 toward target: the peak, and when it is settled (SETTLE tolerance).
function run(target, k, zeta) {
  const s = { x: 0, v: 0 }
  let peak = 0, t = 0
  do { stepSpring(s, target, k, zeta, DT); peak = Math.max(peak, s.x); t += DT } while (t < 10 && !settled(s, target))
  return { peak, t }
}

test('menu drop and sag springs settle and overshoot as their damping ratio says', () => {
  assert.deepEqual(SETTLE, { x: 0.5, v: 0.5 })
  for (const [target, { k, zeta }] of [[menuDrop(568), MENU.drop], [42, SAG]]) {
    const r = run(target, k, zeta)
    assert.ok(r.t < 5, `settles (${r.t.toFixed(2)} s)`)
    const over = r.peak / target - 1
    assert.ok(Math.abs(over - overshootFor(zeta)) < 0.02, `overshoot ${over.toFixed(3)} vs ${overshootFor(zeta).toFixed(3)} for ζ ${zeta}`)
  }
})

test('menu: the page drops, tilts from the kick and the coupling, and both settle', () => {
  const m = { y: 0, vy: 0, r: 0, vr: 0 }, target = menuDrop(568)
  kickMenu(m, true)
  let maxTilt = 0
  for (let t = 0; t < 5; t += DT) { stepMenu(m, target, DT); maxTilt = Math.max(maxTilt, Math.abs(m.r)) }
  assert.ok(maxTilt > 1)
  assert.ok(settled({ x: m.y, v: m.vy }, target) && settled({ x: m.r, v: m.vr }, 0))
})

test('critically damped glide: no overshoot, within 1% by the requested time', () => {
  const s = { x: 0, v: 0 }, k = criticalK(0.6)
  let peak = 0
  for (let t = 0; t < 0.6; t += DT) { stepCritical(s, 28, k, DT); peak = Math.max(peak, s.x) }
  assert.ok(peak <= 28 + 1e-9)
  assert.ok(Math.abs(s.x - 28) < 0.28)
})

test('menu drop distance', () => {
  assert.equal(menuDrop(568), 448)
  assert.equal(menuDrop(360), 240)
  assert.equal(menuDrop(1180), 708)
})
