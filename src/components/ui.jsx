import { useEffect, useRef } from 'react'
import { entrance } from '../motion/gsap.js'

// Section title (h2): words in overflow masks that rise once in view (MOTION.md §11). `lines` breaks by hand.
// tabIndex -1 so the menu can move focus to it after jumping to the section.
// auto={false}: the section runs its own choreography (About).
export function Title({ id, lines, className = '', auto = true }) {
  const ref = useRef(null)
  useEffect(() => {
    if (!auto) return
    const el = ref.current
    return entrance(el, () => {
      el.classList.add('played')
      el.closest('section')?.dispatchEvent(new CustomEvent('title-in'))
    })
  }, [])
  let n = 0
  return (
    <h2 id={id} ref={ref} tabIndex={-1} className={`disp title ${className}`}>
      {lines.map((line, i) => (
        <span key={i} className="block whitespace-nowrap">
          {line.split(' ').map((w, j) => (
            <span key={j}>
              {j > 0 && ' '}
              <span className="rv-mask"><span className="rv-word" style={{ '--i': n++ }}>{w}</span></span>
            </span>
          ))}
        </span>
      ))}
    </h2>
  )
}

// "↗" link with the arrow shift (MOTION.md §12). The copies are decorative.
export function Arrow({ href, children, glyph = '↗', className = '', ...rest }) {
  return (
    <a href={href} className={`inline-flex min-h-11 items-center gap-1.5 font-bold no-underline ${className}`} {...rest}>
      {children}
      <span className="ab" aria-hidden="true"><i>{glyph}</i><i>{glyph}</i></span>
    </a>
  )
}

// Text roll on hover and focus: letter spans are aria-hidden, the link carries the name.
export function Roll({ text }) {
  return (
    <span className="roll" aria-hidden="true">
      {[...text].map((c, i) => (
        <span key={i} className="lt" data-c={c} style={{ '--d': `${i * 18}ms` }}>{c}</span>
      ))}
    </span>
  )
}

export const Badge = ({ children }) => (
  <span aria-hidden="true" className="grid size-6 place-items-center rounded-[7px] bg-ink text-[10px] font-black text-orange [font-stretch:112%]">{children}</span>
)
