import { test } from 'node:test'
import assert from 'node:assert/strict'
import { flapSequence } from './flap.js'
import { mulberry32 } from './rng.js'

test('every split-flap sequence ends on its target digit, including 0', () => {
  const rnd = mulberry32(1)
  for (let target = 0; target <= 9; target++) for (let counterIndex = 0; counterIndex < 3; counterIndex++) for (let digitIndex = 0; digitIndex < 3; digitIndex++) {
    const seq = flapSequence(target, { counterIndex, digitIndex, rnd })
    assert.equal(seq.length, 6 + 2 * counterIndex + 2 * digitIndex)
    assert.equal(seq.at(-1), String(target))
    assert.ok(seq.every((d) => /^[0-9]$/.test(d)))
  }
})
