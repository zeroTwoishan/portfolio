import { useEffect, useRef, useState } from 'react'
import { contact } from '../data/projects.js'
import { SECTIONS } from './Header.jsx'
import SoundSwitch from './SoundSwitch.jsx'
import { subscribe, reducedMotion } from '../motion/scheduler.js'
import { stepMenu, kickMenu, menuDrop } from '../motion/physics/spring.js'

// The seven sections; then Sound, CV and Email in a row (SPEC.md §5c, MOTION.md §17.7).
const LINKS = [...SECTIONS, ['Credentials', '#credentials'], ['Contact', '#contact']]
const WIDE = '(min-width: 1024px)'

// Page-drop menu under 1024 (MOTION.md §10). The Menu / Close button is fixed and outside the page layer
// (#page), so making the page inert never disables it. Opening pins the page where it was scrolled, drops it
// on two cords and reveals this ink panel behind it. The links scroll inside the uncovered strip, so on a short
// landscape screen every link and the email can still be reached.
export default function Menu() {
  const [open, setOpen] = useState(false)
  const btn = useRef(null)
  const panel = useRef(null)
  const cords = useRef(null)
  const scroller = useRef(null)
  const m = useRef({ y: 0, vy: 0, r: 0, vr: 0, sy: 0, D: 0, active: false, after: null })

  // Pin the page at its scroll position so the drop moves what is on screen, and lock scrolling. Reopening while
  // it springs back keeps the original pin: scrollY of an already fixed page is 0 (REVIEW-codex-build).
  const pin = () => {
    const M = m.current, page = document.getElementById('page')
    M.after = null // a destination chosen before this reopen no longer applies
    if (M.active) return
    M.sy = scrollY
    M.D = menuDrop(innerHeight)
    scroller.current.style.height = `${M.D}px`
    Object.assign(page.style, { position: 'fixed', insetInline: '0', top: `${-M.sy}px`, transformOrigin: `50% ${M.sy}px` })
    page.inert = true // the page and its footer; the Menu / Close button is outside it
    document.documentElement.classList.add('menu-open')
    M.active = true
  }
  const unpin = () => {
    const M = m.current, page = document.getElementById('page'), html = document.documentElement
    Object.assign(page.style, { position: '', insetInline: '', top: '', transform: '', transformOrigin: '', clipPath: '' })
    page.inert = false
    html.classList.remove('menu-open', 'menu-closing')
    html.style.scrollBehavior = 'auto'
    scrollTo(0, M.sy)
    html.style.scrollBehavior = ''
    Object.assign(M, { y: 0, vy: 0, r: 0, vr: 0, active: false })
    paint()
  }

  const paint = () => {
    const M = m.current, page = document.getElementById('page'), p = panel.current
    if (!page || !p) return
    const y = Math.max(0, M.y)
    if (M.active) {
      const rad = Math.min(30, 6 + 0.1 * y)
      page.style.transform = `translateY(${y}px) rotate(${M.r}deg)`
      page.style.clipPath = `inset(${M.sy}px 0 0 0 round ${rad}px ${rad}px 0 0)`
    }
    const W = innerWidth, s = Math.sin((M.r * Math.PI) / 180)
    const [l, r] = cords.current.children
    l.style.height = `${Math.max(0, y - 115 * s)}px`
    r.style.height = `${Math.max(0, y + 115 * s)}px`
    r.style.left = `${W - 34}px`
    // Link i shows as the page passes it. Thresholds are capped at D − 120, so every link and the email are
    // fully shown by the time the page reaches its drop, however short the screen (REVIEW-codex-2).
    const cap = M.D - 120
    p.querySelectorAll('.menu-link').forEach((a, i) => {
      a.style.setProperty('--o', Math.max(0, Math.min(1, (y - Math.min(40 + 34 * i, cap)) / 120)))
    })
    p.classList.toggle('settled', open && Math.abs(M.y - M.D) < 2)
  }

  // Drive the springs while the menu is open or springing back.
  useEffect(() => {
    const M = m.current
    if (!open && !M.active) return
    const reduce = reducedMotion()
    const off = subscribe({
      step(h) {
        const target = open ? M.D : 0 // read live: a rotation while open changes the drop
        if (reduce) M.y += Math.sign(target - M.y) * Math.min(Math.abs(target - M.y), (M.D / 0.2) * h) // plain 200 ms slide
        else stepMenu(M, target, h)
      },
      frame() {
        paint()
        if (!open && Math.abs(M.y) < 0.5 && Math.abs(M.vy) < 5) {
          off()
          unpin()
          M.after?.()
          M.after = null
        }
      },
    })
    return off
  }, [open])

  // A focused link and its ring are never behind the page: the drop jumps ahead to uncover them before the next
  // paint, then carries on from there (REVIEW-codex-build: keyboard opening).
  const uncover = (el) => {
    const M = m.current
    if (!M.active || !el?.matches?.(':focus-visible')) return
    const b = el.getBoundingClientRect().bottom + 6
    if (M.y < b) (M.y = Math.min(b, M.D)), (M.vy = Math.max(M.vy, 0)), paint()
  }

  const toggle = (next) => {
    const M = m.current
    if (next) {
      pin()
      kickMenu(M, true)
      setOpen(true)
      // Focus the first link now, not a frame later, so a quick Tab is never pulled back to it.
      panel.current.inert = false
      panel.current.querySelector('a')?.focus()
      uncover(document.activeElement)
    } else {
      kickMenu(M, false)
      document.documentElement.classList.add('menu-closing')
      setOpen(false)
    }
  }

  // Esc closes and returns focus to Menu. Resizing to 1024 or wider closes at once and cleans up.
  useEffect(() => {
    if (!open) return
    const onKey = (e) => {
      if (e.key !== 'Escape') return
      toggle(false)
      btn.current.focus()
    }
    const mq = matchMedia(WIDE)
    const onWide = () => {
      if (!mq.matches) return
      const hadFocus = panel.current.contains(document.activeElement) || document.activeElement === btn.current
      const href = document.activeElement?.getAttribute?.('href')
      setOpen(false)
      unpin()
      if (hadFocus) (document.querySelector(`nav[aria-label="Main"] a[href="${href}"]`) ?? document.querySelector('a[href="#top"]'))?.focus()
    }
    // A rotation or height change while open: a new drop and scroll strip, so the last links stay reachable.
    // The page keeps its original pin (M.sy).
    const onResize = () => {
      const M = m.current
      if (mq.matches || !M.active) return
      M.D = menuDrop(innerHeight)
      scroller.current.style.height = `${M.D}px`
      paint()
    }
    addEventListener('keydown', onKey)
    addEventListener('resize', onResize)
    mq.addEventListener('change', onWide)
    return () => (removeEventListener('keydown', onKey), removeEventListener('resize', onResize), mq.removeEventListener('change', onWide))
  }, [open])

  // Choosing a section: close, unlock, then jump there and focus its heading.
  const choose = (e, href) => {
    if (!href.startsWith('#')) return
    e.preventDefault()
    m.current.after = () => {
      const target = document.querySelector(href)
      target?.scrollIntoView()
      target?.querySelector('h2')?.focus({ preventScroll: true })
      history.replaceState(null, '', href)
    }
    toggle(false)
  }

  return (
    <>
      <div
        ref={panel}
        id="menu-panel"
        inert={!open}
        onFocus={(e) => uncover(e.target)}
        className="menu-panel on-ink fixed inset-0 z-0 bg-ink lg:hidden"
      >
        <div ref={cords} aria-hidden="true">
          <span className="absolute left-[34px] top-0 w-[1.5px] bg-muted-ink" />
          <span className="absolute top-0 w-[1.5px] bg-muted-ink" />
        </div>
        {/* The links scroll inside the strip the dropped page uncovers, so on a short screen every one is reachable. */}
        <nav ref={scroller} aria-label="Menu" className="flex scroll-py-3 flex-col items-start gap-2 overflow-y-auto overscroll-contain pt-16 pr-[76px] pb-6 pl-6">
          {LINKS.map(([t, href]) => (
            <a
              key={href}
              href={href}
              onClick={(e) => choose(e, href)}
              className="menu-link disp min-h-11 text-[26px] text-paper no-underline min-[360px]:text-[30px]"
            >
              {t}
            </a>
          ))}
          <div className="menu-link mt-3 flex flex-wrap items-center gap-2.5">
            <SoundSwitch className="text-paper" />
            <a href="/resume.pdf" className="inline-flex min-h-11 items-center rounded-full bg-orange px-4 text-[13px] font-extrabold text-ink no-underline">CV ↓</a>
            <a href={`mailto:${contact.email}`} aria-label={`Email ${contact.email}`} className="inline-flex min-h-11 items-center rounded-full border-[1.5px] border-paper px-4 text-[13px] font-extrabold text-paper no-underline">Email ↗</a>
          </div>
        </nav>
      </div>
      <button
        ref={btn}
        type="button"
        aria-expanded={open}
        aria-controls="menu-panel"
        onClick={() => toggle(!open)}
        className={`menu-btn fixed right-4 top-3 z-30 flex h-11 min-w-11 items-center justify-center gap-2 rounded-full border-[1.5px] px-3.5 text-[13px] font-extrabold lg:hidden ${
          open ? 'border-paper bg-paper text-ink' : 'border-ink bg-orange text-ink'
        }`}
      >
        {open ? 'Close ×' : (
          <>
            <span className="sr-only">Menu</span>
            <svg width="18" height="12" viewBox="0 0 18 12" aria-hidden="true"><path d="M0 1h18M0 11h18" stroke="currentColor" strokeWidth="2" /></svg>
          </>
        )}
      </button>
    </>
  )
}
