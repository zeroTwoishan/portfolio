import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createBungee, stepBungee } from './bungee.js'

const STEP = 1 / 240

test('drop from −560 overshoots 49.6, −120.4, 21.3, −20.2 (± 1) and rests by 3.0 s', () => {
  const b = createBungee(-560)
  const extremes = []
  let t = 0, catchT = null, prevV = 0
  while (!b.resting && t < 10) {
    if (stepBungee(b, STEP)) catchT = t
    t += STEP
    if (b.caught && Math.sign(b.v) !== Math.sign(prevV) && prevV !== 0) extremes.push(b.y)
    prevV = b.v
  }
  assert.ok(catchT !== null)
  ;[49.6, -120.4, 21.3, -20.2].forEach((e, i) => assert.ok(Math.abs(extremes[i] - e) <= 1, `extreme ${i}: ${extremes[i]}`))
  assert.ok(b.resting && t <= 3.0, `rest at ${t}`)
})

test('the catch fires exactly once', () => {
  const b = createBungee(-560)
  let n = 0
  for (let i = 0; i < 240 * 4; i++) if (stepBungee(b, STEP)) n++
  assert.equal(n, 1)
})
