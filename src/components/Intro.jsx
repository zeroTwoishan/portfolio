import { Component, useEffect, useRef, useState } from 'react'
import { introClock } from '../motion/intro-clock.js'
import { subscribe } from '../motion/scheduler.js'
import { stepSpring } from '../motion/physics/spring.js'
import { mulberry32 } from '../motion/physics/rng.js'

// Intro C (MOTION.md §1). Reference frame 640 × 400, scaled to cover. Times are ms on the intro clock, which
// the head script started at first paint. The stage is aria-hidden, never takes focus or pointer input, and
// never touches the scroll position. Keyboard focus shows through a hard-edged hole (the focus window).
const cl = (x) => Math.max(0, Math.min(1, x))
const out = (x) => 1 - (1 - cl(x)) ** 3
const ZOOM_AT = 1700
const END = 2500
const NAME = 'Ishan Keshari'
const hw = (y) => 0.1 * (y + 700) // the near-parallel beam's half-width

function zoomAt(t) {
  const q = cl((t - ZOOM_AT) / 700)
  return 60 ** (q ** 2.2)
}

export default function Intro() {
  const [done, setDone] = useState(false)
  if (done) return null
  return (
    <Guard onError={() => (introClock().release(), setDone(true))}>
      <Stage onDone={() => setDone(true)} />
    </Guard>
  )
}

// Any error in the intro releases the stage at once.
class Guard extends Component {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  componentDidCatch(err) {
    console.error('Intro failed; releasing the stage.', err)
    this.props.onError()
  }
  render() { return this.state.failed ? null : this.props.children }
}

function Stage({ onDone }) {
  const root = useRef(null)

  useEffect(() => {
    const clock = introClock()
    if (clock.released) return onDone()
    // JS arrived after the zoom began: skip straight to the hand-off.
    if (clock.now() >= ZOOM_AT) return clock.release(), onDone()
    const el = root.current
    let off = null
    try {
      off = run(el, clock, () => {
        off?.()
        clock.release()
        onDone()
      })
    } catch (err) {
      console.error('Intro failed; releasing the stage.', err)
      clock.release()
      onDone()
    }
    return () => off?.()
  }, [])

  return (
    <div ref={root} id="intro-stage" aria-hidden="true" className="pointer-events-none fixed inset-0 z-[60] overflow-hidden bg-ink">
      <div data-frame className="absolute top-1/2 left-1/2 h-[400px] w-[640px] origin-center opacity-0">
        <div data-wall className="absolute inset-0 origin-[320px_172px] will-change-transform">
          <p className="intro-wall disp absolute -inset-x-[200px] top-[50px] text-center text-[150px] !leading-[0.86] text-[#2A201B]">Ishan<br />Keshari</p>
          {/* The beam keeps one shape and only slides; the lit wall inside slides back, so both stay composited
              transforms and nothing repaints per frame (MOTION.md §1 paint fallbacks 1 and 3). */}
          <div data-beam className="intro-beam absolute inset-0 will-change-transform">
            <div data-beam-in className="absolute inset-0 will-change-transform">
              <div className="absolute inset-0 bg-[rgb(243_240_234/0.06)]" />
              <p data-cast className="disp absolute -inset-x-[200px] top-[50px] text-center text-[150px] !leading-[0.86] text-[rgb(0_0_0/0.42)] will-change-transform">Ishan<br />Keshari</p>
              <p data-lit className="disp absolute -inset-x-[200px] top-[50px] text-center text-[150px] !leading-[0.86] text-[#5E4E44]">Ishan<br />Keshari</p>
              <span data-shrope className="absolute top-0 left-0 w-0.5 origin-top bg-[rgb(19_13_10/0.7)] will-change-transform" />
              <span data-shtag className="absolute top-0 left-0 size-[74px] origin-[37px_-46px] rounded-[21px] bg-[rgb(19_13_10/0.78)] will-change-transform" />
            </div>
          </div>
        </div>
        <svg data-dust viewBox="0 0 640 400" className="absolute inset-0 size-full overflow-visible" />
        <div data-tags className="absolute inset-0 origin-[320px_172px] will-change-transform">
          <span data-rope className="absolute left-[319px] top-0 w-[1.5px] bg-muted-ink" />
          <div data-tag className="absolute left-[288px] top-0 size-16 origin-[32px_-40px]">
            <span className="absolute left-7 -top-1.5 size-2 rounded-full border-[1.5px] border-muted-ink" />
            <span className="absolute inset-0 grid place-items-center rounded-[18px] bg-orange text-[30px] font-black tracking-[-0.04em] text-ink [font-stretch:112%]">IK</span>
          </div>
        </div>
        <div data-name className="absolute inset-x-0 top-[203px] flex origin-[320px_-31px] justify-center will-change-transform">
          {[...NAME].map((c, i) => (
            <span key={i} className="inline-block h-[26px] overflow-hidden pt-[3px]">
              <span data-letter className={`block text-[22px] leading-5 whitespace-pre text-paper ${i < 5 ? 'font-extrabold' : 'font-normal'}`}>{c}</span>
            </span>
          ))}
        </div>
        <p data-label className="lab absolute inset-x-0 top-[248px] text-center !text-[10px] text-muted-ink opacity-0">Full-stack developer · learning ML</p>
      </div>
    </div>
  )
}

function run(el, clock, finish) {
  const q = (s) => el.querySelector(s)
  const frame = q('[data-frame]'), wall = q('[data-wall]'), beam = q('[data-beam]'), lit = q('[data-lit]')
  const beamIn = q('[data-beam-in]'), cast = q('[data-cast]')
  const shRope = q('[data-shrope]'), shTag = q('[data-shtag]'), dustSvg = q('[data-dust]'), tags = q('[data-tags]')
  const rope = q('[data-rope]'), tag = q('[data-tag]'), name = q('[data-name]'), label = q('[data-label]')
  const letters = [...el.querySelectorAll('[data-letter]')]

  // Cover the viewport with the 640 × 400 frame.
  let s = 1
  const fit = () => {
    s = Math.max(innerWidth / 640, innerHeight / 400)
    frame.style.transform = `translate(-50%, -50%) scale(${s})`
  }
  fit()
  frame.style.opacity = 1
  addEventListener('resize', fit)

  // Dust: 64 specks, seeded so every load looks the same.
  const rnd = mulberry32(7)
  const NS = 'http://www.w3.org/2000/svg'
  const dust = Array.from({ length: 64 }, () => {
    const a = rnd() * Math.PI * 2
    const d = { ux: Math.cos(a), uy: Math.sin(a), r: 24 + rnd() ** 0.8 * 370, d: 0.7 + rnd() * 0.9, ph: rnd() * 6.28, sp: 0.25 + rnd() * 0.5, delay: rnd() * 500 }
    d.el = document.createElementNS(NS, 'line')
    d.el.setAttribute('stroke', '#F3F0EA')
    d.el.setAttribute('stroke-linecap', 'round')
    d.el.setAttribute('stroke-width', (0.7 + 0.9 * d.d).toFixed(2))
    dustSvg.appendChild(d.el)
    return d
  })

  // Lit extrusion, painted once: ~1 screen px per layer at full scale, so it has no banding.
  const layers = Math.round(14 * Math.max(1, s))
  lit.style.textShadow = Array.from({ length: layers }, (_, i) => {
    const d = ((i + 1) * 14) / layers
    return `${(0.45 * d).toFixed(2)}px ${d.toFixed(2)}px 0 #2B211C`
  }).join(',')
  const tagS = { x: -150, v: 0 }
  let lastT = clock.now()

  // Focus window: a hard-edged hole 8 px around whatever has visible keyboard focus.
  let hole = null
  const cut = () => {
    if (!hole || !document.activeElement?.matches?.(':focus-visible')) return (el.style.clipPath = '')
    const r = hole.getBoundingClientRect(), rad = parseFloat(getComputedStyle(hole).borderTopLeftRadius) || 0
    const x = r.left - 8, y = r.top - 8, w = r.width + 16, h = r.height + 16, k = Math.min(rad + 8, w / 2, h / 2)
    const W = innerWidth, H = innerHeight
    el.style.clipPath = `path(evenodd, "M0 0H${W}V${H}H0Z M${x + k} ${y}H${x + w - k}A${k} ${k} 0 0 1 ${x + w} ${y + k}V${y + h - k}A${k} ${k} 0 0 1 ${x + w - k} ${y + h}H${x + k}A${k} ${k} 0 0 1 ${x} ${y + h - k}V${y + k}A${k} ${k} 0 0 1 ${x + k} ${y}Z")`
  }
  const onFocus = (e) => ((hole = e.target), cut())
  const onBlur = (e) => !e.relatedTarget && ((hole = null), cut())
  addEventListener('focusin', onFocus)
  addEventListener('focusout', onBlur)
  addEventListener('scroll', cut, { passive: true })
  if (document.activeElement && document.activeElement !== document.body) onFocus({ target: document.activeElement })

  const off = subscribe({
    frame() {
      const t = clock.now()
      if (t >= END || clock.released) return finish()
      // Tag: lowers on a spring from −150 to 118, with a wind-up to 108 (k 230, ζ 0.5).
      for (let tt = Math.max(lastT, 850); tt < t; tt += 1000 / 240) {
        stepSpring(tagS, tt > 1520 && tt < 1720 ? 108 : 118, 230, 0.5, 1 / 240)
      }
      lastT = Math.max(lastT, t)
      const tagY = t < 850 ? -150 : tagS.x
      const tau = Math.max(0, t - 1100) / 1000
      const sway = t > 1100 ? 5 * Math.exp(-tau / 0.7) * Math.sin((2 * Math.PI * tau) / 1.3) : 0

      // Follow-spot: snaps on, then pans from x = −70 to 320, slow and with no bounce.
      const p = cl((t - 250) / 1250)
      const bx = -70 + 390 * (0.5 - 0.5 * Math.cos(Math.PI * p ** 0.85))
      const zq = cl((t - ZOOM_AT) / 700), zoom = zoomAt(t), zPrev = zoomAt(t - 45)
      const beamOn = cl((t - 150) / 90) * (1 - 0.6 * cl((zq - 0.6) / 0.4))
      beam.style.transform = `translateX(${bx}px)`
      beamIn.style.transform = `translateX(${-bx}px)`
      beam.style.opacity = beamOn

      // The cast shadows move with the light (the letters' and the tag's).
      cast.style.transform = `translate(${6 - (bx - 320) * 0.09}px, 34px)`
      shTag.style.transform = `translate(${283 - (bx - 320) * 0.12}px, ${tagY + 34}px) rotate(${sway}deg)`
      shRope.style.transform = `translateX(${319 - (bx - 320) * 0.12}px) scaleY(${Math.max(0, tagY + 28)})`

      // Camera: zoom into the tag's bottom band with a slight roll; layers zoom at different rates for depth.
      const roll = -3.5 * zq * zq
      wall.style.transform = `scale(${zoom ** 0.45}) rotate(${roll}deg)`
      tags.style.transform = `scale(${zoom}) rotate(${roll}deg)`
      name.style.transform = `scale(${zoom ** 1.35})`
      rope.style.height = `${Math.max(0, tagY - 6)}px`
      tag.style.transform = `translateY(${tagY}px) rotate(${sway}deg)`

      // Name rolls up letter by letter, then fades during the zoom; the label fades in and out.
      letters.forEach((l, i) => (l.style.transform = `translateY(${(1 - out((t - 950 - i * 35) / 420)) * 110}%)`))
      name.style.opacity = 1 - cl((t - 1900) / 250)
      label.style.opacity = cl((t - 1300) / 300) * (1 - cl((t - 1680) / 120))

      // Dust drifts, and stretches into streaks during the zoom.
      const ts = t / 1000, streakO = 1 - cl((zq - 0.85) / 0.15)
      for (const d of dust) {
        const bxd = d.ux * d.r + 7 * Math.sin(ts * d.sp + d.ph)
        const byd = d.uy * d.r + 6 * Math.cos(ts * d.sp * 0.8 + d.ph) - 6 * d.d * ts
        const k1 = zPrev ** (0.6 * d.d), k2 = zoom ** (0.6 * d.d)
        const inBeam = Math.abs(320 + bxd - bx) < hw(172 + byd) ? 1 : 0
        const fade = cl((t - 250 - d.delay) / 500)
        const o = fade * (0.05 + inBeam * beamOn * (0.4 + 0.3 * (d.d - 0.7))) * (zq > 0 ? streakO : 1)
        d.el.setAttribute('x1', (320 + bxd * k1).toFixed(1))
        d.el.setAttribute('y1', (172 + byd * k1).toFixed(1))
        d.el.setAttribute('x2', (320 + bxd * k2).toFixed(1))
        d.el.setAttribute('y2', (172 + byd * k2).toFixed(1))
        d.el.setAttribute('opacity', o.toFixed(3))
      }

      // The stage fades out over the orange; the hero underneath matches it.
      el.style.opacity = 1 - cl((t - 2380) / 100)
    },
  })

  return () => {
    off()
    removeEventListener('resize', fit)
    removeEventListener('focusin', onFocus)
    removeEventListener('focusout', onBlur)
    removeEventListener('scroll', cut)
  }
}
