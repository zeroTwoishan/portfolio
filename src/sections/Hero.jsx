import { useEffect, useRef, useState } from 'react'
import { contact, headlines } from '../data/projects.js'
import Header from '../components/Header.jsx'
import { whileVisible, reducedMotion, isCompact } from '../motion/scheduler.js'
import { introClock } from '../motion/intro-clock.js'
import { handoff, requestHold } from '../motion/handoff-instance.js'
import { measureFit, headlineSizes, pendulumParams } from '../motion/physics/geometry.js'
import { createPendulum, stepPendulum, angleDeg, angularVel, placeAt, startAngleFor } from '../motion/physics/pendulum.js'
import { clipPaths, createSwapper } from '../motion/physics/wipe.js'
import { createRope, stepRope, prewarm } from '../motion/physics/rope.js'
import { stepCritical, criticalK, settled } from '../motion/physics/spring.js'
import '../styles/hero.css'

const answer = headlines.answer[0]
const questions = headlines.questions
const RAD = Math.PI / 180
const out = (x) => 1 - (1 - Math.min(1, Math.max(0, x))) ** 3
const DROP_AT = 2450 // ms on the intro clock (MOTION.md §1)

const LABELS = {
  pause: ['❚❚', 'Pause swing'],
  play: ['▶', 'Play swing'],
  pauseTouch: ['❚❚', 'Pause'],
  playTouch: ['▶', 'Play'],
  swingit: ['↻', 'Swing it'],
}

// Phases: wait (for the intro's drop), swing and glide (to S.glideTo) run on the scheduler. held (the
// reduced-motion still, and the end of its one "Swing it"), paused (the visitor's Pause) and handoff (the §17.1
// hold) are at rest and unsubscribed. Phones swing continuously like desktop (Ishan, after PR #3): no auto-hold.
const running = (S) => S.phase === 'wait' || S.phase === 'swing' || S.phase === 'glide'
const resting = (S, ...phases) => phases.includes(S.phase) || (S.phase === 'glide' && phases.includes(S.glideTo))
const ctlFor = (S) => (S.phase === 'paused' ? (S.compact ? 'playTouch' : 'play') : S.compact ? 'pauseTouch' : 'pause')

// Hero (SPEC.md §5, MOTION.md §2). The server renders the static composition (also the reduced-motion and
// "nothing fits" hero). With motion, the measured union box decides the headline size; then the loader drop
// and the pendulum wipe run on the shared scheduler. Both visual layers are aria-hidden; the h1 is real text.
export default function Hero() {
  const root = useRef(null)
  const [mode, setMode] = useState('static') // static | swing
  const [qi, setQi] = useState(0)
  const [ctl, setCtl] = useState(null) // a LABELS key, or null for no control
  const sim = useRef(null)
  const kept = useRef(null) // the last simulation, kept through widths where nothing fits (the visitor's Pause survives)
  const wake = useRef(null)

  useEffect(() => {
    const el = root.current
    let reduce = reducedMotion()
    const intro = introClock()
    const introPlayed = !intro.released && intro.now() < DROP_AT
    let off = null
    let timer = 0

    const run = () => { if (!off) off = whileVisible(el, { step, frame }) }
    const stop = () => (off?.(), (off = null))
    wake.current = run

    // Measure the union of Layer A and every question at the current --hs, relative to the hero.
    const union = () => {
      const r0 = el.getBoundingClientRect()
      const boxes = [el.querySelector('[data-line-a]'), ...el.querySelectorAll('[data-q]')].map((n) => n.getBoundingClientRect())
      return {
        left: Math.min(...boxes.map((b) => b.left)) - r0.left,
        right: Math.max(...boxes.map((b) => b.right)) - r0.left,
        top: Math.min(...boxes.map((b) => b.top)) - r0.top,
        bottom: Math.max(...boxes.map((b) => b.bottom)) - r0.top,
      }
    }

    const fit = () => {
      const vw = el.clientWidth, H = el.clientHeight, compact = isCompact()
      // Measure the settled layout: Layer A may still be lowered behind its mask, waiting for the catch, and the
      // hero may still be scaled by the intro hand-off.
      const rise = el.style.getPropertyValue('--rise'), heroT = el.style.getPropertyValue('--hero-t')
      el.style.setProperty('--rise', '0%')
      el.style.setProperty('--hero-t', 'none')
      try {
        for (const size of headlineSizes(vw, compact)) {
          el.style.setProperty('--hs', `${size}px`)
          const g = measureFit({ vw, H, union: union(), compact })
          if (g.ok) return { size, g, vw, H, compact, tag: compact ? 56 : 88 }
        }
        return null
      } finally {
        el.style.setProperty('--rise', rise)
        el.style.setProperty('--hero-t', heroT)
      }
    }

    // A fresh rope from the pivot to the tag where it is now (the board pre-warms 90 steps of 1/60 s).
    const hang = (S) => {
      const { p } = S, ring = ringOf(S), pivot = { x: p.px, y: p.py }
      S.rope = createRope(24, pivot, ring)
      prewarm(S.rope, pivot, ring, ropeOpts(S), 1.5)
    }

    const setup = () => {
      const prev = sim.current ?? kept.current
      const f = fit()
      if (!f) {
        // Static composition: no swing, no swaps, no button. Keep the state for a width where it fits again.
        stop()
        if (sim.current) kept.current = sim.current
        sim.current = null
        setMode('static'), setCtl(null)
        el.style.setProperty('--nav-o', 1)
        return
      }
      const { g, vw, H, compact, tag } = f
      const p = pendulumParams({ vw, H, pivotY: g.pivotY, L: g.L })
      const s = createPendulum({ ...p, startDeg: startAngleFor(g.A, p) })
      // Under reduced motion the hero is still: the static composition, with "Swing it" where a swing fits.
      let phase = reduce ? 'held' : !prev ? 'wait' : prev.phase === 'glide' ? prev.glideTo : prev.phase
      // 'held' is only reduced motion's still: when full motion returns mid-visit, the visitor's own choice decides
      // (their Pause is kept apart from the preference's hold), and a swing resumes with Ask Ishan shown.
      const userPaused = prev?.userPaused ?? false
      const fromHeld = !reduce && phase === 'held'
      if (fromHeld) phase = userPaused ? 'paused' : 'swing'
      const S = {
        f, p, s, compact, phase, userPaused,
        swapper: createSwapper(g.swapDeg),
        glideTo: null, glideT: 0, onGlide: null,
        t: 0, catchT: fromHeld ? -10 : prev?.catchT ?? null, peaks: prev?.peaks ?? 0, prevW: 0, holdAt: Infinity,
        rope: null, ang: { x: 0, v: 0 },
      }
      // A re-layout after the drop resumes from the right extreme; a pause or hold stays put.
      if (S.phase !== 'wait') placeAt(s, g.A, p)
      hang(S)
      sim.current = S
      kept.current = null
      setMode(reduce ? 'static' : 'swing')
      setCtl(reduce ? 'swingit' : S.catchT != null ? ctlFor(S) : null)
      stop(), run()
      frame() // paints, and unsubscribes again at once when at rest
    }

    const step = (h) => {
      const S = sim.current
      if (!S) return
      const { s, p, f } = S
      if (S.phase === 'wait') {
        if (!(intro.released || intro.now() >= DROP_AT)) return
        S.phase = 'swing'
      }
      if (!running(S)) return
      S.t += h
      if (S.phase === 'glide') {
        // Pause and the hand-off hold: a critically damped spring on the angle glides the tag to the right extreme
        // (Layer A fully shown) in ~0.6 s.
        stepCritical(S.ang, f.g.A, criticalK(0.6), h)
        placeAt(s, S.ang.x, p)
        S.glideT += h
        // The hand-off's glide reports done by 0.55 s (within ~1% of the extreme), inside the helper's 0.6 s deadline.
        if (settled(S.ang, f.g.A) || (S.glideTo === 'handoff' && S.glideT >= 0.55)) {
          S.phase = S.glideTo
          placeAt(s, f.g.A, p)
          const done = S.onGlide
          S.onGlide = null
          if (done) queueMicrotask(done) // after this frame, so About's drop starts outside the loop
        }
      } else {
        const wasCaught = s.caught
        stepPendulum(s, h, p)
        if (!wasCaught && s.caught && S.catchT == null) {
          S.catchT = S.t
          setCtl(S.compact ? 'pauseTouch' : 'pause')
        }
        // Right extremes: angular velocity crosses from + to −. Only "Swing it" (reduced motion) sets a hold.
        const w = angularVel(s, p)
        if (s.caught && S.prevW > 0 && w <= 0 && ++S.peaks >= S.holdAt) {
          placeAt(s, angleDeg(s, p), p)
          S.phase = 'held'
          setCtl('swingit')
          setMode('static') // "Swing it" played its one swing: back to the still composition
        }
        S.prevW = w
      }
      if (S.swapper.update(angleDeg(s, p), { paused: S.phase !== 'swing' }) && s.caught) setQi((q) => (q + 1) % questions.length)
      stepRope(S.rope, h, { x: p.px, y: p.py }, ringOf(S), ropeOpts(S))
    }

    const frame = () => {
      const S = sim.current
      if (!S) return
      const { s, p, f } = S
      const deg = angleDeg(s, p)
      const { a, b } = clipPaths({ deg, pivotDepth: -p.py, H: f.H, cx: p.px })
      el.style.setProperty('--clip-a', a)
      el.style.setProperty('--clip-b', b)
      // Tag at the rope's end, rotated to the last segment.
      const R = S.rope, ring = ringOf(S), last = R[R.length - 2]
      const rot = Math.atan2(ring.x - last.x, ring.y - last.y) / RAD
      el.style.setProperty('--tag', `translate(${ring.x - f.tag / 2}px, ${ring.y}px) rotate(${-rot}deg)`)
      let d = `M${R[0].x.toFixed(1)} ${R[0].y.toFixed(1)}`
      for (let i = 1; i < R.length - 1; i++) d += ` Q${R[i].x.toFixed(1)} ${R[i].y.toFixed(1)} ${((R[i].x + R[i + 1].x) / 2).toFixed(1)} ${((R[i].y + R[i + 1].y) / 2).toFixed(1)}`
      el.querySelector('[data-rope]').setAttribute('d', `${d} L${ring.x.toFixed(1)} ${ring.y.toFixed(1)}`)
      // At the catch: Layer A rises, nav and foot fade in, the hero takes a small jolt.
      const live = running(S)
      const since = S.catchT == null ? -1 : S.t - S.catchT
      const shown = reduce || !live ? 1 : since < 0 ? 0 : out(since / 0.5)
      el.style.setProperty('--rise', `${(1 - shown) * 110}%`)
      el.style.setProperty('--nav-o', reduce || !introPlayed || !live ? 1 : since < 0 ? 0 : out((since - 0.15) / 0.5))
      const jolt = !reduce && since >= 0 && since < 0.45 ? 3.5 * Math.exp(-since / 0.1) * Math.sin((2 * Math.PI * since) / 0.09) : 0
      // Hand-off from the intro: the hero settles from 1.09 to 1 between 2400 and 3050 ms on the intro clock.
      const q = introPlayed && !reduce ? out((intro.now() - 2400) / 650) : 1
      el.style.setProperty('--hero-t', `translateY(${jolt.toFixed(2)}px) scale(${1 + 0.09 * (1 - q)})`)
      if (!live && q >= 1) stop() // at rest: nothing runs until a control, the hand-off, a resize or a return wakes it
    }

    // §17.1, the hero's side of the hand-off. settle() is the hold: the swaps stop and the tag glides to Layer A
    // like Pause, without touching the Pause button.
    const settle = (done) => {
      const S = sim.current
      if (S.phase === 'wait') {
        // Scrolled away before the intro's drop: hang at Layer A at once.
        placeAt(S.s, S.f.g.A, S.p)
        Object.assign(S, { phase: 'handoff', catchT: S.t - 10 })
        done() // release first: the rope's pre-warm below takes a few tens of ms
        hang(S), frame()
        return
      }
      Object.assign(S, { ang: { x: angleDeg(S.s, S.p), v: angularVel(S.s, S.p) }, phase: 'glide', glideTo: 'handoff', glideT: 0, onGlide: done })
      run()
    }
    const unregister = handoff.register({
      visible: () => { const r = el.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight },
      get static() { return !sim.current },
      get paused() { return !!sim.current && resting(sim.current, 'paused') },
      get holding() { return !!sim.current && resting(sim.current, 'held', 'handoff') },
      get reduced() { return reduce },
      settle,
    })
    // The deadline came first (the glide lost its frames, or the tab was hidden): commit the hold.
    const offRelease = handoff.onRelease(() => {
      const S = sim.current
      if (!S || S.phase !== 'glide' || S.glideTo !== 'handoff') return
      placeAt(S.s, S.f.g.A, S.p) // the glide was already close: the rope follows on the next frames
      Object.assign(S, { phase: 'handoff', onGlide: null })
      frame()
    })
    // Scrolled back up: resume from Layer A, only if the hold interrupted a swing.
    const resume = () => {
      const S = sim.current
      if (!S || S.phase !== 'handoff' || !handoff.released) return
      placeAt(S.s, S.f.g.A, S.p)
      Object.assign(S, { phase: 'swing', prevW: 0 })
      setCtl(ctlFor(S))
      run()
    }
    // Real viewport visibility (no margin), as a share of the height the hero can show: under 40% requests the
    // hold; back over 90% counts as scrolled back up.
    const io = new IntersectionObserver(([e]) => {
      const seen = e.intersectionRect.height / Math.max(1, Math.min(e.boundingClientRect.height, e.rootBounds?.height ?? innerHeight))
      if (seen < 0.4) requestHold('hero-40')
      else if (seen >= 0.9) resume()
    }, { threshold: Array.from({ length: 21 }, (_, i) => i / 20) })
    io.observe(el)

    const start = () => {
      try {
        setup()
      } catch (err) {
        console.error('Hero motion failed; showing the static hero.', err)
        stop()
        setMode('static')
      }
    }
    const onResize = () => (clearTimeout(timer), (timer = setTimeout(start, 200)))
    const mq = matchMedia('(prefers-reduced-motion: reduce)')
    const onReduce = () => ((reduce = mq.matches), start())
    // Measure with Archivo, never the fallback face (SPEC.md §3); again if the face loads late.
    document.fonts.ready.then(start)
    document.fonts.addEventListener?.('loadingdone', onResize)
    mq.addEventListener('change', onReduce)
    const ro = new ResizeObserver(onResize)
    ro.observe(el)
    return () => {
      stop()
      io.disconnect()
      unregister()
      offRelease()
      ro.disconnect()
      clearTimeout(timer)
      mq.removeEventListener('change', onReduce)
      document.fonts.removeEventListener?.('loadingdone', onResize)
    }
  }, [])

  const control = () => {
    const S = sim.current
    if (!S) return
    const { s, p, f } = S
    if (ctl === 'swingit') {
      // Reduced motion: exactly one swing on request, from the right extreme, then back to the still composition.
      setMode('swing')
      placeAt(s, f.g.A, p)
      Object.assign(S, { phase: 'swing', holdAt: S.peaks + 1, prevW: 0, catchT: S.catchT ?? -10 })
    } else if (ctl === 'pause' || ctl === 'pauseTouch') {
      // Also from the hand-off hold, which still shows Pause: the visitor's Pause then takes over.
      Object.assign(S, { ang: { x: angleDeg(s, p), v: angularVel(s, p) }, phase: 'glide', glideTo: 'paused', glideT: 0, userPaused: true })
      setCtl(S.compact ? 'playTouch' : 'play')
    } else if (ctl === 'play' || ctl === 'playTouch') {
      // Released from the extreme at rest, so the natural swing resumes, until the visitor pauses again.
      placeAt(s, f.g.A, p)
      Object.assign(S, { phase: 'swing', prevW: 0, holdAt: Infinity, userPaused: false })
      setCtl(S.compact ? 'pauseTouch' : 'pause')
    }
    wake.current?.()
  }


  const [icon, label] = ctl ? LABELS[ctl] : []
  return (
    <section
      id="top"
      ref={root}
      data-mode={mode}
      aria-labelledby="hero-h"
      className="hero relative h-[100svh] min-h-[640px] overflow-hidden bg-orange text-ink"
    >
      {/* The header stays out of the hand-off scale, so a control focused during the intro is fully on screen. */}
      <Header />
      <div className="hero-inner absolute inset-0">
        <h1 id="hero-h" className="sr-only">Ishan Keshari, full-stack developer</h1>
        <p className="sr-only">{questions.map((q) => q.join(' ')).join(' ')} {answer}</p>

        {/* Static composition: whole headline white, first question as an ink kicker, cord hanging at 86%. */}
        <div aria-hidden="true" className="hero-static absolute inset-0 flex flex-col items-center justify-center gap-4 px-6 lg:gap-[18px]">
          <p className="text-center text-[12px] font-extrabold tracking-[0.12em] uppercase lg:text-[14px]">{questions[0].join(' ')}</p>
          <p className="disp text-[clamp(28px,9vw,96px)] whitespace-nowrap text-white">{answer}</p>
        </div>
        <div aria-hidden="true" className="hero-static pointer-events-none absolute top-0 left-[86%] flex h-[68%] flex-col items-center">
          <span className="w-[1.5px] flex-1 bg-ink" />
          <Tag className="hero-tag-static" />
        </div>

        {/* Swing layers: A (white answer) left of the cord, B (the current question) right of it. */}
        <div aria-hidden="true" className="hero-layer hero-a absolute inset-0 flex items-center justify-center">
          <span className="block overflow-hidden pt-1 pr-1.5 pb-0.5">
            <span data-line-a className="disp hero-line block whitespace-nowrap text-white">{answer}</span>
          </span>
        </div>
        <div aria-hidden="true" className="hero-layer hero-b absolute inset-0 grid place-items-center">
          {questions.map((q, i) => (
            <p key={i} data-q className="disp hero-line col-start-1 row-start-1 text-center" style={{ visibility: i === qi ? 'visible' : 'hidden' }}>
              {q.map((line, j) => (
                <span key={j} className="block whitespace-nowrap">{line}</span>
              ))}
            </p>
          ))}
        </div>
        <svg aria-hidden="true" className="hero-layer pointer-events-none absolute inset-0 z-10 size-full overflow-visible">
          <path data-rope fill="none" stroke="#1F1612" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <div aria-hidden="true" className="hero-layer hero-tag absolute top-0 left-0 z-10">
          <Tag />
        </div>

        <div className="site-nav absolute inset-x-6 bottom-7 z-20 flex items-end justify-between gap-3 lg:inset-x-12 lg:bottom-10 lg:justify-center">
          <div className="lg:text-center">
            <p className="lab leading-[1.6]">Full-stack developer<span className="max-lg:hidden"> · </span><br className="lg:hidden" />Learning ML</p>
            <p className="mt-2 text-[13px] max-lg:hidden"><a href={`mailto:${contact.email}`}>{contact.email}</a></p>
          </div>
          {ctl && (
            <button
              type="button"
              onClick={control}
              aria-pressed={ctl === 'swingit' ? undefined : ctl === 'play' || ctl === 'playTouch'}
              className="flex h-11 shrink-0 items-center gap-2 rounded-full border-[1.5px] border-ink bg-orange px-3.5 text-[12px] font-extrabold lg:absolute lg:right-0 lg:bottom-0 lg:px-[18px]"
            >
              <span aria-hidden="true">{icon}</span> {label}
            </button>
          )}
        </div>
      </div>
    </section>
  )
}

const Tag = ({ className = '' }) => (
  <span className={`flex flex-col items-center ${className}`}>
    <span className="-mb-[3px] size-3 rounded-full border-[2.5px] border-ink" />
    <span className="hero-tag-face grid place-items-center bg-ink font-black text-orange [font-stretch:112%]">IK</span>
  </span>
)

// The rope ends at the ring on top of the tag: tag/2 above its centre, along the cord.
function ringOf(S) {
  const { s, p, f } = S
  const dx = s.x - p.px, dy = s.y - p.py, d = Math.hypot(dx, dy) || 1
  return { x: s.x - (dx / d) * (f.tag / 2), y: s.y - (dy / d) * (f.tag / 2) }
}
const ropeOpts = (S) => ({ length: S.p.L - S.f.tag / 2, g: S.p.g, damping: 0.985, iterations: 24 })
