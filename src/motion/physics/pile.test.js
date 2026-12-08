import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createPile, stepPile, asleep, rows, resizePile, wrapSlots, STEP } from './pile.js'

const fixture = (name) => JSON.parse(readFileSync(new URL(`../../../handoff/portfolio-v2/reference/data/${name}`, import.meta.url), 'utf8'))
const desktop = fixture('skills-pile-desktop-1200x230.json')
const widths = desktop.chips.map((c) => c.w) // the reference's estimated widths

const settle = (p) => { while (!asleep(p)) stepPile(p, 1 / 60) }
function assertResting(p) {
  for (const c of p.chips) assert.ok(c.x >= 0 && c.x + c.w <= p.W && c.y + c.h <= p.H + 1e-9, 'chip inside the container')
  for (let i = 0; i < p.chips.length; i++) for (let j = i + 1; j < p.chips.length; j++) {
    const a = p.chips[i], b = p.chips[j]
    const ox = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x), oy = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y)
    assert.ok(ox <= 0.5 || oy <= 0.5, `chips ${i} and ${j} overlap ${ox.toFixed(2)} × ${oy.toFixed(2)}`)
  }
  assert.ok(rows(p) <= 6, `${rows(p)} rows`)
}

test('desktop 1200 × 230 pile: asleep by 6 s, inside, no overlaps, ≤ 6 rows, matches the fixture', () => {
  const p = createPile({ W: 1200, H: 230, widths, chipH: 42, seed: 3 })
  settle(p)
  assert.ok(p.n * STEP <= 6)
  assertResting(p)
  p.chips.forEach((c, i) => {
    assert.ok(Math.abs(c.x - desktop.chips[i].x) <= 0.5 && Math.abs(c.y - desktop.chips[i].y) <= 0.5, `chip ${i} (${desktop.chips[i].l})`)
  })
})

test('860 px wide: ≤ 6 rows, no overlaps', () => {
  const p = createPile({ W: 860, H: 230, widths, chipH: 42, seed: 3 })
  settle(p)
  assertResting(p)
})

test('a narrower resize after sleep re-settles inside without overlaps', () => {
  const p = createPile({ W: 1200, H: 230, widths, chipH: 42, seed: 3 })
  settle(p)
  resizePile(p, 1030)
  assert.equal(asleep(p), false)
  settle(p)
  assert.equal(p.W, 1030)
  assertResting(p)
})

test('wrapSlots reproduces the mobile fixtures', () => {
  for (const [name, W, rowsWant] of [['skills-slots-mobile-342.json', 342, 8], ['skills-slots-mobile-272.json', 272, 10]]) {
    const f = fixture(name)
    const r = wrapSlots(f.chips.map((c) => c.w), W, 36, 10)
    assert.equal(r.rows, rowsWant)
    assert.equal(r.height, f.height)
    assert.deepEqual(r.chips, f.chips.map(({ x, y, w }) => ({ x, y, w })))
  }
})
