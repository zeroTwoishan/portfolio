import { useEffect, useRef } from 'react'
import { MOTION } from '../motion/gsap.js'
import { whileVisible } from '../motion/scheduler.js'
import { stepSag, decayVel } from '../motion/physics/spring.js'

// Scroll velocity, smoothed 50/50 per scroll event and decaying by 0.02^dt (MOTION.md §8). Shared by every edge.
const vel = { v: 0, last: 0, t: 0, on: false }
function trackScroll() {
  if (vel.on) return
  vel.on = true
  vel.last = scrollY
  vel.t = performance.now()
  addEventListener('scroll', () => {
    const now = performance.now(), dt = Math.max(8, now - vel.t) / 1000
    vel.v = 0.5 * vel.v + (0.5 * (scrollY - vel.last)) / dt
    vel.last = scrollY
    vel.t = now
  }, { passive: true })
}

// A 120 px lip centred on a colour boundary: the upper colour above the curve, the lower below. Perfectly
// straight at rest (nothing is drawn then); it sags with scroll speed on a spring (k 220, ζ 0.28). Decorative only.
export default function Edge({ top, bottom, f = 1 }) {
  const svg = useRef(null)
  useEffect(() => {
    if (!matchMedia(MOTION).matches) return
    trackScroll()
    const el = svg.current, path = el.querySelector('path')
    const S = { x: 0, v: 0, ev: 0 }
    const max = matchMedia('(min-width: 1024px)').matches ? 56 : 32
    return whileVisible(el, {
      step(h) {
        stepSag(S, S.ev, h, max)
      },
      frame() {
        S.ev = decayVel(vel.v, (performance.now() - vel.t) / 1000) // decayed since the last scroll event
        // Only the bulge between the straight edge and the curve is drawn, in the colour that bulges.
        const c = 60 + 2 * S.x * f
        path.setAttribute('d', `M0 60Q500 ${c.toFixed(1)} 1000 60Z`)
        path.setAttribute('fill', c > 60 ? top : bottom)
      },
    }, '0px')
  }, [])
  return (
    <div aria-hidden="true" className="pointer-events-none relative z-[2] h-0">
      <svg ref={svg} viewBox="0 0 1000 120" preserveAspectRatio="none" className="absolute inset-x-0 -top-[60px] h-[120px] w-full">
        <path d="M0 60Z" fill={top} />
      </svg>
    </div>
  )
}
