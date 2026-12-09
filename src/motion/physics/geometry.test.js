import { test } from 'node:test'
import assert from 'node:assert/strict'
import { heroGeometry, fitHeadline, headlineSizes, pendulumParams, TAP } from './geometry.js'
import { cordX } from './wipe.js'
import { startAngleFor, dropProfile } from './pendulum.js'

const VIEWS = [[320, 568], [360, 740], [390, 780], [430, 932], [820, 1180], [1024, 768], [1440, 900]]
const compactAt = (vw) => vw < 1024

// The boards' reference wording, em widths of Archivo 900 / 112% / −0.02em (demo only, never shipped).
const REFERENCE = { a: 7.461, questions: [[3.265, 6.189, 2.304, 6.05], [7.088, 6.5]] }
// Board table (FixesHero): size, or null for the static composition.
const TABLE = { 320: null, 360: null, 390: 30, 430: 34, 820: 64, 1024: 84, 1440: 96 }

// Every guarantee a passing fit must give (MOTION.md §2).
function assertSafe(r, vw, label) {
  const top = r.union.top - r.pivotY
  assert.ok(cordX(r.swapDeg, top, r.cx) >= r.union.right + 8 - 1e-9, `${label}: cord 8 px past the top-right at the swap`)
  assert.ok(cordX(r.A, top, r.cx) >= r.union.right + 24 - 1e-9, `${label}: 16 px further at the right extreme`)
  assert.ok(cordX(-r.A, top, r.cx) <= r.union.left - 24 + 1e-9, `${label}: mirrored clearance at the left extreme`)
  const tagX = r.L * Math.sin((r.A * Math.PI) / 180)
  assert.ok(r.cx + tagX + TAP / 2 <= vw + 1e-9 && r.cx - tagX - TAP / 2 >= -1e-9, `${label}: 76 px tap target on screen`)
}

test('headline size ladders', () => {
  assert.deepEqual(headlineSizes(1440, false), [96, 92, 88, 84, 80, 76, 72, 68, 64])
  assert.deepEqual(headlineSizes(820, true), [64, 60, 56, 52, 48, 44, 40])
  assert.deepEqual(headlineSizes(390, true), [36, 34, 32, 30, 28])
})

test('reference wording reproduces the board table', () => {
  for (const [vw, H] of VIEWS) {
    const r = fitHeadline({ vw, H, lines: REFERENCE, compact: compactAt(vw) })
    assert.equal(r ? r.size : null, TABLE[vw], `${vw}×${H}`)
    if (r) assertSafe(r, vw, `${vw}×${H}`)
  }
  const big = fitHeadline({ vw: 1440, H: 900, lines: REFERENCE, compact: false })
  assert.equal(big.A, 28)
  assert.ok(Math.abs(big.Areq - 21) < 0.05)
  const phone = fitHeadline({ vw: 390, H: 780, lines: REFERENCE, compact: true })
  assert.equal(Math.round(phone.A), 7)
  assert.ok(Math.abs(phone.Areq - 6.9) < 0.05)
})

test('the real headline array: each viewport fits a size safely or falls back to static', async (t) => {
  const { headlines } = await import('../../data/projects.js').catch(() => ({}))
  if (!headlines?.answer || !headlines?.questions) return t.skip('src/data/projects.js does not export `headlines` yet')
  // shortcut: em widths estimated at 0.78 em per character (Archivo 900 / 112% capitals); production measures the DOM.
  const em = (line) => line.length * 0.78
  const lines = { a: Math.max(...headlines.answer.map(em)), questions: headlines.questions.map((q) => q.map(em)) }
  for (const [vw, H] of VIEWS) {
    const r = fitHeadline({ vw, H, lines, compact: compactAt(vw) })
    if (r === null) continue // static composition
    assert.ok(headlineSizes(vw, compactAt(vw)).includes(r.size))
    assertSafe(r, vw, `${vw}×${H}`)
  }
})

test('union: a taller or wider next question is still fully hidden at the swap', () => {
  const lines = { a: 5, questions: [[4, 4], [6.5, 3, 5, 6], [7.2, 2]] } // short, then tall, then wide
  for (const [vw, H] of [[1440, 900], [820, 1180]]) {
    const compact = compactAt(vw), r = fitHeadline({ vw, H, lines, compact })
    assert.ok(r, `${vw} fits`)
    const lh = 0.9 * r.size, cy = compact ? 0.51 * H : 0.5 * H
    for (const q of lines.questions) {
      const half = (Math.max(...q) * r.size) / 2, h = q.length * lh
      const box = { right: vw / 2 + half, top: cy - h / 2 }
      // The cord leans right, so it is nearest the text at the box's top: the whole box is left of the cord.
      assert.ok(cordX(r.swapDeg, box.top - r.pivotY, r.cx) >= box.right + 8 - 1e-9)
    }
  }
})

test('left-heavy union: left clearance is checked at the TOP of the text', () => {
  // Desktop 1440 × 900 (pivot −720, A = 28°). Text 144 → 770 wide, 300 → 600 tall: far more of it left of centre.
  // Checking the left side at the text's bottom (the old code) needs only 24.4° and passes; at the top it needs 30.5°.
  const union = { left: 144, right: 770, top: 300, bottom: 600 }
  const r = heroGeometry({ vw: 1440, H: 900, union, tag: 88, compact: false })
  assert.equal(r.A, 28)
  assert.equal(r.ok, false)
  assert.ok(r.Areq > 30)
  // Why it must fail: at the left extreme the cord at the text's top is still over the text.
  assert.ok(cordX(-r.A, union.top - r.pivotY, r.cx) > union.left - 24)
})

test('startAngleFor: the first 10 right extremes stay within [Areq, Amax]', () => {
  for (const [vw, H] of VIEWS) {
    const r = fitHeadline({ vw, H, lines: REFERENCE, compact: compactAt(vw) })
    if (!r) continue
    const p = pendulumParams({ vw, H, ...r })
    const { right } = dropProfile(startAngleFor(r.A, p), p, { peaks: 10 })
    assert.equal(right.length, 10)
    assert.ok(Math.abs(right[0].deg - r.A) < 0.01, `${vw}: first peak ${right[0].deg} vs A ${r.A}`)
    // 0.01° slack: a later extreme can drift up ~0.0003° (430 px), far under a pixel at the tag.
    for (const { deg } of right) assert.ok(deg >= r.Areq && deg <= r.Amax + 0.01, `${vw}: extreme ${deg} outside [${r.Areq}, ${r.Amax}]`)
  }
})
