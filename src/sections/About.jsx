import { useEffect, useRef } from 'react'
import { bio } from '../data/projects.js'
import { Title } from '../components/ui.jsx'
import { gsap, SplitText, MOTION } from '../motion/gsap.js'
import { whileVisible } from '../motion/scheduler.js'
import { handoff, requestHold } from '../motion/handoff-instance.js'
import { createPortrait, stepPortrait, scrollPortrait, hitPortrait, tapPortrait, ringPos, cardHit, CORD, ROPE } from '../motion/physics/portrait.js'
import { createTwist } from '../motion/physics/swing.js'
import { createRope, stepRope, prewarm } from '../motion/physics/rope.js'
import '../styles/about.css'

const RAD = Math.PI / 180
const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x))
const EDGES = [1, 2, 3, 4, 5, 6, 7, 8] // ink layers behind the frame at translateZ(−1 … −8 px) (MOTION.md §16.4)
const RADIUS = 'rounded-[36px] md:max-lg:rounded-[48px] lg:rounded-[64px]'

// Underlined phrases (MOTION.md §3): drawn at the catch + 600 / 780 ms.
const MARKS = ['NIT Jalandhar', 'full-stack web apps']
function marked(text) {
  const parts = text.split(new RegExp(`(${MARKS.join('|')})`))
  return parts.map((p, i) => {
    const k = MARKS.indexOf(p)
    return k < 0 ? p : <span key={i} className="about-mark" style={{ '--d': `${0.6 + 0.18 * k}s` }}>{p}</span>
  })
}

// About: the portrait hangs from the section's top edge on a cord (MOTION.md §3). The server renders it
// hanging straight with all text shown. With motion it drops when the hero → About hand-off releases it (§17.1),
// once per load; About being 30% in view is one of the two requests.
export default function About() {
  const root = useRef(null)

  useEffect(() => {
    if (!matchMedia(MOTION).matches || !document.documentElement.classList.contains('js')) return
    const el = root.current
    const hang = el.querySelector('[data-hang]'), card = el.querySelector('[data-card]'), path = el.querySelector('[data-cord]')
    const shadow = el.querySelector('[data-shadow]'), para = el.querySelector('[data-para]')
    let off = null, split = null, dropped = false, catchDone = false, quiet = 0, lastY = scrollY
    const ptr = { x: 0, y: 0, vx: 0, vy: 0, t: 0, inside: false }
    let w = card.offsetWidth
    const P = createPortrait({ s: w / 180 })
    const tw = createTwist()
    const ceiling = { x: 0, y: 0 }
    const ropeOpts = { length: CORD * P.s, g: ROPE.g * P.s, damping: ROPE.damping, iterations: ROPE.iterations }
    const rope = prewarm(createRope(ROPE.n, ceiling, ringPos(P)), ceiling, ringPos(P), ropeOpts, 0.5)

    const wake = () => {
      quiet = 0
      if (dropped && !off) off = whileVisible(el, sub, '0px')
    }
    const sleep = () => (off?.(), (off = null))

    const paint = () => {
      const r = ringPos(P), a = P.th + P.hg
      // The twist is drawn after the swing's rotate (§16.4). The card turns about its ring's centre (about.css), which
      // the translate puts at the cord's end r, so the two stay together at every angle.
      card.style.transform = `translate(${(r.x - w / 2).toFixed(2)}px, ${(r.y - 7).toFixed(2)}px) rotate(${a.toFixed(3)}deg) rotateY(${tw.theta.toFixed(4)}rad)`
      // §3 shadow: x = −1.4·angle, y = 26 + clamp(y, −40, 30)·0.25, alpha .25 while high (.55 otherwise).
      shadow.style.transform = `translate3d(${clamp(-a * 1.4, -30, 30).toFixed(1)}px, ${(clamp(P.y, -40, 30) * 0.25).toFixed(1)}px, -9px)`
      shadow.style.opacity = P.y < -120 * P.s ? 0.45 : 1
      let d = 'M0 0'
      for (let i = 1; i < rope.length - 1; i++) d += ` Q${rope[i].x.toFixed(1)} ${rope[i].y.toFixed(1)} ${((rope[i].x + rope[i + 1].x) / 2).toFixed(1)} ${((rope[i].y + rope[i + 1].y) / 2).toFixed(1)}`
      path.setAttribute('d', `${d} L${r.x.toFixed(1)} ${r.y.toFixed(1)}`)
      if (quiet > 0.5) sleep() // at rest: nothing runs until a scroll or a hit moves it
    }

    const sub = {
      step(h) {
        const wasTaut = P.taut, vth = P.vth
        stepPortrait(P, h)
        tw.step(h, ((P.vth - vth) / h) * RAD, false)
        stepRope(rope, h, ceiling, ringPos(P), ropeOpts)
        if (!wasTaut && P.taut && !catchDone) (catchDone = true), queueMicrotask(onCatch)
        const still = P.arm && P.taut && Math.abs(P.vy) < 2 * P.s && Math.abs(P.vth) < 0.5 && Math.abs(P.vhg) < 0.5 && Math.abs(tw.w) < 0.005
        quiet = still ? quiet + h : 0
      },
      frame: paint,
    }

    // Catch: the paragraph lines rise, then the underlines draw (CSS delays). Runs after the physics step.
    const onCatch = () => {
      el.classList.add('about-marked')
      if (split) gsap.to(split.lines, { y: 0, opacity: 1, duration: 0.5, ease: 'power3.out', delay: 0.05, stagger: 0.09, onComplete: () => (split?.revert(), (split = null)) })
    }

    // Released: split the paragraph into lines here (outside the loop), then drop.
    const drop = () => {
      if (dropped) return
      split = SplitText.create(para, { type: 'lines' })
      gsap.set(split.lines, { y: 14, opacity: 0 })
      el.classList.add('about-in')
      dropped = true
      wake()
    }

    // The card's size changes with the viewport (360 / 768 / 1024, a rotation, DevTools device mode): rescale the live
    // simulation so the cord keeps the card's own length and ends on its ring. Lengths and speeds scale with s;
    // angles don't. Measured here, never in the loop.
    const rescale = () => {
      const next = card.offsetWidth
      if (!next || next === w) return
      const k = next / w
      w = next
      Object.assign(P, { s: P.s * k, y: P.y * k, vy: P.vy * k })
      Object.assign(ropeOpts, { length: CORD * P.s, g: ROPE.g * P.s })
      rope.splice(0, rope.length, ...prewarm(createRope(ROPE.n, ceiling, ringPos(P)), ceiling, ringPos(P), ropeOpts, 0.5))
      paint()
    }
    const ro = new ResizeObserver(rescale)
    ro.observe(card)

    // Pre-drop: the card waits above the section top (clipped by the section), the title words below their masks.
    paint()
    el.classList.add('about-armed')
    const offRelease = handoff.onRelease(drop)
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return
      io.disconnect()
      requestHold('about-30')
    }, { threshold: 0.3 })
    io.observe(el)

    const onScroll = () => {
      const ds = scrollY - lastY
      lastY = scrollY
      if (!dropped || P.goal >= 1) return // once straightened, scrolling never moves it again
      scrollPortrait(P, ds)
      wake()
    }
    // Cursor hits: the pointer entering the card's rotated bounds, with smoothed velocity. Enter only.
    const onMove = (e) => {
      if (e.pointerType !== 'mouse' || !dropped) return
      const b = hang.getBoundingClientRect(), t = e.timeStamp, dt = Math.max(8, t - ptr.t) / 1000
      const x = e.clientX - b.left, y = e.clientY - b.top
      ptr.vx = 0.5 * ptr.vx + (0.5 * (x - ptr.x)) / dt
      ptr.vy = 0.5 * ptr.vy + (0.5 * (y - ptr.y)) / dt
      Object.assign(ptr, { x, y, t })
      const inside = cardHit(P, x, y)
      if (inside && !ptr.inside) hitPortrait(P, ptr.vx, ptr.vy), wake()
      ptr.inside = inside
    }
    const onTap = (e) => e.pointerType !== 'mouse' && dropped && (tapPortrait(P), wake())
    addEventListener('scroll', onScroll, { passive: true })
    el.addEventListener('pointermove', onMove)
    card.addEventListener('pointerup', onTap)
    return () => {
      io.disconnect()
      ro.disconnect()
      offRelease()
      sleep()
      split?.revert()
      removeEventListener('scroll', onScroll)
      el.removeEventListener('pointermove', onMove)
      card.removeEventListener('pointerup', onTap)
    }
  }, [])

  return (
    <section id="about" ref={root} aria-labelledby="about-h" className="sec relative overflow-hidden bg-paper">
      <div className="wrap flex flex-wrap items-start justify-between gap-x-4 gap-y-8 max-[360px]:gap-x-3 lg:gap-x-16">
        <div className="max-lg:contents lg:max-w-[640px] lg:flex-[1_1_560px]">
          <Title id="about-h" lines={['Meet', 'Ishan.']} className="!mb-0 pt-2 lg:pt-0" auto={false} />
          <p data-para className="order-last w-full text-[17px] leading-[1.6] lg:mt-10 lg:text-[19px]">{marked(bio.about)}</p>
        </div>
        {/* The cord hangs from the section's top edge: the column starts above the padding. */}
        <div className="relative -mt-[88px] flex w-[148px] justify-center max-[360px]:w-[128px] md:max-lg:w-[220px] lg:-mt-[144px] lg:w-[300px]">
          <div data-hang className="about-hang relative h-[272px] w-0 max-[360px]:h-[238px] md:max-lg:h-[400px] lg:h-[504px]">
            <span aria-hidden="true" className="about-cord-static absolute left-[-0.75px] top-0 h-[var(--cord)] w-[1.5px] bg-ink" />
            <svg aria-hidden="true" className="about-cord pointer-events-none absolute left-0 top-0 overflow-visible">
              <path data-cord fill="none" stroke="#1F1612" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
            <figure data-card className="about-card absolute left-0 top-0 m-0 origin-top">
              <span aria-hidden="true" className="about-ring relative z-10 mx-auto -mb-1 block size-3.5 rounded-full border-[2.5px] border-ink bg-paper" />
              <span className="about-body relative block">
                {/* The swinging shadow and the ink edge: behind the frame, with its radius. */}
                <span aria-hidden="true" data-shadow className="about-shadow pointer-events-none absolute inset-[30px] rounded-[6px] md:max-lg:rounded-[18px] lg:rounded-[34px]" />
                {EDGES.map((z) => (
                  <span key={z} aria-hidden="true" className={`pointer-events-none absolute inset-0 bg-ink ${RADIUS}`} style={{ transform: `translateZ(-${z}px)` }} />
                ))}
                <span className={`about-frame block h-[180px] w-[148px] overflow-hidden border-[3px] border-ink max-[360px]:h-[156px] max-[360px]:w-[128px] md:max-lg:h-[267px] md:max-lg:w-[220px] lg:h-[340px] lg:w-[280px] lg:border-4 ${RADIUS}`}>
                  <picture>
                    <source type="image/avif" srcSet="/media/portrait/ishan-crop-480.avif 480w, /media/portrait/ishan-crop-760.avif 760w" sizes="(min-width: 1024px) 280px, (min-width: 768px) 220px, (min-width: 360px) 148px, 128px" />
                    <img
                      src="/media/portrait/ishan-crop-480.webp"
                      srcSet="/media/portrait/ishan-crop-480.webp 480w, /media/portrait/ishan-crop-760.webp 760w"
                      sizes="(min-width: 1024px) 280px, (min-width: 768px) 220px, (min-width: 360px) 148px, 128px"
                      width="480" height="600" loading="lazy" decoding="async"
                      alt="Portrait of Ishan Keshari"
                      className="block size-full object-cover"
                    />
                  </picture>
                </span>
              </span>
            </figure>
          </div>
        </div>
      </div>
    </section>
  )
}
