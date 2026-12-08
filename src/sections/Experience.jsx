import { useEffect, useRef } from 'react'
import { experience } from '../data/projects.js'
import { Title } from '../components/ui.jsx'
import { MOTION } from '../motion/gsap.js'
import { whileVisible } from '../motion/scheduler.js'

const pad = (n) => String(n).padStart(2, '0')

// Experience (SPEC.md §5, MOTION.md §4). The server renders the line fully drawn and every marker filled.
// With motion, the line follows a reading position 55% down the viewport and rewinds when scrolling up.
// Entries are always fully legible: only the line, its tip and the markers move.
export default function Experience() {
  const root = useRef(null)

  useEffect(() => {
    if (!matchMedia(MOTION).matches || !document.documentElement.classList.contains('js')) return
    const el = root.current
    const ol = el.querySelector('ol'), line = el.querySelector('[data-line]'), tip = el.querySelector('[data-tip]')
    const markers = [...el.querySelectorAll('[data-marker]')], counter = el.querySelector('[data-count]')
    let top = 0, end = 1, marks = [], len = 0, reached = -1
    // Measure on resize only; the loop reads cached numbers.
    const measure = () => {
      const r = ol.getBoundingClientRect()
      top = r.top + scrollY
      end = r.height
      marks = markers.map((m) => m.getBoundingClientRect().top + scrollY - top + 5)
    }
    measure()
    el.classList.add('tl-live')
    const ro = new ResizeObserver(measure)
    ro.observe(ol)
    const off = whileVisible(el, {
      frame(dt) {
        const target = Math.max(0, Math.min(end, scrollY + 0.55 * innerHeight - top))
        len += (target - len) * (1 - 0.86 ** (dt * 60))
        line.style.transform = `scaleY(${(len / end).toFixed(4)})`
        tip.style.transform = `translateY(${len.toFixed(1)}px) rotate(45deg)`
        let n = 0
        markers.forEach((m, i) => {
          const hit = len >= marks[i]
          if (hit) n = i + 1
          if (hit !== m.classList.contains('hit')) m.classList.toggle('hit', hit)
        })
        if (n !== reached) (reached = n), (counter.textContent = `${pad(Math.max(1, n))} / ${pad(markers.length)}`)
      },
    }, '200px 0px')
    return () => (off(), ro.disconnect())
  }, [])

  return (
    <section id="experience" ref={root} aria-labelledby="experience-h" className="sec on-ink bg-ink text-paper">
      <div className="wrap">
        {/* The title sticks while the section scrolls, with the entry counter at the right. */}
        <div className="sticky top-0 z-10 -mt-4 flex items-baseline justify-between gap-6 bg-ink pt-4">
          <Title id="experience-h" lines={['Experience']} />
          <span data-count aria-hidden="true" className="lab shrink-0 text-muted-ink tabular-nums">
            {pad(experience.length)} / {pad(experience.length)}
          </span>
        </div>
        <ol className="relative m-0 flex list-none flex-col gap-16 p-0">
          <span aria-hidden="true" className="absolute inset-y-0 left-0 w-[1.5px] bg-rule-ink" />
          <span data-line aria-hidden="true" className="tl-line absolute inset-y-0 left-0 w-[1.5px] origin-top bg-body-ink" />
          <span data-tip aria-hidden="true" className="tl-tip absolute -left-[3.75px] top-0 hidden size-[9px] -translate-y-1/2 bg-orange" />
          {experience.map((e) => (
            <li key={e.role} className="relative grid gap-3 pl-8 lg:grid-cols-[200px_minmax(0,1fr)] lg:gap-10 lg:pl-0">
              <span data-marker aria-hidden="true" className="tl-marker absolute -left-[4.25px] top-1.5 size-2.5" />
              <p className="text-[12px] text-muted-ink lg:pl-8 lg:text-[13px]">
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
