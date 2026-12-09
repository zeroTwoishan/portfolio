import { test } from 'node:test'
import assert from 'node:assert/strict'
import { rectToQuad, validQuad } from './homography.js'

// Apply a column-major matrix3d to (x, y, 0, 1) and divide by w.
const apply = (m, x, y) => { const w = m[3] * x + m[7] * y + m[15]; return [(m[0] * x + m[4] * y + m[12]) / w, (m[1] * x + m[5] * y + m[13]) / w] }

const quads = [
  [[10, 20], [130, 5], [150, 90], [0, 110]],
  [[0, 0], [1, 0], [1, 1], [0, 1]],
  [[300, 300], [900, 340], [880, 420], [310, 395]],
]

test('the unit square maps onto each convex quad’s corners (± 0.01 px)', () => {
  for (const q of quads) {
    const m = rectToQuad(1, 1, q)
    ;[[0, 0], [1, 0], [1, 1], [0, 1]].forEach(([x, y], i) => {
      const [X, Y] = apply(m, x, y)
      assert.ok(Math.abs(X - q[i][0]) <= 0.01 && Math.abs(Y - q[i][1]) <= 0.01, `${X},${Y} ≠ ${q[i]}`)
    })
  }
})

test('a w × h rect maps its corners too', () => {
  const q = quads[0], m = rectToQuad(41, 24, q)
  ;[[0, 0], [41, 0], [41, 24], [0, 24]].forEach(([x, y], i) => {
    const [X, Y] = apply(m, x, y)
    assert.ok(Math.abs(X - q[i][0]) <= 0.01 && Math.abs(Y - q[i][1]) <= 0.01)
  })
})

test('a rectangle to a parallelogram is affine (perspective terms 0)', () => {
  const m = rectToQuad(40, 20, [[5, 5], [45, 15], [55, 45], [15, 35]])
  assert.ok(Math.abs(m[3]) < 1e-12 && Math.abs(m[7]) < 1e-12)
  assert.equal(m[15], 1)
})

test('degenerate, non-convex and non-finite quads are reported', () => {
  assert.equal(validQuad([[0, 0], [1, 0], [2, 0], [0, 1]]), false) // collinear corner
  assert.equal(validQuad([[0, 0], [2, 0], [0.5, 0.5], [0, 2]]), false) // dent
  assert.equal(validQuad([[0, 0], [1, 0], [1, NaN], [0, 1]]), false)
  assert.equal(validQuad([[0, 0], [1, 1], [1, 0], [0, 1]]), false) // bow tie
  assert.equal(rectToQuad(1, 1, [[0, 0], [0, 0], [0, 0], [0, 0]]), null)
  assert.equal(validQuad(quads[0]), true)
})
