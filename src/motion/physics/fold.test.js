import { test } from 'node:test'
import assert from 'node:assert/strict'
import { foldPolygons, hoverLine, clickFoldLine, liftAngles, peekTarget, stepPeek, PAGE } from './fold.js'

const close = (got, want, tol = 0.5) => {
  assert.equal(got.length, want.length, JSON.stringify(got))
  got.forEach((q, i) => assert.ok(Math.abs(q[0] - want[i][0]) <= tol && Math.abs(q[1] - want[i][1]) <= tol, `${q} ≠ ${want[i]}`))
}

test('hover fold (45°, s 60): page minus the corner triangle, flap mirrored up over the line', () => {
  const { n, c } = hoverLine(60)
  const { visible, flap } = foldPolygons(n, c)
  close(visible, [[0, 0], [292, 0], [292, 214], [60, 214], [0, 154]])
  close(flap, [[60, 214], [60, 154], [0, 154]])
})

test('level fold at mid-page: the lower half folds onto the upper half', () => {
  const { visible, flap } = foldPolygons([0, 1], 107)
  close(visible, [[0, 0], [292, 0], [292, 107], [0, 107]])
  close(flap, [[292, 107], [292, 0], [0, 0], [0, 107]])
})

test('the click fold ends level through the page centre', () => {
  const s = clickFoldLine(60, 0), e = clickFoldLine(60, 1)
  assert.ok(Math.abs(s.c - hoverLine(60).c) < 1e-9)
  assert.ok(Math.abs(e.n[0]) < 1e-9 && Math.abs(e.n[1] - 1) < 1e-9 && Math.abs(e.c - 107) < 1e-9)
  assert.equal(s.flat, 0); assert.ok(Math.abs(e.flat - 1) < 1e-9)
})

test('the flap stays inside the page for s ≤ 214', () => {
  for (let s = 0; s <= 214; s += 0.5) {
    const { n, c } = hoverLine(s)
    for (const [x, y] of foldPolygons(n, c).flap) assert.ok(x >= -1e-9 && x <= PAGE.W + 1e-9 && y >= -1e-9 && y <= PAGE.H + 1e-9, `s ${s}: ${x},${y}`)
  }
})

test('no fold, no flap', () => {
  const { visible, flap } = foldPolygons(...Object.values(hoverLine(0)))
  assert.equal(flap.length, 0); assert.equal(visible.length, 4)
})

test('peek target and lift angles', () => {
  assert.equal(peekTarget(false), 0); assert.equal(peekTarget(true), 30); assert.equal(peekTarget(true, 0), 114)
  const p = { s: 0, v: 0 }
  for (let i = 0; i < 480; i++) stepPeek(p, 30, 1 / 240)
  assert.ok(Math.abs(p.s - 30) < 0.5)
  assert.deepEqual(liftAngles(0), { top: 0, lower: 179, fade: 1 })
  const end = liftAngles(1)
  assert.ok(Math.abs(end.top - 196) < 1e-9 && Math.abs(end.lower - 145) < 1e-9 && end.fade === 0)
})
