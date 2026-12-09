// Site sound (MOTION.md §16.0, as changed by Ishan on PR #3 and PR #4): Web Audio synthesis only, on for every visit,
// with no switch, no prompt and nothing saved. The context is prepared at load and plays at once where the browser
// allows it; otherwise any ordinary tap, click or key press anywhere starts it, and the same interaction's own cue
// plays as soon as it runs. It recovers after an interruption (suspended, or iOS Safari's "interrupted"): by itself
// on return to the page when allowed, otherwise on the next ordinary interaction. Cues whose moment has passed are
// dropped, never played late. A hidden tab and reduced motion silence it. No browser global at import time (SSR).
// Recipes: §16.1–16.6, §17.4.

const REDUCED = '(prefers-reduced-motion: reduce)'
// The events browsers accept as user activation for audio (touch counts on touchend / click, not pointerdown).
const GESTURES = ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown']
const RECOVERABLE = new Set(['suspended', 'interrupted'])
const LATE_MS = 150 // a cue asked for during a resume plays if the context runs within this; later, its animation has moved on
let ac = null
let master = null
let inited = false
let inflight = 0 // resume() calls not yet settled
const waiting = [] // cues asked for while a resume is in flight: { at, run }
const pending = new Set() // cancel functions: timers for delayed parts, and caller hooks (the gust's kicks)
const live = new Set() // sources started and not yet ended
const last = new Map() // throttle key → ac.currentTime of the last sound (s)

const reduced = () => typeof matchMedia !== 'undefined' && matchMedia(REDUCED).matches
const hidden = () => typeof document !== 'undefined' && document.hidden

// True while the context runs, the tab is visible and motion is allowed: callers can skip work that only feeds a
// sound (the pile's collision bookkeeping).
export const soundReady = () => !!ac && ac.state === 'running' && !hidden() && !reduced()

// Once, after mount (App). Prepares the context, and keeps listening for the whole visit: every ordinary
// interaction resumes a context that isn't running (first unlock or after an interruption), a return to the page
// tries to resume it by itself, and a hidden tab or a live reduced-motion change silences it.
export function initSound() {
  if (inited || typeof document === 'undefined') return () => {}
  inited = true
  open()
  resume() // succeeds at once where the browser allows playback without a gesture
  const onVisible = () => (hidden() || resume(), sync())
  GESTURES.forEach((e) => document.addEventListener(e, resume, true))
  document.addEventListener('visibilitychange', onVisible)
  const mq = typeof matchMedia !== 'undefined' ? matchMedia(REDUCED) : null
  mq?.addEventListener('change', sync)
  return () => {
    inited = false
    GESTURES.forEach((e) => document.removeEventListener(e, resume, true))
    document.removeEventListener('visibilitychange', onVisible)
    mq?.removeEventListener('change', sync)
  }
}

// Register a cancel for something pending that must die when sound stops (e.g. the gust's kicks). Returns an unregister.
export function addPending(cancel) {
  pending.add(cancel)
  return () => pending.delete(cancel)
}

// The one context, prepared once and reused, never closed.
function open() {
  if (ac) return
  const AC = globalThis.AudioContext || globalThis.webkitAudioContext
  if (!AC) return
  ac = new AC()
  master = ac.createGain()
  master.gain.value = 0
  master.connect(ac.destination)
  ac.onstatechange = sync
}

// Ask a suspended or interrupted context to run. Inside an ordinary interaction the browser grants it; elsewhere it
// may refuse, and the next interaction tries again. Cues asked for meanwhile wait for it (flush).
function resume() {
  if (!ac || !RECOVERABLE.has(ac.state)) return
  inflight++
  Promise.resolve(ac.resume()).then(flush, () => {}).finally(() => {
    if (!--inflight) waiting.length = 0 // refused, or already flushed
    sync()
  })
}

// The context runs: play the cues asked for during the resume, unless their moment has passed.
function flush() {
  sync()
  const now = Date.now()
  for (const w of waiting.splice(0)) if (now - w.at <= LATE_MS) w.run()
}

// A recipe, deferred while a resume is in flight (the interaction that starts audio may also ask for its own cue).
const cue = (fn) => (...args) => {
  if (!soundReady() && inflight && !hidden() && !reduced()) return void waiting.push({ at: Date.now(), run: () => fn(...args) })
  fn(...args)
}

// Hidden tab or reduced motion: ramp master to 0 over 30 ms and drop everything pending. Back to 1 when audible.
function sync() {
  const up = soundReady()
  if (!up) {
    for (const cancel of pending) cancel()
    pending.clear()
  }
  if (!ac) return
  const t = ac.currentTime, g = master.gain
  g.cancelScheduledValues(t)
  g.setValueAtTime(g.value, t)
  g.linearRampToValueAtTime(up ? 1 : 0, t + 0.03)
  if (!up) for (const s of live) try { s.stop(t + 0.03) } catch {}
}

function later(fn, ms) {
  const id = setTimeout(() => (pending.delete(cancel), fn()), ms)
  const cancel = () => clearTimeout(id)
  pending.add(cancel)
}

// Returns the context's time if `key` may sound now, else null.
function gate(key, ms) {
  if (!soundReady()) return null
  const t = ac.currentTime, prev = last.get(key)
  if (prev !== undefined && (t - prev) * 1000 < ms) return null
  last.set(key, t)
  return t
}

// Short-lived source: tracked until it ends, then the whole chain is disconnected.
function play(src, at, chain) {
  let node = src
  for (const n of chain) node = node.connect(n)
  node.connect(master)
  live.add(src)
  src.onended = () => {
    live.delete(src)
    src.disconnect()
    for (const n of chain) n.disconnect()
  }
  src.start(at)
  return src
}

function noise(sec, fill) {
  const sr = ac.sampleRate, n = Math.floor(sr * sec), b = ac.createBuffer(1, n, sr), d = b.getChannelData(0)
  for (let i = 0; i < n; i++) d[i] = fill(i, n, sr)
  const s = ac.createBufferSource()
  s.buffer = b
  return s
}

function filter(type, freq, Q) {
  const f = ac.createBiquadFilter()
  f.type = type
  f.frequency.value = freq
  if (Q) f.Q.value = Q
  return f
}

function gain(v) {
  const g = ac.createGain()
  g.gain.value = v
  return g
}

// Exponential envelope through [time, value] points starting at t.
function env(param, t, points) {
  param.setValueAtTime(points[0][1], t + points[0][0])
  for (const [dt, v] of points.slice(1)) param.exponentialRampToValueAtTime(v, t + dt)
}

// §16.1 page flip; compact is §17.4 (0.22 s, gain 0.1, no flap). duration in seconds, dir 1 forward / −1 back.
function paperNow({ dir = 1, duration = 0.68, compact = false } = {}) {
  const t = gate('paper', 100)
  if (t === null) return
  const fwd = dir >= 0
  let amp = 1
  const crinkle = noise(compact ? 0.22 : 0.32, (i, n, sr) => {
    if (i % Math.floor(sr * 0.003) === 0) amp = 0.45 + Math.random() * 0.55
    return (Math.random() * 2 - 1) * amp
  })
  const bp = filter('bandpass', 0, 0.7), g = gain(0)
  if (compact) {
    env(bp.frequency, t, [[0, fwd ? 900 : 2600], [0.18, fwd ? 3200 : 1000]])
    env(g.gain, t, [[0, 0.0001], [0.05, 0.1], [0.21, 0.0001]])
  } else {
    env(bp.frequency, t, [[0, fwd ? 700 : 2600], [0.24, fwd ? 3200 : 900]])
    env(g.gain, t, [[0, 0.0001], [0.07, 0.16], [0.2, 0.05], [0.3, 0.0001]])
  }
  play(crinkle, t, [bp, g])
  if (compact) return
  // The flap thump is a tracked timer, not a future start(), so a hidden tab or reduced motion can drop it.
  later(() => {
    if (!soundReady()) return
    play(noise(0.05, (i, n) => (Math.random() * 2 - 1) * (1 - i / n)), ac.currentTime, [filter('lowpass', 520), gain(0.22)])
  }, duration * (fwd ? 0.74 : 0.91) * 1000)
}

// §16.2 corner lift, once per pointer arrival.
function liftNow() {
  const t = gate('lift', 120)
  if (t === null) return
  const s = noise(0.12, (i, n) => (Math.random() * 2 - 1) * (Math.random() < 0.25 ? 1 : 0.2) * (1 - i / n))
  play(s, t, [filter('bandpass', 2400, 0.9), gain(0.07)])
}

// §16.3 woody clack; at most one per 24 ms across the pile, none below gain 0.01.
function clackNow({ width = 100, impact = 600 } = {}) {
  const vol = Math.min(1, impact / 1100) ** 1.2 * 0.32
  if (!(vol >= 0.01)) return
  const t = gate('clack', 24)
  if (t === null) return
  const f = 1500 - Math.min(160, width) * 4.2
  const o = ac.createOscillator(), g = gain(0)
  o.type = 'triangle'
  env(o.frequency, t, [[0, f], [0.05, f * 0.62]])
  env(g.gain, t, [[0, 0.0001], [0.002, vol], [0.075, 0.0001]])
  play(o, t, [g]).stop(t + 0.09)
  play(noise(0.025, (i, n) => (Math.random() * 2 - 1) * (1 - i / n)), t, [filter('bandpass', 2600, 1.1), gain(vol * 0.7)])
}

// §16.5 rip, with its snap at 0.33 s (scheduled in the same breath, so it isn't a timer).
function ripNow() {
  const t = gate('rip', 360)
  if (t === null) return
  const s = noise(0.36, (i, n) => (Math.random() * 2 - 1) * (Math.random() < 0.08 + 0.5 * (i / n) ? 1 : 0.12))
  const bp = filter('bandpass', 0, 0.9), g = gain(0)
  env(bp.frequency, t, [[0, 1300], [0.32, 3800]])
  env(g.gain, t, [[0, 0.0001], [0.03, 0.2], [0.28, 0.2], [0.36, 0.0001]])
  play(s, t, [bp, g])
  play(noise(0.03, (i, n) => (Math.random() * 2 - 1) * (1 - i / n)), t + 0.33, [filter('highpass', 2500), gain(0.25)])
}

const NOTES = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.51, 1567.98, 1760, 2093, 2349.32]

// §16.6 chime bell for letter noteIndex (reading order), at most once per letter every 60 ms.
function bellNow(noteIndex, vol) {
  const f = NOTES[noteIndex]
  if (!f || !(vol >= 0.004)) return
  const t = gate('bell' + noteIndex, 60)
  if (t === null) return
  const out = gain(0)
  env(out.gain, t, [[0, 0.0001], [0.003, vol], [1.3, 0.0001]])
  for (const [m, a] of [[1, 1], [2.76, 0.35], [5.4, 0.12]]) {
    const o = ac.createOscillator()
    o.type = 'sine'
    o.frequency.value = f * m
    play(o, t, [gain(a), out]).stop(t + 1.35)
  }
}

// §16.6 the gust's whoosh; the gust itself is at most one per 1.5 s.
function whooshNow() {
  const t = gate('whoosh', 1500)
  if (t === null) return
  const bp = filter('bandpass', 0, 0.6), g = gain(0)
  env(bp.frequency, t, [[0, 300], [0.5, 1100], [1.2, 400]])
  env(g.gain, t, [[0, 0.0001], [0.35, 0.07], [1.25, 0.0001]])
  play(noise(1.3, () => Math.random() * 2 - 1), t, [bp, g])
}

export const paper = cue(paperNow)
export const lift = cue(liftNow)
export const clack = cue(clackNow)
export const rip = cue(ripNow)
export const bell = cue(bellNow)
export const whoosh = cue(whooshNow)
