import { useEffect, useRef } from 'react'
import { experience } from '../data/projects.js'
import { tagLabel } from '../data/derive.js'
import { Title } from '../components/ui.jsx'
import { MOTION } from '../motion/gsap.js'
import { subscribe } from '../motion/scheduler.js'
import { createSwing, SWINGS } from '../motion/physics/swing.js'
import '../styles/experience.css'

const pad = (n) => String(n).padStart(2, '0')
const count = `${pad(experience.length)} / ${pad(experience.length)}`

// Experience (SPEC.md §5, §5b, §5c; MOTION.md §4, §16.7, §17.2). The server renders the line fully drawn, every
// marker filled and every tag hanging still. With motion, the line follows a reading position 55% down the viewport
// and rewinds when scrolling up; each tag swings once when its marker fills (+2.3 rad/s) or unfills (−1.5 rad/s).
// Entries are always fully legible: only the line, its tip, the markers and the tags move.
export default function Experience() {
  const root = useRef(null)

  useEffect(() => {
    if (!matchMedia(MOTION).matches || !document.documentElement.classList.contains('js')) return
    const el = root.current
    const ol = el.querySelector('ol'), line = el.querySelector('[data-line]'), tip = el.querySelector('[data-tip]')
    const markers = [...el.querySelectorAll('[data-marker]')], counters = [...el.querySelectorAll('[data-count]')]
    const tags = [...el.querySelectorAll('[data-tag]')]
    const lg = matchMedia('(min-width: 1024px)')
    const fine = matchMedia('(pointer: fine)')
    let swings = [], drawn = []
    const makeSwings = () => {
      swings = tags.map(() => createSwing(lg.matches ? SWINGS.tag : SWINGS.phoneTag))
      drawn = tags.map(() => 0)
      tags.forEach((t) => (t.style.transform = ''))
    }
    makeSwings()
    let top = 0, end = 1, marks = [], len = 0, reached = -1, vh = innerHeight
    // Measure on resize only; the loop reads cached numbers.
    const measure = () => {
      const r = ol.getBoundingClientRect()
      top = r.top + scrollY
      end = r.height
      vh = innerHeight
      marks = markers.map((m) => m.getBoundingClientRect().top + scrollY - top + 5)
      wake()
    }

    // The loop runs only while the section is near the viewport and something still moves (MOTION.md §0.4).
    let off = null, visible = false
    const sub = {
      step(h) { for (const s of swings) s.step(h) },
      frame(dt) {
        const target = Math.max(0, Math.min(end, scrollY + 0.55 * vh - top))
        len += (target - len) * (1 - 0.86 ** (dt * 60))
        if (Math.abs(target - len) < 0.05) len = target
        line.style.transform = `scaleY(${(len / end).toFixed(4)})`
        tip.style.transform = `translateY(${len.toFixed(1)}px) rotate(45deg)`
        let n = 0, moving = len !== target
        markers.forEach((m, i) => {
          const hit = len >= marks[i]
          if (hit) n = i + 1
          if (hit !== m.classList.contains('hit')) (m.classList.toggle('hit', hit), swings[i].kick(hit ? 2.3 : -1.5))
        })
        swings.forEach((s, i) => {
          if (s.phi !== drawn[i]) (drawn[i] = s.phi), (tags[i].style.transform = s.phi ? `rotate(${s.phi.toFixed(4)}rad)` : '')
          if (!s.asleep) moving = true
        })
        if (n !== reached) {
          reached = n
          for (const c of counters) c.textContent = `${pad(Math.max(1, n))} / ${pad(markers.length)}`
        }
        if (!moving) sleep()
      },
    }
    const wake = () => visible && !off && (off = subscribe(sub))
    const sleep = () => (off?.(), (off = null))
    const io = new IntersectionObserver(([e]) => ((visible = e.isIntersecting) ? wake() : sleep()), { rootMargin: '200px 0px' })

    // Hovering a tag (fine pointer) nudges it in the direction the pointer moved.
    const onOver = (e) => {
      if (e.pointerType !== 'mouse' || !fine.matches) return
      const t = e.target.closest?.('[data-tag]')
      if (!t || t.contains(e.relatedTarget)) return
      swings[tags.indexOf(t)].kick((e.movementX || 1) > 0 ? -1.6 : 1.6)
      wake()
    }
    const onBreak = () => (makeSwings(), measure())

    el.classList.add('tl-live')
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(ol)
    io.observe(el)
    addEventListener('scroll', wake, { passive: true })
    ol.addEventListener('pointerover', onOver)
    lg.addEventListener('change', onBreak)
    return () => {
      sleep(), io.disconnect(), ro.disconnect()
      removeEventListener('scroll', wake)
      ol.removeEventListener('pointerover', onOver)
      lg.removeEventListener('change', onBreak)
    }
  }, [])

  return (
    <section id="experience" ref={root} aria-labelledby="experience-h" className="sec on-ink bg-ink text-paper">
      <div className="wrap">
        {/* ≥ 1024: the title sticks while the section scrolls, with the entry counter at the right. */}
        <div className="exp-head z-10 flex items-baseline justify-between gap-6 lg:sticky lg:top-0 lg:-mt-4 lg:bg-ink lg:pt-4">
          <Title id="experience-h" lines={['Experience']} />
          <span data-count aria-hidden="true" className="lab hidden shrink-0 text-muted-ink tabular-nums lg:inline">{count}</span>
        </div>
        {/* Under 1024 the title stays in the flow and this bar sticks instead (SPEC.md §5c). */}
        {/* pr-14: the counter ends clear of the fixed Menu button, which covers the bar's right end. */}
        <div aria-hidden="true" className="sticky top-3 z-10 -mt-5 mb-[22px] flex h-[34px] items-center justify-between rounded-full bg-rule-ink pr-14 pl-3.5 lg:hidden">
          <span className="lab text-paper">Experience</span>
          <span data-count className="lab text-orange tabular-nums">{count}</span>
        </div>
        <ol className="relative m-0 ml-2.5 flex list-none flex-col gap-12 p-0 lg:ml-0 lg:gap-16">
          <span aria-hidden="true" className="absolute inset-y-0 left-0 w-[1.5px] bg-rule-ink" />
          <span data-line aria-hidden="true" className="tl-line absolute inset-y-0 left-0 w-[1.5px] origin-top bg-body-ink" />
          <span data-tip aria-hidden="true" className="tl-tip absolute -left-[3.75px] top-0 hidden size-[9px] -translate-y-1/2 bg-orange" />
          {experience.map((e) => (
            <li key={e.role} className="relative grid gap-3 pl-[34px] lg:grid-cols-[200px_minmax(0,1fr)] lg:gap-10 lg:pl-0">
              {/* The tag hangs from the marker (the nail), centred on the line. Decorative: the dates say it. */}
              <span data-tag aria-hidden="true" className="tl-tag">
                <span className="tl-cord" />
                <span className="tl-face"><span className="tl-hole" /><span className="tl-label">{tagLabel(e)}</span></span>
              </span>
              <span data-marker aria-hidden="true" className="tl-marker absolute -left-[4.25px] top-1.5 z-[2] size-2.5" />
              <p className="text-[12px] text-muted-ink lg:pl-14 lg:text-[13px]">
                {e.when}
                {e.status && <><br />{e.status}</>}
              </p>
              <div className="max-w-[720px]">
                <h3 className="text-[20px] font-extrabold lg:text-[22px]">{e.role}</h3>
                <p className="mt-1 mb-3.5 text-[14px] text-muted-ink">{e.org}</p>
                <p className="text-[16px] leading-[1.6] text-body-ink">{e.description}</p>
                {e.bullets.length > 0 && (
                  <ul className="mt-4 flex flex-col gap-2.5 text-[15px] leading-[1.55] text-body-ink">
                    {e.bullets.map((b) => (
                      <li key={b} className="flex gap-3.5">
                        <span aria-hidden="true" className="mt-[9px] size-1.5 shrink-0 bg-orange" />
                        {b}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
