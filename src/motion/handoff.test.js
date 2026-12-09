import { test, mock, beforeEach, afterEach } from 'node:test'
import assert from 'node:assert/strict'
import { decide, createHandoff } from './handoff.js'

let clock
beforeEach(() => {
  clock = 1000
  mock.timers.enable({ apis: ['setTimeout'] })
  globalThis.document = Object.assign(new EventTarget(), { hidden: false })
})
afterEach(() => mock.timers.reset())

const advance = (ms) => ((clock += ms), mock.timers.tick(ms))
const setHidden = (v) => ((document.hidden = v), document.dispatchEvent(new Event('visibilitychange')))

// A moving, visible hero whose settle never completes on its own (no frames): the test delivers it.
function movingHero(over = {}) {
  const h = { onScreen: true, static: false, paused: false, holding: false, reduced: false, settles: 0, done: null, ...over }
  h.visible = () => h.onScreen
  h.settle = (cb) => (h.settles++, (h.done = cb))
  return h
}

function setup(hero) {
  const ho = createHandoff({ now: () => clock })
  if (hero) ho.register(hero)
  let n = 0
  ho.onRelease(() => n++)
  return { ho, count: () => n }
}

test('pure: every immediate case releases now; a moving visible hero settles with a 0.6 s deadline', () => {
  const moving = { visible: true, static: false, paused: false, holding: false, reduced: false }
  for (const k of ['static', 'paused', 'holding', 'reduced']) assert.equal(decide({ ...moving, [k]: true }, 0).action, 'release-now', k)
  assert.equal(decide({ ...moving, visible: false }, 0).action, 'release-now', 'off-screen')
  assert.equal(decide(null, 0).action, 'release-now', 'absent')
  assert.deepEqual(decide(moving, 2500), { action: 'settle', deadline: 3100 })
})

test('each immediate case releases at once from either trigger, without asking the hero to settle', () => {
  for (const [over, reason] of [[{ onScreen: false }, 'about-30'], [{ static: true }, 'hero-40'], [{ paused: true }, 'about-30'], [{ holding: true }, 'hero-40'], [{ reduced: true }, 'about-30']]) {
    const h = movingHero(over)
    const { ho, count } = setup(h)
    assert.equal(ho.request(reason).action, 'release-now')
    assert.equal(count(), 1)
    assert.equal(h.settles, 0)
  }
  const { ho, count } = setup(null)
  assert.equal(ho.request('about-30').action, 'release-now')
  assert.equal(count(), 1)
})

test('a moving visible hero settles; release on settle done; a second trigger is ignored', () => {
  const h = movingHero()
  const { ho, count } = setup(h)
  assert.deepEqual(ho.request('about-30'), { reason: 'about-30', action: 'settle', deadline: 1600 })
  assert.equal(h.settles, 1)
  advance(200)
  assert.equal(ho.request('hero-40'), null)
  assert.equal(h.settles, 1)
  h.done()
  assert.equal(count(), 1)
  advance(1000)
  h.done()
  assert.equal(count(), 1)
})

test('hero unregisters right after a visible settle starts: the deadline alone releases once', () => {
  const h = movingHero()
  const { ho, count } = setup(h)
  const off = ho.register(h)
  ho.request('about-30')
  off()
  advance(599)
  assert.equal(count(), 0)
  advance(1)
  assert.equal(count(), 1)
  advance(5000)
  assert.equal(count(), 1)
})

test('tab hidden past the deadline: one release on return, stale completion ignored, Pause untouched', () => {
  const h = movingHero()
  const { ho, count } = setup(h)
  ho.request('hero-40')
  advance(100)
  setHidden(true)
  advance(2000) // the timer fires while hidden: no release
  assert.equal(count(), 0)
  setHidden(false)
  assert.equal(count(), 1)
  h.done() // the glide finishes once frames resume
  setHidden(true)
  setHidden(false)
  advance(1000)
  assert.equal(count(), 1)
  assert.equal(h.settles, 1, 'no replay')
  assert.equal(h.paused, false, "the visitor's Pause flag is untouched")
  assert.equal(ho.released, true)
})

test('a late onRelease subscriber is called once, at once', () => {
  const { ho } = setup(null)
  ho.request('about-30')
  let n = 0
  ho.onRelease(() => n++)
  assert.equal(n, 1)
})
