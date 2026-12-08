import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createPortrait, stepPortrait, scrollPortrait } from './portrait.js'

const DT = 1 / 240
const run = (P, until) => { while (P.t < until) stepPortrait(P, DT) }

test('portrait drops, rests at −5°, straightens after 140 px of scroll, and never re-drops', () => {
  const P = createPortrait({ s: 280 / 180 })
  run(P, 3)
  assert.ok(P.taut && P.arm)
  assert.ok(Math.abs(P.th + 5) < 1.2, `rest ${P.th}`)
  for (let i = 0; i < 7; i++) { scrollPortrait(P, -20); run(P, P.t + 0.05) } // 140 px, scrolling up
  run(P, P.t + 2)
  assert.equal(P.goal, 1)
  assert.ok(Math.abs(P.th) < 0.3, `straight ${P.th}`)
  const y = P.y
  for (let i = 0; i < 20; i++) { scrollPortrait(P, i % 2 ? 40 : -40); run(P, P.t + 0.05) }
  assert.ok(Math.abs(P.y - y) < 0.5 && Math.abs(P.th) < 0.3, 'scrolling no longer moves it')
})
