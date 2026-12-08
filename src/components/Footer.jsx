import { useEffect, useRef } from 'react'
import { contact } from '../data/projects.js'
import { Arrow } from './ui.jsx'
import { MOTION } from '../motion/gsap.js'

// Footer (SPEC.md §5, MOTION.md §9): sticky under Contact and revealed as Contact scrolls off it. The reveal
// itself is CSS; with motion the wordmark rises and scales in, and Contact's bottom corners round off.
export default function Footer() {
  const root = useRef(null)

  useEffect(() => {
    if (!matchMedia(MOTION).matches) return
    const el = root.current, word = el.querySelector('[data-word]'), contactEl = document.getElementById('contact')
    let bottom = 0, h = 1, max = 48
    const measure = () => {
      bottom = contactEl.getBoundingClientRect().bottom + scrollY
      h = el.offsetHeight
      max = innerWidth < 768 ? 28 : 48
      onScroll()
    }
    const onScroll = () => {
      const p = Math.max(0, Math.min(1, (scrollY + innerHeight - bottom) / h))
      word.style.transform = `translateY(${(1 - p) * 40}px) scale(${0.94 + 0.06 * p})`
      contactEl.style.setProperty('--contact-r', `${p * max}px`)
    }
    const ro = new ResizeObserver(measure)
    ro.observe(document.body)
    addEventListener('scroll', onScroll, { passive: true })
    return () => (ro.disconnect(), removeEventListener('scroll', onScroll))
  }, [])

  return (
    <footer ref={root} className="sticky bottom-0 z-0 bg-orange pt-[92px] pb-7 text-ink lg:pt-[120px] lg:pb-10">
      <div className="wrap">
        <p data-word aria-hidden="true" className="disp origin-bottom-left text-[58px] !leading-[0.84] lg:text-[200px]">
          Ishan<br />Keshari
        </p>
        <div className="mt-10 flex flex-wrap items-center gap-x-7 gap-y-1 text-[15px] lg:mt-14">
          <Arrow href={`mailto:${contact.email}`}>Email</Arrow>
          <Arrow href={contact.github}>GitHub</Arrow>
          <Arrow href={contact.linkedin}>LinkedIn</Arrow>
          <Arrow href={contact.leetcode}>LeetCode</Arrow>
          <Arrow href="#top" glyph="↑">Back to top</Arrow>
          <span className="w-full font-medium md:ml-auto md:w-auto">© 2026 Ishan Keshari</span>
        </div>
      </div>
    </footer>
  )
}
