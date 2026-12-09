import { test, mock } from 'node:test'
import assert from 'node:assert/strict'

// A tiny fake Web Audio graph that follows a browser's autoplay policy: with autoplay allowed the context starts
// running; otherwise it starts suspended, and resume() succeeds only inside a user gesture. resume() settles
// asynchronously, as in browsers. It counts what gets created and lets the test move currentTime.
const param = () => ({ value: 0, setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {}, cancelScheduledValues() {} })
const node = (extra = {}) => ({ connect: (n) => n, disconnect() {}, ...extra })
class FakeAC {
  static made = []
  static allowed = false // the browser lets audio start without a gesture
  static gesture = false // a trusted interaction is being dispatched
  constructor() { this.state = FakeAC.allowed ? 'running' : 'suspended'; this.currentTime = 0; this.sampleRate = 8000; this.destination = node(); this.started = []; this.stopped = 0; FakeAC.made.push(this) }
  resume() {
    const ok = FakeAC.allowed || FakeAC.gesture
    return Promise.resolve().then(() => {
      if (!ok) throw new Error('NotAllowedError')
      this.state = 'running'
      this.onstatechange?.()
    })
  }
  interrupt(state = 'interrupted') { this.state = state; this.onstatechange?.() }
  src(extra) { const s = node({ start: (at) => this.started.push(s), stop: () => this.stopped++, ...extra }); return s }
  createGain() { return node({ gain: param() }) }
  createBiquadFilter() { return node({ frequency: param(), Q: param() }) }
  createOscillator() { return this.src({ kind: 'osc', frequency: param() }) }
  createBufferSource() { return this.src({ kind: 'buf' }) }
  createBuffer(c, n) { const d = new Float32Array(n); return { getChannelData: () => d } }
}

// A minimal event target with browser semantics: removeEventListener(type, fn, true) really removes a listener
// added with capture true (Node's EventTarget does not, which hid the bug Codex found in browsers).
class Target {
  #l = new Map()
  addEventListener(t, f) { (this.#l.get(t) ?? this.#l.set(t, new Set()).get(t)).add(f) }
  removeEventListener(t, f) { this.#l.get(t)?.delete(f) }
  dispatchEvent(e) { for (const f of [...(this.#l.get(e.type) ?? [])]) f(e); return true }
}

let n = 0
async function fresh({ reduced = false, allowed = false } = {}) {
  FakeAC.made = []
  FakeAC.allowed = allowed
  const storage = [] // any use of sessionStorage / localStorage is recorded: there is no saved opt-in state
  const spy = { getItem: (k) => (storage.push(['get', k]), null), setItem: (k) => storage.push(['set', k]), removeItem: (k) => storage.push(['remove', k]) }
  Object.defineProperty(globalThis, 'sessionStorage', { configurable: true, value: spy })
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: spy })
  globalThis.document = Object.assign(new Target(), { hidden: false })
  const mq = Object.assign(new Target(), { matches: reduced })
  globalThis.matchMedia = () => mq
  globalThis.AudioContext = FakeAC
  const s = await import(`./sound.js?${n++}`)
  return { s, mq, storage }
}
const ac = () => FakeAC.made[0]
const oscs = () => ac().started.filter((x) => x.kind === 'osc').length
const settle = () => new Promise((r) => setImmediate(r)) // let resume() settle
// An ordinary interaction: the browser grants activation while it is dispatched.
const interact = (type = 'click') => { FakeAC.gesture = true; try { document.dispatchEvent(new Event(type)) } finally { FakeAC.gesture = false } }
// A real tap on a phone: several events, with resume() settling between them (Codex saw the old listeners removed
// by the later events of the very tap that unlocked audio).
async function tap() {
  for (const type of ['pointerdown', 'pointerup', 'touchend', 'click']) (interact(type), await settle())
}
// A fresh visit with autoplay blocked, then one ordinary tap.
async function unlocked(opts) {
  const f = await fresh(opts)
  f.s.initSound()
  await tap()
  return f
}

test('autoplay blocked: the context is ready from load but silent; scrolling alone plays nothing; a click unlocks it', async () => {
  const { s, storage } = await fresh()
  s.initSound()
  await settle()
  assert.equal(FakeAC.made.length, 1, 'prepared at load')
  assert.equal(ac().state, 'suspended')
  s.clack({ width: 90, impact: 800 }) // a cue from scrolling: no interaction yet
  assert.equal(ac().started.length, 0)
  assert.equal(s.soundReady(), false)
  interact()
  await settle()
  assert.equal(ac().state, 'running')
  assert.equal(s.soundReady(), true)
  assert.equal(ac().started.length, 0, 'the earlier scroll cue was dropped, not played late')
  ac().currentTime = 1
  s.clack({ width: 90, impact: 800 })
  assert.equal(oscs(), 1, 'the next cue plays at its normal time')
  assert.equal(FakeAC.made.length, 1, 'one context, reused')
  assert.deepEqual(storage, [], 'no saved opt-in state')
})

test('autoplay allowed: the first eligible cue plays from page load, after a scroll only', async () => {
  const { s } = await fresh({ allowed: true })
  s.initSound()
  await settle()
  assert.equal(ac().state, 'running')
  s.clack({ width: 90, impact: 800 })
  assert.equal(oscs(), 1)
})

test('a key press or a tap (touchend, pointerup) unlocks sound as well as a click', async () => {
  for (const type of ['keydown', 'touchend', 'pointerup']) {
    const { s } = await fresh()
    s.initSound()
    interact(type)
    await settle()
    assert.equal(s.soundReady(), true, type)
  }
})

test('the unlocking interaction plays its own cue as soon as the context runs; a cue whose moment passed is dropped', async () => {
  mock.timers.enable({ apis: ['Date'] })
  try {
    const { s } = await fresh()
    s.initSound()
    await settle()
    // The tap that unlocks audio also turns a Field Notes page: its paper cue is asked for while resume() is in flight.
    interact()
    s.paper({ dir: 1, duration: 0.68 })
    assert.equal(ac().started.length, 0, 'not yet: the context is still resuming')
    await settle()
    assert.equal(ac().started.length, 1, 'the page turn is heard once the context runs')
    // Interrupted again; this time the resume takes too long, so the cue's animation has moved on.
    ac().interrupt('suspended')
    ac().currentTime = 2
    interact()
    s.paper({ dir: 1, duration: 0.68 })
    mock.timers.tick(400)
    await settle()
    assert.equal(ac().state, 'running')
    assert.equal(ac().started.length, 1, 'a cue 400 ms old is dropped, not played out of sync')
  } finally { mock.timers.reset() }
})

test('a second gesture after suspension resumes the context (Codex review on PR #4)', async () => {
  const { s } = await unlocked()
  assert.equal(ac().state, 'running')
  ac().interrupt('suspended') // e.g. the system took the audio session
  assert.equal(s.soundReady(), false)
  await tap()
  assert.equal(ac().state, 'running', 'the next ordinary tap brings it back')
  ac().currentTime = 1
  s.clack({ width: 90, impact: 800 })
  assert.equal(oscs(), 1)
})

test('iOS "interrupted": returning to the page resumes it when allowed, otherwise the next interaction does', async () => {
  // Allowed: back from another app, it resumes on its own.
  {
    const { s } = await fresh({ allowed: true })
    s.initSound()
    await settle()
    document.hidden = true
    ac().interrupt('interrupted')
    document.dispatchEvent(new Event('visibilitychange'))
    document.hidden = false
    document.dispatchEvent(new Event('visibilitychange'))
    await settle()
    assert.equal(ac().state, 'running')
    assert.equal(s.soundReady(), true)
  }
  // Not allowed without a gesture: still interrupted on return, then the next tap resumes it.
  {
    const { s } = await unlocked()
    ac().interrupt('interrupted')
    document.dispatchEvent(new Event('visibilitychange'))
    await settle()
    assert.equal(ac().state, 'interrupted')
    await tap()
    assert.equal(ac().state, 'running')
    assert.equal(s.soundReady(), true)
  }
})

test('a burst of 50 clacks within 100 ms schedules at most 5', async () => {
  const { s } = await unlocked()
  for (let i = 0; i < 50; i++) (ac().currentTime = i * 0.002, s.clack({ width: 90, impact: 800 }))
  assert.ok(oscs() >= 1 && oscs() <= 5, `scheduled ${oscs()}`)
})

test('no clack below gain 0.01', async () => {
  const { s } = await unlocked()
  s.clack({ width: 90, impact: 30 })
  assert.equal(oscs(), 0)
})

test('a hidden tab cancels a pending flap thump and pending gust kicks, and stops what is playing', async () => {
  const { s } = await unlocked()
  mock.timers.enable({ apis: ['setTimeout'] })
  try {
    let kicks = 0
    s.addPending(() => kicks++)
    s.paper({ dir: 1, duration: 0.68 })
    const before = ac().started.length
    document.hidden = true
    document.dispatchEvent(new Event('visibilitychange'))
    mock.timers.tick(1000)
    assert.equal(ac().started.length, before, 'no flap after the tab is hidden')
    assert.equal(kicks, 1)
    assert.ok(ac().stopped >= 1, 'live crinkle stopped')
    document.hidden = false
    document.dispatchEvent(new Event('visibilitychange'))
    ac().currentTime = 2
    s.clack({ width: 90, impact: 800 })
    assert.equal(oscs(), 1, 'audible again once visible')
  } finally { mock.timers.reset() }
})

test('the flap thump plays when nothing silences it; compact paper has none', async () => {
  const { s } = await unlocked()
  mock.timers.enable({ apis: ['setTimeout'] })
  try {
    s.paper({ dir: 1, duration: 0.68 })
    mock.timers.tick(504) // 0.74 × 680 ms
    assert.equal(ac().started.length, 2)
    ac().currentTime = 1
    s.paper({ compact: true })
    mock.timers.tick(1000)
    assert.equal(ac().started.length, 3)
  } finally { mock.timers.reset() }
})

test('live reduced motion drops pending sounds; reduced motion plays nothing, even after an interaction', async () => {
  const { s, mq } = await unlocked()
  let kicks = 0
  s.addPending(() => kicks++)
  mq.matches = true
  mq.dispatchEvent(new Event('change'))
  assert.equal(kicks, 1)
  s.clack({ impact: 800 })
  s.bell(0, 0.1)
  assert.equal(ac().started.length, 0)
  const r = await unlocked({ reduced: true })
  r.s.clack({ impact: 800 })
  assert.equal(ac().started.length, 0)
})

test('bells throttle per letter (60 ms), not across letters', async () => {
  const { s } = await unlocked()
  s.bell(0, 0.1)
  s.bell(0, 0.1)
  s.bell(1, 0.08)
  assert.equal(oscs(), 6)
  ac().currentTime = 0.061
  s.bell(0, 0.1)
  assert.equal(oscs(), 9)
})
