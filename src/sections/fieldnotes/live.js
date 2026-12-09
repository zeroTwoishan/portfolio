// Field notes behaviour (MOTION.md §16.1, §16.2, §17.4). Runs only after mount; the server never imports a global.
// One queue drives both views: the desktop wall calendar (≥ 1024) and the compact strip (under 1024).
// The loop subscribes only while the section is in view and something moves; layout is read on resize only.
import { activeNote } from '../../data/derive.js'
import { createFlipQueue, DESKTOP, COMPACT } from '../../motion/physics/flipqueue.js'
import { subscribe } from '../../motion/scheduler.js'
import { desktopView } from './calendar.js'
import { compactView } from './strip.js'

const DESK = '(min-width: 1024px)'
const RM = '(prefers-reduced-motion: reduce)'

export function liveFieldNotes(root, notes) {
  const desk = matchMedia(DESK)
  let stop = start(root, notes, desk.matches)
  const onMode = () => (stop(), (stop = start(root, notes, desk.matches)))
  desk.addEventListener('change', onMode)
  return () => (desk.removeEventListener('change', onMode), stop())
}

function start(root, notes, isDesk) {
  const last = notes.length - 1
  const rm = matchMedia(RM), reduced = () => rm.matches
  const html = document.documentElement.classList
  const $ = (s) => root.querySelector(s)
  const items = [...root.querySelectorAll('[data-note]')]
  const texts = items.map((li) => li.querySelector('[data-fe]'))
  const grid = $('[data-grid]'), nextBtn = $('[data-next]'), live = $('[data-live]')
  const q = createFlipQueue({ ...(isDesk ? DESKTOP : COMPACT), last })
  const view = isDesk ? desktopView(root, notes, { reduced, next: () => next(true), wake: () => wake() }) : compactView(root, notes)
  const offs = []
  const on = (t, ev, fn, o) => (t.addEventListener(ev, fn, o), offs.push(() => t.removeEventListener(ev, fn, o)))

  // ---- measure on resize; everything else reads these numbers
  let tops = [], vh = innerHeight, colTop = 0
  const measure = () => {
    vh = innerHeight
    tops = texts.map((el) => el.getBoundingClientRect().top + scrollY)
    colTop = grid.getBoundingClientRect().top + scrollY
    view.measure()
  }
  const reading = () => activeNote(tops, scrollY, vh)

  // ---- the active note: orange marker and lab; the button's label
  const mark = (n) => {
    items.forEach((li, i) => li.classList.toggle('on', i === n))
    if (nextBtn) nextBtn.textContent = n >= last ? 'Credentials ↓' : 'Next note ↓'
  }

  // ---- the loop: only while visible and something moves
  let visible = false, off = null
  const sub = {
    step: (h) => view.step(h),
    frame(dt) {
      for (const e of q.advance(dt)) e.type === 'start' ? view.start(e.flip) : view.end(e.flip)
      view.paint(q.flip)
      if (!q.flip && !view.busy() && off) (off(), (off = null))
    },
  }
  const wake = () => { if (visible && !off) off = subscribe(sub) }

  // ---- first measure (and again at load: hash and restored scroll land late): the right page, no flips
  let hanging = false, announced = 0
  const enter = () => {
    measure()
    const n = reading()
    view.cancel()
    q.enter(n); view.show(n); mark(n)
    announced = n
    if (isDesk) {
      hanging = reduced() || scrollY >= colTop - 0.1 * vh
      view.hang(hanging)
    }
  }
  enter()
  root.classList.add('fn-live')
  if (document.readyState !== 'complete') on(window, 'load', enter, { once: true })

  let first = true
  const ro = new ResizeObserver(() => { if (first) return void (first = false); measure(); retarget() })
  ro.observe(document.body)
  ro.observe(root)

  const io = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting
    if (visible) wake()
    else if (off) (off(), (off = null))
    if (isDesk) html.toggle('fn-snap', visible && !reduced())
  })
  io.observe(root)

  // ---- scrolling
  let still = 0, toCred = false
  const instant = (n) => (view.cancel(), q.cancelAll(n), view.show(n), mark(n))
  const retarget = () => {
    if (q.reserved != null) return // a Next-note scroll: positions passed on the way don't count
    const n = reading()
    if (reduced() || !visible) { if (n !== q.shown || q.flip) instant(n); else mark(n); return }
    if (n !== q.target) (q.setTarget(n), mark(q.target), wake())
  }
  const settled = () => {
    if (q.reserved != null) {
      const n = reading()
      if (reduced()) instant(n)
      else (q.endReservation(n), mark(q.target), wake())
    }
    if (toCred) return void ((toCred = false), focusCredentials())
    if (live && q.target !== announced) {
      announced = q.target
      live.textContent = `Field note ${announced + 1} of ${notes.length}`
    }
  }
  const armStill = () => (clearTimeout(still), (still = setTimeout(settled, 150)))
  on(window, 'scroll', () => {
    if (isDesk && !hanging && scrollY >= colTop - 0.1 * vh) {
      hanging = true
      visible && !reduced() ? (view.drop(), wake()) : view.hang(true)
    }
    armStill()
    retarget()
  }, { passive: true })

  // ---- Next note (desktop): the button, or a click on the calendar (fromCal)
  const behavior = () => (reduced() ? 'instant' : 'smooth')
  function next(fromCal) {
    const cur = q.reserved ?? q.target
    if (cur >= last) return fromCal ? undefined : toCredentials() // the NOTE page is final
    if (!hanging) (hanging = true), view.hang(true)
    if (reduced()) instant(cur + 1)
    else {
      const peek = view.peekReady?.(q)
      if (peek) view.armPeek()
      mark(q.reserve(peek ? view.peekDuration : undefined))
      wake()
    }
    const dest = q.reserved ?? q.target
    scrollTo({ top: tops[dest] - 0.45 * vh, behavior: behavior() })
    armStill()
  }
  function toCredentials() {
    const sec = document.getElementById('credentials')
    if (!sec) return
    const top = Math.min(sec.getBoundingClientRect().top + scrollY, document.documentElement.scrollHeight - innerHeight)
    if (Math.abs(scrollY - top) < 2) return focusCredentials()
    toCred = true
    scrollTo({ top, behavior: behavior() })
    armStill()
  }
  if (nextBtn) on(nextBtn, 'click', () => next(false))

  // ---- reduced motion switched on live: in the same frame, drop everything in flight (sound.js mutes itself)
  on(rm, 'change', () => {
    if (!rm.matches) return
    html.remove('fn-snap')
    if (isDesk) (hanging = true), view.hang(true)
    instant(reading())
    if (off) (off(), (off = null))
  })

  return () => {
    offs.forEach((f) => f())
    clearTimeout(still)
    ro.disconnect(); io.disconnect()
    off?.()
    html.remove('fn-snap')
    root.classList.remove('fn-live')
    view.destroy()
  }
}

// The Credentials heading (another section's h2): focusable, and shows the site's ring when reached this way.
function focusCredentials() {
  const h = document.getElementById('credentials-h')
  if (!h) return
  if (!h.hasAttribute('tabindex')) h.setAttribute('tabindex', '-1')
  h.classList.add('fn-cred-focus')
  h.addEventListener('blur', () => h.classList.remove('fn-cred-focus'), { once: true })
  h.focus({ preventScroll: true })
}
