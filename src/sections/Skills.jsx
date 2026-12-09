import { useEffect, useRef } from 'react'
import { skills } from '../data/projects.js'
import { Title } from '../components/ui.jsx'
import SoundSwitch from '../components/SoundSwitch.jsx'
import { MOTION } from '../motion/gsap.js'
import { subscribe } from '../motion/scheduler.js'
import { clack, getSound } from '../motion/sound.js'
import { createPile, stepPile, asleep, shove, hop, resizePile, visualRotation } from '../motion/physics/pile.js'
import '../styles/skills.css'

const chips = Object.values(skills).flat()
const PILE = '(min-width: 1024px) and (pointer: fine)'
// The approved compact slots (reference/data/skills-slots-mobile-*.json) size each chip at 0.54 em per character
// plus 13 px padding a side. Used as a min-width under 1024 so the wrapped list matches them (8 rows at 390, 10 at 320).
const slotW = (c) => Math.round(c.length * 13 * 0.54 + 26)

// Skills (SPEC.md §5, §5b, §5c; MOTION.md §7, §16.3). Always a <ul>; chips are not focusable. The server renders the
// wrapped list, which is also the final state under 1024 and under reduced motion. At 1024+ with a fine pointer the
// chips fall once into a resting physics pile. With sound on, hits clack.
export default function Skills() {
  const root = useRef(null)

  useEffect(() => {
    if (!matchMedia(MOTION).matches || !document.documentElement.classList.contains('js')) return
    const el = root.current, ul = el.querySelector('ul'), lis = [...ul.children]
    const mq = matchMedia(PILE)
    let pile = null, revealed = false, stopPile = null

    // Under 1024: each chip drops into its own slot (CSS, transform and opacity only), one clack as each lands.
    const onLand = (e) => {
      if (e.propertyName === 'transform' && !pile && !ul.classList.contains('settled') && e.target.parentNode === ul) {
        clack({ width: e.target.offsetWidth, impact: 600 })
      }
    }
    const onTap = (e) => {
      const li = e.target.closest('li')
      if (!li || e.pointerType === 'mouse') return
      if (pile) return hop(pile, lis.indexOf(li))
      li.classList.remove('hop')
      void li.offsetWidth // restart the animation
      li.classList.add('hop')
    }

    // 1024+: measure the real chip widths, then simulate. Returns the teardown.
    const startPile = () => {
      ul.classList.remove('settled')
      ul.classList.add('pile')
      const widths = lis.map((li) => li.offsetWidth)
      const p = (pile = createPile({ W: ul.clientWidth, H: 230, widths, chipH: 42, seed: 3 }))
      const paint = () => p.chips.forEach((c, i) => {
        lis[i].style.transform = `translate(${c.x}px, ${c.y}px) rotate(${visualRotation(c)}deg)`
      })
      paint()
      ul.classList.add('played')

      // The loop runs only while Skills is near the viewport and the pile is awake (MOTION.md §0.4, §7 Sleep).
      let off = null, visible = false
      const F = p.H - p.chipH
      const sub = {
        step(h) {
          if (asleep(p)) return
          const before = getSound() && p.chips.map((c) => [c.vx, c.vy])
          stepPile(p, h)
          if (!before) return
          // §16.3 triggers, read from the velocity change of this step (pile.js doesn't report contacts): floor hit
          // > 120, chip landing > 140, side hit > 160 (× 0.8). A side hit is a loss of horizontal speed (a
          // half-each split loses 0.75 of the relative speed), so the ledge rule's pushes don't count as hits.
          // The loudest one per step; clack() throttles to one per 24 ms.
          let impact = 0, width = 100
          p.chips.forEach((c, i) => {
            const [vx, vy] = before[i], dvy = vy - c.vy, dvx = (Math.abs(vx) - Math.abs(c.vx)) / 0.75
            let k = 0
            if (c.y >= F - 0.5 && vy > 120 && c.vy <= 0) k = vy
            else if (dvy > 140) k = dvy
            if (dvx > 160) k = Math.max(k, dvx * 0.8)
            if (k > impact) (impact = k), (width = c.w)
          })
          if (impact) clack({ width, impact })
        },
        frame() {
          paint()
          if (asleep(p)) sleep()
        },
      }
      const wake = () => visible && !off && (off = subscribe(sub))
      const sleep = () => (off?.(), (off = null))
      const io = new IntersectionObserver(([e]) => ((visible = e.isIntersecting) ? wake() : sleep()), { rootMargin: '100px 0px' })
      io.observe(el)

      let last = null
      const onMove = (e) => {
        if (e.pointerType !== 'mouse') return
        const b = ul.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top, t = e.timeStamp
        if (last) {
          const dt = Math.max(8, t - last.t) / 1000, vx = (x - last.x) / dt, vy = (y - last.y) / dt
          if (Math.hypot(vx, vy) > 60 && shove(p, x, y, vx, vy)) {
            const c = p.chips.find((c) => x > c.x - 4 && x < c.x + c.w + 4 && y > c.y - 4 && y < c.y + c.h + 4)
            clack({ width: c?.w, impact: Math.min(900, Math.hypot(vx, vy) * 0.7) })
            paint()
            wake()
          }
        }
        last = { x, y, t }
      }
      const onTapWake = () => wake() // runs after onTap's hop (registered earlier)
      ul.addEventListener('pointermove', onMove)
      ul.addEventListener('pointerup', onTapWake)
      // A width change after settling clamps the chips inside and re-settles (no re-drop).
      const ro = new ResizeObserver(() => (resizePile(p, ul.clientWidth), wake()))
      ro.observe(ul)

      return () => {
        sleep(), io.disconnect(), ro.disconnect()
        ul.removeEventListener('pointermove', onMove)
        ul.removeEventListener('pointerup', onTapWake)
        pile = null
        // Crossing 1024 ends in the compact list's final state, without replaying the drop.
        ul.classList.add('settled')
        ul.classList.remove('pile')
        lis.forEach((li) => (li.style.transform = ''))
      }
    }

    // After the first reveal, follow the breakpoint both ways: pile at 1024+ (fine pointer), list below.
    const layout = () => {
      if (!revealed) return
      if (mq.matches && !stopPile) stopPile = startPile()
      else if (!mq.matches && stopPile) (stopPile(), (stopPile = null))
      if (!mq.matches) ul.classList.add('played')
    }
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return
      io.disconnect()
      revealed = true
      layout()
    }, { threshold: 0.3 })
    io.observe(el)
    mq.addEventListener('change', layout)
    ul.addEventListener('pointerup', onTap)
    ul.addEventListener('transitionend', onLand)
    return () => {
      io.disconnect(), stopPile?.()
      mq.removeEventListener('change', layout)
      ul.removeEventListener('pointerup', onTap)
      ul.removeEventListener('transitionend', onLand)
    }
  }, [])

  return (
    <section id="skills" ref={root} aria-labelledby="skills-h" className="bg-paper pt-11 pb-[88px] lg:pt-[72px] lg:pb-36">
      <div className="wrap">
        <div className="mb-8 flex items-center justify-between gap-4 lg:mb-14">
          <Title id="skills-h" lines={['Skills']} className="!mb-0" />
          <SoundSwitch className="!min-h-9 h-9 shrink-0" />
        </div>
        <ul aria-label="Technologies" className="skills relative flex flex-wrap gap-2.5 text-[13px] font-semibold lg:text-[15px]">
          {chips.map((c, i) => (
            <li
              key={c}
              style={{ '--i': i, '--slot-w': `${slotW(c)}px` }}
              className={`chip-drop flex h-9 items-center justify-center rounded-[10px] px-[13px] whitespace-nowrap lg:h-[42px] lg:px-4 ${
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
