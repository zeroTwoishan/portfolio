import { useEffect, useRef } from 'react'
import { skills } from '../data/projects.js'
import { Title } from '../components/ui.jsx'
import { MOTION } from '../motion/gsap.js'
import { whileVisible } from '../motion/scheduler.js'
import { createPile, stepPile, asleep, shove, hop, resizePile, visualRotation } from '../motion/physics/pile.js'

const chips = Object.values(skills).flat()
const PILE = '(min-width: 1024px) and (pointer: fine)'

// Skills (SPEC.md §5, MOTION.md §7). Always a <ul>; chips are not focusable. The server renders the wrapped
// list, which is also the final state under 1024 and under reduced motion. At 1024+ with a fine pointer the
// chips fall once into a resting physics pile.
export default function Skills() {
  const root = useRef(null)

  useEffect(() => {
    if (!matchMedia(MOTION).matches || !document.documentElement.classList.contains('js')) return
    const el = root.current, ul = el.querySelector('ul'), lis = [...ul.children]
    let pile = null, off = null, ro = null
    const mq = matchMedia(PILE)

    // Under 1024: each chip drops into its own slot (CSS, transform and opacity only), then a tap hops it.
    const drop = () => ul.classList.add('played')
    const onTap = (e) => {
      const li = e.target.closest('li')
      if (!li || e.pointerType === 'mouse') return
      if (pile) return hop(pile, lis.indexOf(li))
      li.classList.remove('hop')
      void li.offsetWidth // restart the animation
      li.classList.add('hop')
    }

    // 1024+: measure the real chip widths, then simulate.
    const startPile = () => {
      ul.classList.add('pile')
      const widths = lis.map((li) => li.offsetWidth)
      pile = createPile({ W: ul.clientWidth, H: 230, widths, chipH: 42, seed: 3 })
      const paint = () => pile.chips.forEach((c, i) => {
        lis[i].style.transform = `translate(${c.x}px, ${c.y}px) rotate(${visualRotation(c)}deg)`
      })
      paint()
      ul.classList.add('played')
      off = whileVisible(el, { frame(dt) { if (!asleep(pile)) (stepPile(pile, dt), paint()) } })
      let last = null
      ul.addEventListener('pointermove', (e) => {
        if (e.pointerType !== 'mouse') return
        const b = ul.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top, t = e.timeStamp
        if (last) {
          const dt = Math.max(8, t - last.t) / 1000, vx = (x - last.x) / dt, vy = (y - last.y) / dt
          if (Math.hypot(vx, vy) > 60 && shove(pile, x, y, vx, vy)) paint()
        }
        last = { x, y, t }
      })
      // A width change after settling clamps the chips inside and re-settles; crossing 1024 ends in the list.
      ro = new ResizeObserver(() => {
        if (!mq.matches) return stopPile()
        resizePile(pile, ul.clientWidth)
      })
      ro.observe(ul)
    }
    const stopPile = () => {
      off?.(), ro?.disconnect(), (pile = null)
      ul.classList.remove('pile')
      lis.forEach((li) => (li.style.transform = ''))
    }

    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return
      io.disconnect()
      mq.matches ? startPile() : drop()
    }, { threshold: 0.3 })
    io.observe(el)
    ul.addEventListener('pointerup', onTap)
    return () => (io.disconnect(), stopPile(), ul.removeEventListener('pointerup', onTap))
  }, [])

  return (
    <section id="skills" ref={root} aria-labelledby="skills-h" className="bg-paper pt-11 pb-[88px] lg:pt-[72px] lg:pb-36">
      <div className="wrap">
        <Title id="skills-h" lines={['Skills']} className="!mb-8 lg:!mb-14" />
        <ul aria-label="Technologies" className="skills relative flex flex-wrap gap-2.5 text-[13px] font-semibold lg:text-[15px]">
          {chips.map((c, i) => (
            <li
              key={c}
              style={{ '--i': i }}
              className={`chip-drop flex h-9 items-center rounded-[10px] px-[13px] whitespace-nowrap lg:h-[42px] lg:px-4 ${
                c === 'Learning ML' ? 'bg-orange text-ink' : 'bg-ink text-paper'
              }`}
            >
              {c}
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
