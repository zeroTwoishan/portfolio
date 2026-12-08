import { useEffect, useRef } from 'react'
import { bio } from '../data/projects.js'
import { Title } from '../components/ui.jsx'
import { gsap, SplitText, MOTION } from '../motion/gsap.js'
import { whileVisible } from '../motion/scheduler.js'
import { createPortrait, stepPortrait, scrollPortrait, hitPortrait, tapPortrait, ringPos, cardHit, CORD, ROPE } from '../motion/physics/portrait.js'
import { createRope, stepRope, prewarm } from '../motion/physics/rope.js'

// Underlined phrases (MOTION.md §3): drawn at the catch + 600 / 780 ms.
const MARKS = ['NIT Jalandhar', 'full-stack web apps']
function marked(text) {
  const parts = text.split(new RegExp(`(${MARKS.join('|')})`))
  return parts.map((p, i) => (MARKS.includes(p) ? <span key={i} className="about-mark">{p}</span> : p))
}

// About: the portrait hangs from the section's top edge on a cord (MOTION.md §3). The server renders it
// hanging straight with all text shown; with motion it drops once About is 30% in view.
export default function About() {
  const root = useRef(null)

  useEffect(() => {
    if (!matchMedia(MOTION).matches || !document.documentElement.classList.contains('js')) return
    const el = root.current
    const hang = el.querySelector('[data-hang]'), card = el.querySelector('[data-card]'), path = el.querySelector('[data-cord]')
    let P = null, rope = null, off = null, split = null, lastY = scrollY, ptr = { x: 0, y: 0, vx: 0, vy: 0, t: 0, inside: false }
    let w = card.offsetWidth
    const scale = () => w / 180
    const ceiling = () => ({ x: 0, y: 0 })
    const ropeOpts = () => ({ length: CORD * P.s, g: ROPE.g * P.s, damping: ROPE.damping, iterations: ROPE.iterations })

    const paint = () => {
      const r = ringPos(P)
      const shadowA = P.y < -120 * P.s ? 0.25 : 0.55
      card.style.transform = `translate(${r.x - w / 2}px, ${r.y - 7}px) rotate(${P.th + P.hg}deg)`
      card.style.boxShadow = `${(-(P.th + P.hg) * 1.4).toFixed(1)}px ${(26 + Math.max(-40, Math.min(30, P.y)) * 0.25).toFixed(1)}px 30px -18px rgba(31,22,18,${shadowA})`
      let d = `M0 0`
      for (let i = 1; i < rope.length - 1; i++) d += ` Q${rope[i].x.toFixed(1)} ${rope[i].y.toFixed(1)} ${((rope[i].x + rope[i + 1].x) / 2).toFixed(1)} ${((rope[i].y + rope[i + 1].y) / 2).toFixed(1)}`
      path.setAttribute('d', `${d} L${r.x.toFixed(1)} ${r.y.toFixed(1)}`)
    }

    // Pre-drop: the card waits above the section top (clipped by the section), the title words below their masks.
    P = createPortrait({ s: scale() })
    rope = prewarm(createRope(ROPE.n, ceiling(), ringPos(P)), ceiling(), ringPos(P), ropeOpts(), 0.5)
    paint()
    el.classList.add('about-armed')

    let catchDone = false
    const sub = {
      step(h) {
        const wasTaut = P.taut
        stepPortrait(P, h)
        stepRope(rope, h, ceiling(), ringPos(P), ropeOpts())
        if (!wasTaut && P.taut && !catchDone) (catchDone = true), onCatch()
      },
      frame: paint,
    }
    const onCatch = () => {
      const para = el.querySelector('[data-para]')
      split = SplitText.create(para, { type: 'lines' })
      gsap.fromTo(split.lines, { y: 14, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, ease: 'power3.out', delay: 0.05, stagger: 0.09 })
      el.querySelectorAll('.about-mark').forEach((m, i) => gsap.to(m, { backgroundSize: '100% 2px', duration: 0.45, ease: 'power1.inOut', delay: 0.6 + 0.18 * i }))
    }

    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return
      io.disconnect()
      el.classList.add('about-in')
      off = whileVisible(el, sub, '0px')
    }, { threshold: 0.3 })
    io.observe(el)

    const onScroll = () => {
      const ds = scrollY - lastY
      lastY = scrollY
      if (P) scrollPortrait(P, ds)
    }
    // Cursor hits: the pointer entering the card's rotated bounds, with smoothed velocity. Enter only.
    const onMove = (e) => {
      if (e.pointerType !== 'mouse' || !P) return
      const b = hang.getBoundingClientRect(), t = e.timeStamp, dt = Math.max(8, t - ptr.t) / 1000
      const x = e.clientX - b.left, y = e.clientY - b.top
      ptr.vx = 0.5 * ptr.vx + (0.5 * (x - ptr.x)) / dt
      ptr.vy = 0.5 * ptr.vy + (0.5 * (y - ptr.y)) / dt
      Object.assign(ptr, { x, y, t })
      const inside = cardHit(P, x, y)
      if (inside && !ptr.inside) hitPortrait(P, ptr.vx, ptr.vy)
      ptr.inside = inside
    }
    const onTap = (e) => e.pointerType !== 'mouse' && P && tapPortrait(P)
    addEventListener('scroll', onScroll, { passive: true })
    el.addEventListener('pointermove', onMove)
    card.addEventListener('pointerup', onTap)
    return () => {
      io.disconnect()
      off?.()
      split?.revert()
      removeEventListener('scroll', onScroll)
      el.removeEventListener('pointermove', onMove)
      card.removeEventListener('pointerup', onTap)
    }
  }, [])

  return (
    <section id="about" ref={root} aria-labelledby="about-h" className="sec relative overflow-hidden bg-paper">
      <div className="wrap flex flex-wrap items-start justify-between gap-x-4 gap-y-8 lg:gap-x-16">
        <div className="max-lg:contents lg:max-w-[640px] lg:flex-[1_1_560px]">
          <Title id="about-h" lines={['Meet', 'Ishan.']} className="!mb-0 pt-2 lg:pt-0" auto={false} />
          <p data-para className="order-last w-full text-[17px] leading-[1.6] lg:mt-10 lg:text-[19px]">{marked(bio.about)}</p>
        </div>
        {/* The cord hangs from the section's top edge: the column starts above the padding. */}
        <div className="relative -mt-[88px] flex w-[148px] justify-center md:w-[220px] lg:-mt-[144px] lg:w-[300px]">
          <div data-hang className="about-hang relative h-[272px] w-0 md:h-[400px] lg:h-[504px]">
            <span aria-hidden="true" className="about-cord-static absolute left-[-0.75px] top-0 h-[var(--cord)] w-[1.5px] bg-ink" />
            <svg aria-hidden="true" className="about-cord pointer-events-none absolute left-0 top-0 overflow-visible">
              <path data-cord fill="none" stroke="#1F1612" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
            <figure data-card className="about-card absolute left-0 top-0 m-0 origin-top">
              <span aria-hidden="true" className="relative z-10 mx-auto -mb-1 block size-3.5 rounded-full border-[2.5px] border-ink bg-paper" />
              <span className="block h-[180px] w-[148px] overflow-hidden rounded-[36px] border-[3px] border-ink md:h-[267px] md:w-[220px] md:rounded-[48px] lg:h-[340px] lg:w-[280px] lg:rounded-[64px] lg:border-4">
                <picture>
                  <source type="image/avif" srcSet="/media/portrait/ishan-crop-480.avif 480w, /media/portrait/ishan-crop-760.avif 760w" sizes="(min-width: 1024px) 280px, (min-width: 768px) 220px, 148px" />
                  <img
                    src="/media/portrait/ishan-crop-480.webp"
                    srcSet="/media/portrait/ishan-crop-480.webp 480w, /media/portrait/ishan-crop-760.webp 760w"
                    sizes="(min-width: 1024px) 280px, (min-width: 768px) 220px, 148px"
                    width="480" height="600" loading="lazy" decoding="async"
                    alt="Portrait of Ishan Keshari"
                    className="block size-full object-cover"
                  />
                </picture>
              </span>
            </figure>
          </div>
        </div>
      </div>
    </section>
  )
}
