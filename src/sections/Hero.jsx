import { useEffect, useRef, useState } from 'react'
import { contact, headlines } from '../data/projects.js'
import Header from '../components/Header.jsx'
import { whileVisible, reducedMotion, isCompact } from '../motion/scheduler.js'
import { introClock } from '../motion/intro-clock.js'
import { measureFit, headlineSizes, pendulumParams } from '../motion/physics/geometry.js'
import { createPendulum, stepPendulum, angleDeg, angularVel, placeAt, startAngleFor } from '../motion/physics/pendulum.js'
import { clipPaths, createSwapper } from '../motion/physics/wipe.js'
import { createRope, stepRope, prewarm } from '../motion/physics/rope.js'
import { stepCritical, criticalK, settled } from '../motion/physics/spring.js'

const answer = headlines.answer[0]
const questions = headlines.questions
const RAD = Math.PI / 180
const out = (x) => 1 - (1 - Math.min(1, Math.max(0, x))) ** 3
const DROP_AT = 2450 // ms on the intro clock (MOTION.md §1)

const LABELS = {
  pause: ['❚❚', 'Pause swing'],
  play: ['▶', 'Play swing'],
  pauseTouch: ['❚❚', 'Pause'],
  again: ['↻', 'Swing again'],
  swingit: ['↻', 'Swing it'],
}

// Hero (SPEC.md §5, MOTION.md §2). The server renders the static composition (also the reduced-motion and
// "nothing fits" hero). With motion, the measured union box decides the headline size; then the loader drop
// and the pendulum wipe run on the shared scheduler. Both visual layers are aria-hidden; the h1 is real text.
export default function Hero() {
  const root = useRef(null)
  const [mode, setMode] = useState('static') // static | swing
  const [qi, setQi] = useState(0)
  const [ctl, setCtl] = useState(null) // a LABELS key, or null for no control
  const sim = useRef(null)

  useEffect(() => {
    const el = root.current
    const reduce = reducedMotion()
    const intro = introClock()
    const introPlayed = !intro.released && intro.now() < DROP_AT
    let off = null
    let timer = 0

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

    const setup = () => {
      const prev = sim.current
      const f = fit()
      if (!f) {
        // Static composition: no swing, no swaps, no button.
        off?.(), (off = null), (sim.current = null)
        setMode('static'), setCtl(null)
        el.style.setProperty('--nav-o', 1)
        return
      }
      const { g, vw, H, compact, tag } = f
      const p = pendulumParams({ vw, H, pivotY: g.pivotY, L: g.L })
      const s = createPendulum({ ...p, startDeg: startAngleFor(g.A, p) })
      const S = {
        f, p, s, compact,
        swapper: createSwapper(g.swapDeg),
        phase: prev ? prev.phase : reduce ? 'held' : 'wait',
        t: 0, catchT: prev?.catchT ?? null, peaks: 0, prevW: 0, holdAt: compact ? 2 : Infinity,
        rope: null, ang: { x: 0, v: 0 },
      }
      // A re-layout after the drop resumes from the right extreme; a pause or hold stays paused.
      if (S.phase !== 'wait') placeAt(s, g.A, p)
      if (S.phase === 'glide') S.phase = 'paused'
      const ring = ringOf(S)
      S.rope = createRope(24, { x: p.px, y: p.py }, ring)
      prewarm(S.rope, { x: p.px, y: p.py }, ring, ropeOpts(S), 1.5) // the board pre-warms 90 steps of 1/60 s
      sim.current = S
      setMode(reduce ? 'static' : 'swing')
      if (reduce) setCtl('swingit')
      else if (S.catchT != null) setCtl(S.phase === 'paused' ? 'play' : S.phase === 'held' ? 'again' : compact ? 'pauseTouch' : 'pause')
      off?.()
      off = whileVisible(el, { step, frame })
      frame()
    }

    const step = (h) => {
      const S = sim.current
      if (!S) return
      const { s, p, f } = S
      if (S.phase === 'wait') {
        if (!(intro.released || intro.now() >= DROP_AT)) return
        S.phase = 'swing'
      }
      if (S.phase === 'held' || S.phase === 'paused') return
      S.t += h
      if (S.phase === 'glide') {
        // Pause: a critically damped spring on the angle glides the tag to the right extreme in ~0.6 s.
        stepCritical(S.ang, f.g.A, criticalK(0.6), h)
        placeAt(s, S.ang.x, p)
        if (settled(S.ang, f.g.A)) (S.phase = S.compact ? 'held' : 'paused'), placeAt(s, f.g.A, p)
      } else {
        const wasCaught = s.caught
        stepPendulum(s, h, p)
        if (!wasCaught && s.caught && S.catchT == null) {
          S.catchT = S.t
          setCtl(S.compact ? 'pauseTouch' : 'pause')
        }
        // Right extremes: angular velocity crosses from + to −. Touch holds after two swings.
        const w = angularVel(s, p)
        if (s.caught && S.prevW > 0 && w <= 0 && ++S.peaks >= S.holdAt) {
          placeAt(s, angleDeg(s, p), p)
          S.phase = 'held'
          setCtl(reduce ? 'swingit' : 'again')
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
      const since = S.catchT == null ? -1 : S.t - S.catchT
      const shown = reduce || S.phase === 'held' || S.phase === 'paused' ? 1 : since < 0 ? 0 : out(since / 0.5)
      el.style.setProperty('--rise', `${(1 - shown) * 110}%`)
      el.style.setProperty('--nav-o', reduce || !introPlayed ? 1 : since < 0 ? 0 : out((since - 0.15) / 0.5))
      const jolt = !reduce && since >= 0 && since < 0.45 ? 3.5 * Math.exp(-since / 0.1) * Math.sin((2 * Math.PI * since) / 0.09) : 0
      // Hand-off from the intro: the hero settles from 1.09 to 1 between 2400 and 3050 ms on the intro clock.
      const q = introPlayed ? out((intro.now() - 2400) / 650) : 1
      el.style.setProperty('--hero-t', `translateY(${jolt.toFixed(2)}px) scale(${1 + 0.09 * (1 - q)})`)
    }

    const start = () => {
      try {
        setup()
      } catch (err) {
        console.error('Hero motion failed; showing the static hero.', err)
        setMode('static')
      }
    }
    const onResize = () => (clearTimeout(timer), (timer = setTimeout(start, 200)))
    // Measure with Archivo, never the fallback face (SPEC.md §3); again if the face loads late.
    document.fonts.ready.then(start)
    document.fonts.addEventListener?.('loadingdone', onResize)
    const ro = new ResizeObserver(onResize)
    ro.observe(el)
    return () => {
      off?.()
      ro.disconnect()
      clearTimeout(timer)
      document.fonts.removeEventListener?.('loadingdone', onResize)
    }
  }, [])

  const control = () => {
    const S = sim.current
    if (!S) return
    const { s, p, f } = S
    if (ctl === 'swingit') {
      // Reduced motion: exactly one swing on request, from the right extreme, then hold there.
      setMode('swing')
      placeAt(s, f.g.A, p)
      Object.assign(S, { phase: 'swing', holdAt: S.peaks + 1, prevW: 0, catchT: S.catchT ?? -10 })
      setCtl('swingit')
    } else if (ctl === 'pause' || ctl === 'pauseTouch') {
      S.ang = { x: angleDeg(s, p), v: angularVel(s, p) }
      S.phase = 'glide'
      setCtl(S.compact ? 'again' : 'play')
    } else if (ctl === 'play' || ctl === 'again') {
      // Released from the extreme at rest, so the natural swing resumes. "Again" is one swing, then hold.
      placeAt(s, f.g.A, p)
      Object.assign(S, { phase: 'swing', prevW: 0, holdAt: S.compact ? S.peaks + 1 : Infinity })
      setCtl(S.compact ? 'pauseTouch' : 'pause')
    }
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
        <div aria-hidden="true" className="hero-layer hero-tag absolute top-0 left-0 z-10" onPointerUp={() => ctl === 'again' && control()}>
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
              aria-pressed={ctl === 'pause' || ctl === 'play' ? ctl === 'play' : undefined}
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
