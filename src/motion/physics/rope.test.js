import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createRope, relax, stepRope, prewarm } from './rope.js'
import { REF, STEP, createPendulum, stepPendulum } from './pendulum.js'

const HERO = { length: 600, g: 2225, damping: 0.985, iterations: 24 }
const pivot = { x: REF.px, y: REF.py }
const maxStretch = (pts, seg) => Math.max(...pts.slice(1).map((p, i) => Math.hypot(p.x - pts[i].x, p.y - pts[i].y) / seg))

test('588 px span on a 600 px, 24-segment rope: no segment > 2% over rest after 30 iterations', () => {
  // Start: ends pinned at the pivot and 588 px straight below it; interior points on the line between them,
  // pushed sideways by 30·sin(2πi/24) px (a two-lobe wave; segments start up to ~2.8% over rest).
  const end = { x: pivot.x, y: pivot.y + 588 }
  const pts = createRope(24, pivot, end).map((p, i) => ({ ...p, x: p.x + 30 * Math.sin((2 * Math.PI * i) / 24) }))
  assert.ok(maxStretch(pts, 25) > 1.02) // the start really is over the limit
  relax(pts, pivot, end, 25, 30)
  assert.ok(maxStretch(pts, 25) <= 1.02, `max ${maxStretch(pts, 25)}`)
})

test('reference catch: end-to-end peaks 615–640 px and is back under 612 px within 0.5 s', () => {
  // Start: the rope on the straight line from the pivot to the tag's reference start (525, −90), pre-warmed 1.5 s.
  const s = createPendulum(REF)
  const pts = prewarm(createRope(24, pivot, s), pivot, s, HERO)
  let peak = 0, peakT = 0, backT = null, laterMax = 0
  while (s.t < 4) {
    stepPendulum(s, STEP, REF)
    stepRope(pts, STEP, pivot, s, HERO)
    const d = Math.hypot(pts[24].x - pts[0].x, pts[24].y - pts[0].y)
    if (d > peak) { peak = d; peakT = s.t; backT = null }
    else if (backT === null && d < 612) backT = s.t
    if (backT !== null && s.t > peakT + 0.5) laterMax = Math.max(laterMax, d)
  }
  assert.ok(peak >= 615 && peak <= 640, `peak ${peak}`)
  assert.ok(backT - peakT < 0.5, `back under 612 after ${backT - peakT} s`)
  assert.ok(laterMax < 612, `later max ${laterMax}`)
})
