import { test } from 'node:test'
import assert from 'node:assert/strict'
import { railClips, railGiveWay } from './rail.js'

// Rail box 500 → 700 in the viewport (200 px). Marks (22 px) at local 20, 70, 120, 170.
const T = 500, B = 700

test('inside one band: one layer shows everything, the other nothing', () => {
  const c = railClips([{ top: -300, bottom: 900, tone: 'light' }, { top: 900, bottom: 2000, tone: 'dark' }], T, B)
  assert.equal(c.ink, 'inset(0px 0 0px 0)')
  assert.equal(c.paper, 'inset(100% 0 0 0)')
})

test('an edge between marks (local 100, between the marks at 70–92 and 120–142)', () => {
  const c = railClips([{ top: -300, bottom: 600, tone: 'dark' }, { top: 600, bottom: 1500, tone: 'light' }], T, B)
  assert.equal(c.paper, 'inset(0px 0 100px 0)')
  assert.equal(c.ink, 'inset(100px 0 0px 0)')
})

test('an edge through a mark splits it at the same px in both layers', () => {
  const c = railClips([{ top: 0, bottom: 631.5, tone: 'light' }, { top: 631.5, bottom: 1400, tone: 'dark' }], T, B)
  assert.equal(c.ink, 'inset(0px 0 68.5px 0)') // ink ends at local 131.5, inside the mark at 120–142
  assert.equal(c.paper, 'inset(131.5px 0 0px 0)')
})

test('a sagging edge moves the split by the sag at the rail', () => {
  const c = railClips([{ top: 0, bottom: 600, tone: 'light' }, { top: 600, bottom: 1400, tone: 'dark' }], T, B, 6)
  assert.equal(c.ink, 'inset(0px 0 94px 0)')
  assert.equal(c.paper, 'inset(106px 0 0px 0)')
})

test('two separate bands of one tone become a polygon', () => {
  const c = railClips([
    { top: 0, bottom: 540, tone: 'light' },
    { top: 540, bottom: 660, tone: 'dark' },
    { top: 660, bottom: 900, tone: 'light' },
  ], T, B)
  assert.equal(c.ink, 'polygon(0 0px, 100% 0px, 100% 40px, 0 40px, 0 160px, 100% 160px, 100% 200px, 0 200px)')
  assert.equal(c.paper, 'inset(40px 0 40px 0)')
})

// innerHeight 800, footer 400 tall with its link row 250 down: the row's viewport top is 650.
const g = (mainBottomPage, railFocused = false) =>
  railGiveWay({ mainBottomPage, scrollY: 5000, innerHeight: 800, footerHeight: 400, linkRowOffsetTop: 250, railFocused })

test('gives way only once main clears the footer link row', () => {
  assert.equal(g(5651), false) // main's bottom at 651: the row is still covered
  assert.equal(g(5650), true) // at the row's top
  assert.equal(g(5500), true)
})

test('focus wins over give-way', () => {
  assert.equal(g(5500, true), false)
  assert.equal(g(5700, true), false)
})
