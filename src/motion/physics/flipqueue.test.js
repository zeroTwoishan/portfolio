import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createFlipQueue, DESKTOP, COMPACT } from './flipqueue.js'

const STEP = 1 / 240

// Run the queue in fixed steps, calling onStep(q, t) each step; returns the flips that started.
function run(q, seconds, onStep = () => {}) {
  const started = []
  let running = 0, worst = 0
  for (let t = 0; t < seconds; t += STEP) {
    onStep(q, t)
    for (const e of q.advance(STEP)) {
      running += e.type === 'start' ? 1 : -1
      worst = Math.max(worst, running)
      if (e.type === 'start') started.push([e.flip.from, e.flip.to, e.flip.duration])
    }
  }
  return { started, worst }
}

test('shown 0 → target 4 plays 0→1, 1→2, 2→3 fast and 3→4 normal, one at a time', () => {
  const q = createFlipQueue({ ...DESKTOP, last: 6 })
  q.enter(0); q.setTarget(4)
  const { started, worst } = run(q, 3)
  assert.deepEqual(started, [[0, 1, 0.3], [1, 2, 0.3], [2, 3, 0.3], [3, 4, 0.68]])
  assert.equal(worst, 1)
  assert.equal(q.shown, 4)
})

test('a target change mid-flip never interrupts it; reversing walks back one page at a time', () => {
  const q = createFlipQueue({ ...DESKTOP, last: 6 })
  q.enter(2); q.setTarget(3)
  q.advance(0.2)
  assert.equal(q.flip.from, 2)
  q.setTarget(0)
  assert.deepEqual([q.flip.from, q.flip.to, q.flip.t], [2, 3, 0.2]) // untouched
  const { started } = run(q, 3)
  assert.deepEqual(started.map(([a, b]) => [a, b]), [[3, 2], [2, 1], [1, 0]])
  assert.deepEqual(started.map((f) => f[2]), [0.3, 0.3, 0.68])
  assert.equal(q.shown, 0)
})

test('two quick reserves from note n land on n + 2, ignoring scroll positions on the way', () => {
  const q = createFlipQueue({ ...DESKTOP, last: 6 })
  q.enter(2)
  assert.equal(q.reserve(), 3)
  q.setTarget(2) // scroll passing the old note: ignored
  assert.equal(q.reserve(), 4)
  assert.equal(q.target, 4)
  run(q, 2)
  assert.equal(q.shown, 4)
  q.endReservation(4)
  assert.equal(q.reserved, null)
  assert.equal(q.target, 4)
})

test('reserve turns a page now, optionally with the peek fold length', () => {
  const q = createFlipQueue({ ...DESKTOP, last: 6 })
  q.enter(1); q.reserve(0.84)
  assert.deepEqual([q.flip.from, q.flip.to, q.flip.duration], [1, 2, 0.84])
})

test('the last page (NOTE) never wraps', () => {
  const q = createFlipQueue({ ...DESKTOP, last: 6 })
  q.enter(6)
  assert.equal(q.reserve(), 6)
  assert.equal(q.flip, null)
  q.endReservation(9)
  assert.equal(q.target, 6)
})

test('compact durations: 200 ms while more than one is due, then 360 ms', () => {
  const q = createFlipQueue({ ...COMPACT, last: 6 })
  q.enter(0); q.setTarget(2)
  assert.deepEqual(run(q, 2).started, [[0, 1, 0.2], [1, 2, 0.36]])
})

test('cancelAll clears the running flip, the queue and the reservation and returns shown = target = active', () => {
  const q = createFlipQueue({ ...COMPACT, last: 6 })
  q.enter(0); q.reserve(); q.reserve(); q.reserve()
  q.advance(0.1)
  assert.ok(q.flip)
  assert.equal(q.cancelAll(5), 5)
  assert.deepEqual([q.shown, q.target, q.flip, q.reserved], [5, 5, null, null])
  assert.deepEqual(q.advance(1), [])
})

test('enter sets the page with no flips', () => {
  const q = createFlipQueue({ ...DESKTOP, last: 6 })
  q.enter(4)
  assert.deepEqual(q.advance(1), [])
  assert.equal(q.shown, 4)
})
