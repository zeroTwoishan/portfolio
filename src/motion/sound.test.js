import { test, mock } from 'node:test'
import assert from 'node:assert/strict'

// A tiny fake Web Audio graph: counts what gets created, lets the test move currentTime. Like a browser under an
// autoplay policy, it starts suspended; resume() (called inside a gesture) makes it run.
const param = () => ({ value: 0, setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {}, cancelScheduledValues() {} })
const node = (extra = {}) => ({ connect: (n) => n, disconnect() {}, ...extra })
class FakeAC {
  static made = []
  constructor() { this.state = 'suspended'; this.currentTime = 0; this.sampleRate = 8000; this.destination = node(); this.started = []; this.stopped = 0; FakeAC.made.push(this) }
  resume() { this.state = 'running'; return Promise.resolve() }
  src(extra) { const s = node({ start: (at) => this.started.push(s), stop: () => this.stopped++, ...extra }); return s }
  createGain() { return node({ gain: param() }) }
  createBiquadFilter() { return node({ frequency: param(), Q: param() }) }
  createOscillator() { return this.src({ kind: 'osc', frequency: param() }) }
  createBufferSource() { return this.src({ kind: 'buf' }) }
  createBuffer(c, n) { const d = new Float32Array(n); return { getChannelData: () => d } }
}

let n = 0
async function fresh({ reduced = false } = {}) {
  FakeAC.made = []
  const storage = [] // any use of sessionStorage / localStorage is recorded: the opt-in state is retired
  const spy = { getItem: (k) => (storage.push(['get', k]), null), setItem: (k) => storage.push(['set', k]), removeItem: (k) => storage.push(['remove', k]) }
  Object.defineProperty(globalThis, 'sessionStorage', { configurable: true, value: spy })
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: spy })
  globalThis.document = Object.assign(new EventTarget(), { hidden: false })
  const mq = Object.assign(new EventTarget(), { matches: reduced })
  globalThis.matchMedia = () => mq
  globalThis.AudioContext = FakeAC
  const s = await import(`./sound.js?${n++}`)
  return { s, mq, storage }
}
const ac = () => FakeAC.made[0]
const oscs = () => ac().started.filter((x) => x.kind === 'osc').length
// A fresh visit, then one ordinary interaction.
async function unlocked(opts) {
  const f = await fresh(opts)
  f.s.initSound()
  document.dispatchEvent(new Event('click'))
  return f
}

test('a fresh visit: nothing plays and no context exists before an interaction; a click unlocks it', async () => {
  const { s, storage } = await fresh()
  s.initSound()
  s.clack({ width: 90, impact: 800 })
  s.paper({ dir: 1 })
  assert.equal(FakeAC.made.length, 0, 'no context before a gesture')
  assert.equal(s.soundReady(), false)
  document.dispatchEvent(new Event('click'))
  assert.equal(FakeAC.made.length, 1)
  assert.equal(ac().state, 'running')
  assert.equal(s.soundReady(), true)
  assert.equal(ac().started.length, 0, 'cues from before the unlock are dropped, not played late')
  ac().currentTime = 1
  s.clack({ width: 90, impact: 800 })
  assert.equal(oscs(), 1, 'the next cue plays at its normal time')
  document.dispatchEvent(new Event('click')) // the listener is gone: no second context
  assert.equal(FakeAC.made.length, 1)
  assert.deepEqual(storage, [], 'no saved opt-in state')
})

test('a key press or a tap (touchend, pointerup) unlocks sound as well as a click', async () => {
  for (const type of ['keydown', 'touchend', 'pointerup']) {
    const { s } = await fresh()
    s.initSound()
    document.dispatchEvent(new Event(type))
    assert.equal(s.soundReady(), true, type)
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
  mock.timers.enable({ apis: ['setTimeout'] })
  try {
    const { s } = await unlocked()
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
  mock.timers.enable({ apis: ['setTimeout'] })
  try {
    const { s } = await unlocked()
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
