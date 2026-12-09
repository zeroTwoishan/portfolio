import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createChimes, stepChimes, gapOf, asleep, push, tap, createGust, need, fitSize, STEP } from './chimes.js'

// The §16.6 deterministic fixture (reference 178 px): synthetic widths, box height 132, gap 8, T 40.
const fixture = () => createChimes({ rows: [[62, 125, 145, 135, 145], [141, 118, 125, 145, 135, 135, 62]], h: 132 })

test('swipe from rest: neighbours never overlap by more than 1 px, |φ| ≤ 0.45, asleep within 40 s', () => {
  const c = fixture(), swipe = [0, 0.03, 0.06, 0.09, 0.12]
  let n = 0, minGap = Infinity, maxPhi = 0, knocks = 0, sleptAt = null
  while (n * STEP < 40) {
    const t = n * STEP
    swipe.forEach((at, i) => { if (Math.abs(t - at) < STEP / 2) c.rows[0][i].om = -1.1 })
    knocks += stepChimes(c).length; n++
    for (const row of c.rows) for (let j = 0; j + 1 < row.length; j++) minGap = Math.min(minGap, gapOf(c, row[j], row[j + 1]))
    for (const L of c.all) maxPhi = Math.max(maxPhi, Math.abs(L.phi))
    if (n * STEP > 0.12 && asleep(c)) { sleptAt = n * STEP; break }
  }
  assert.ok(knocks > 0, 'the swipe should make neighbours knock')
  assert.ok(minGap >= -1, `min gap ${minGap}`)
  assert.ok(maxPhi <= 0.45, `max |φ| ${maxPhi}`)
  assert.ok(sleptAt !== null, 'never slept within 40 s')
})

test('the gust fires at 0.5, re-arms below 0.15, never within 1.5 s', () => {
  const c = fixture(), G = createGust(c)
  assert.equal(G.reveal(0.49), false)
  assert.equal(G.reveal(0.5), true)
  assert.equal(G.reveal(0.9), false) // not re-armed
  G.reveal(0.1) // re-arm
  for (let i = 0; i < 240; i++) G.step() // 1 s
  assert.equal(G.reveal(0.6), false) // cooldown
  G.reveal(0.1)
  for (let i = 0; i < 121; i++) G.step() // past 1.5 s
  assert.equal(G.reveal(0.6), true)
})

test('gust kicks land after their delays in simulation time, left to right, second row 90 ms later', () => {
  const c = fixture(), G = createGust(c)
  G.reveal(1)
  assert.ok(c.all.every((L) => L.om === 0), 'nothing kicks until the clock advances')
  const hit = new Map()
  for (let n = 1; n <= 240; n++) { G.step(); for (const L of c.all) if (L.om !== 0 && !hit.has(L)) hit.set(L, n * STEP) }
  assert.equal(hit.size, c.all.length)
  for (const L of c.all) {
    const due = L.x * 0.55e-3 + (L.row ? 0.09 : 0)
    assert.ok(hit.get(L) >= due && hit.get(L) < due + STEP + 1e-9, `${L.row}/${L.j} at ${hit.get(L)} due ${due}`)
    assert.ok(L.om <= -0.5 && L.om >= -0.8)
  }
})

test('cursor push and tap', () => {
  const c = fixture(), L = c.all[0]
  push(L, 2000); assert.ok(Math.abs(L.om + 0.99) < 1e-12)
  push(L, 2000); assert.equal(L.om, -1.1)
  L.om = 0; tap(L, true); assert.equal(L.om, -0.8)
})

test('fitSize with need 1057', () => {
  const N = need([161.45, 140.26, 142.22, 163.23, 153.44, 152.55, 67.82])
  assert.ok(Math.abs(N - 1057) < 0.5, `need ${N}`)
  assert.deepEqual([342, 312, 272, 689].map((W) => fitSize(W, 1057, 58)), [57, 52, 45, 58])
  assert.deepEqual([860, 1075, 1200].map((W) => fitSize(W, 1057, 200)), [144, 181, 200])
})
