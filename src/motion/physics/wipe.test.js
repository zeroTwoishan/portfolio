import { test } from 'node:test'
import assert from 'node:assert/strict'
import { cordX, clipPaths, createSwapper } from './wipe.js'

test('cord x at the top and bottom for known angles', () => {
  assert.equal(cordX(0, 500, 320), 320)
  assert.ok(Math.abs(cordX(45, 100, 320) - 420) < 1e-9)
  assert.ok(Math.abs(cordX(-45, 100, 320) - 220) < 1e-9)
  // Reference hero: pivot 320 above the top, H 400, cx 320. tan 28° = 0.5317.
  const { a, b } = clipPaths({ deg: 28, pivotDepth: 320, H: 400, cx: 320 })
  assert.equal(a, 'polygon(0 0, 490.1px 0, 702.8px 100%, 0 100%)')
  assert.equal(b, 'polygon(490.1px 0, 100% 0, 100% 100%, 702.8px 100%)')
  assert.equal(clipPaths({ deg: -28, pivotDepth: 320, H: 400, cx: 320 }).a, 'polygon(0 0, 149.9px 0, -62.8px 100%, 0 100%)')
})

test('the swap fires on entering the hidden zone only', () => {
  const sw = createSwapper(20)
  const fires = [25, 22, 10, -28, 0, 19.9, 20, 27, 28, 21, 15, 21].map((d) => sw.update(d))
  //            in  in  out  out out out  ENTER in in  in  out ENTER
  assert.deepEqual(fires, [false, false, false, false, false, false, true, false, false, false, false, true])
})

test('the swap never fires while paused, nor on resuming inside the zone', () => {
  const sw = createSwapper(20)
  sw.update(0)
  assert.equal(sw.update(28, { paused: true }), false) // glides to the right extreme while paused
  assert.equal(sw.update(28), false) // Play from the extreme: still inside
  sw.update(-28)
  assert.equal(sw.update(25), true)
})
