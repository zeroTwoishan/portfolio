import { test, mock } from 'node:test'
import assert from 'node:assert/strict'

// A tiny fake Web Audio graph: counts what gets created, lets the test move currentTime.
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
async function fresh({ saved = null, reduced = false } = {}) {
  FakeAC.made = []
  const store = new Map(saved ? [['ik-sound', saved]] : [])
  Object.defineProperty(globalThis, 'sessionStorage', { configurable: true, value: { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, v), removeItem: (k) => store.delete(k) } })
  globalThis.document = Object.assign(new EventTarget(), { hidden: false })
  const mq = Object.assign(new EventTarget(), { matches: reduced })
  globalThis.matchMedia = () => mq
  globalThis.AudioContext = FakeAC
  const s = await import(`./sound.js?${n++}`)
  return { s, store, mq }
}
const ac = () => FakeAC.made[0]
const oscs = () => ac().started.filter((x) => x.kind === 'osc').length

test('a burst of 50 clacks within 100 ms schedules at most 5', async () => {
  const { s } = await fresh()
  s.setSound(true)
  for (let i = 0; i < 50; i++) (ac().currentTime = i * 0.002, s.clack({ width: 90, impact: 800 }))
  assert.ok(oscs() >= 1 && oscs() <= 5, `scheduled ${oscs()}`)
})

test('no clack below gain 0.01, and nothing while off', async () => {
  const { s } = await fresh()
  s.clack({ width: 90, impact: 800 })
  assert.equal(FakeAC.made.length, 0)
  s.setSound(true)
  s.clack({ width: 90, impact: 30 })
  assert.equal(oscs(), 0)
})

test('a saved "on" shows on but creates no running context before a gesture', async () => {
  const { s } = await fresh({ saved: '1' })
  const seen = []
  s.onSoundChange((v) => seen.push(v))
  s.initSound()
  assert.equal(s.getSound(), true)
  assert.deepEqual(seen, [true])
  s.clack({ impact: 800 })
  assert.equal(FakeAC.made.length, 0)
  document.dispatchEvent(new Event('keydown'))
  assert.equal(FakeAC.made.length, 1)
  assert.equal(ac().state, 'running')
  document.dispatchEvent(new Event('pointerdown')) // one-time: no second context
  assert.equal(FakeAC.made.length, 1)
})

test('muting cancels a pending flap thump and pending gust kicks', async () => {
  mock.timers.enable({ apis: ['setTimeout'] })
  try {
    const { s, store } = await fresh()
    s.setSound(true)
    assert.equal(store.get('ik-sound'), '1')
    let kicks = 0
    s.addPending(() => kicks++)
    s.paper({ dir: 1, duration: 0.68 })
    const before = ac().started.length
    s.setSound(false)
    assert.equal(store.has('ik-sound'), false)
    mock.timers.tick(1000)
    assert.equal(ac().started.length, before, 'no flap after mute')
    assert.equal(kicks, 1)
    assert.ok(ac().stopped >= 1, 'live crinkle stopped')
  } finally { mock.timers.reset() }
})

test('the flap thump plays when nothing mutes it; compact paper has none', async () => {
  mock.timers.enable({ apis: ['setTimeout'] })
  try {
    const { s } = await fresh()
    s.setSound(true)
    s.paper({ dir: 1, duration: 0.68 })
    mock.timers.tick(504) // 0.74 × 680 ms
    assert.equal(ac().started.length, 2)
    ac().currentTime = 1
    s.paper({ compact: true })
    mock.timers.tick(1000)
    assert.equal(ac().started.length, 3)
  } finally { mock.timers.reset() }
})

test('a hidden tab or live reduced motion drops pending sounds; reduced motion plays nothing', async () => {
  const { s, mq } = await fresh()
  s.initSound()
  s.setSound(true)
  let kicks = 0
  s.addPending(() => kicks++)
  document.hidden = true
  document.dispatchEvent(new Event('visibilitychange'))
  assert.equal(kicks, 1)
  document.hidden = false
  document.dispatchEvent(new Event('visibilitychange'))
  s.addPending(() => kicks++)
  mq.matches = true
  mq.dispatchEvent(new Event('change'))
  assert.equal(kicks, 2)
  s.clack({ impact: 800 })
  s.bell(0, 0.1)
  assert.equal(ac().started.length, 0)
})

test('bells throttle per letter (60 ms), not across letters', async () => {
  const { s } = await fresh()
  s.setSound(true)
  s.bell(0, 0.1)
  s.bell(0, 0.1)
  s.bell(1, 0.08)
  assert.equal(oscs(), 6)
  ac().currentTime = 0.061
  s.bell(0, 0.1)
  assert.equal(oscs(), 9)
})
