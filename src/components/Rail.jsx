import { useEffect, useRef, useState } from 'react'
import { contact } from '../data/projects.js'
import { MOTION } from '../motion/gsap.js'
import { subscribe } from '../motion/scheduler.js'
import { railClips, railGiveWay } from '../motion/rail.js'
import { stepSpring, settled } from '../motion/physics/spring.js'
import '../styles/rail.css'

// Marks on a 24 px grid: Simple Icons GitHub and LeetCode, V1's drawn "in" and envelope (V1 TechIcon).
const LINKS = [
  { name: 'GitHub', href: contact.github, d: 'M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12' },
  { name: 'LinkedIn', href: contact.linkedin, d: 'M4 9h3.5v11H4zM5.75 3.5a2 2 0 1 1 0 4 2 2 0 0 1 0-4M10 9h3.4v1.6C14 9.6 15.3 8.8 17 8.8c3 0 3.5 2 3.5 4.6V20H17v-5.8c0-1.4 0-3-1.9-3s-2.1 1.4-2.1 2.9V20H10z' },
  { name: 'LeetCode', href: contact.leetcode, d: 'M13.483 0a1.374 1.374 0 0 0-.961.438L7.116 6.226l-3.854 4.126a5.266 5.266 0 0 0-1.209 2.104 5.35 5.35 0 0 0-.125.513 5.527 5.527 0 0 0 .062 2.362 5.83 5.83 0 0 0 .349 1.017 5.938 5.938 0 0 0 1.271 1.818l4.277 4.193.039.038c2.248 2.165 5.852 2.133 8.063-.074l2.396-2.392c.54-.54.54-1.414.003-1.955a1.378 1.378 0 0 0-1.951-.003l-2.396 2.392a3.021 3.021 0 0 1-4.205.038l-.02-.019-4.276-4.193c-.652-.64-.972-1.469-.948-2.263a2.68 2.68 0 0 1 .066-.523 2.545 2.545 0 0 1 .619-1.164L9.13 8.114c1.058-1.134 3.204-1.27 4.43-.278l3.501 2.831c.593.48 1.461.387 1.94-.207a1.384 1.384 0 0 0-.207-1.943l-3.5-2.831c-.8-.647-1.766-1.045-2.774-1.202l2.015-2.158A1.384 1.384 0 0 0 13.483 0zm-2.866 12.815a1.38 1.38 0 0 0-1.38 1.382 1.38 1.38 0 0 0 1.38 1.382H20.79a1.38 1.38 0 0 0 1.38-1.382 1.38 1.38 0 0 0-1.38-1.382z' },
  { name: 'Email', href: `mailto:${contact.email}`, d: 'M3 6h18v12H3zM3 6l9 7 9-7', stroke: true },
]
// Section tones (MOTION.md §13); everything below main (the footer) is light.
const TONES = [['top', 'light'], ['about', 'light'], ['experience', 'dark'], ['projects', 'light'], ['skills', 'light'], ['field-notes', 'dark'], ['credentials', 'light'], ['contact', 'dark']]
const PAD = 6 // the visual layers overhang the rail by 6 px on every side

const pageTop = (el) => { let y = 0; for (; el; el = el.offsetParent) y += el.offsetTop; return y }

function Mark({ d, stroke }) {
  return stroke
    ? <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg>
    : <svg viewBox="0 0 24 24" fill="currentColor"><path d={d} /></svg>
}

// One visual copy of the marks, rings and line; the ink copy shows over light bands, the paper copy over dark.
function Layer({ tone }) {
  return (
    <div aria-hidden="true" className={`rail-layer rail-${tone}`}>
      {LINKS.map((l, i) => (
        <span key={l.name} className="rail-cell" style={{ top: PAD + i * 48, '--away': `${120 + (3 - i) * 30}ms`, '--back': `${i * 30}ms` }}>
          <span className="rail-ring" />
          <Mark {...l} />
        </span>
      ))}
      <span className="rail-line" />
    </div>
  )
}

// Profile rail (SPEC.md §5, MOTION.md §13 and its amendments): desktop ≥ 1024 only, mounted after hydration (the
// server and the first client render have nothing), so there is no rail without JS.
export default function Rail() {
  const [on, setOn] = useState(false)
  const nav = useRef(null)

  useEffect(() => {
    const mq = matchMedia('(min-width: 1024px)')
    const sync = () => setOn(mq.matches)
    sync()
    mq.addEventListener('change', sync)
    return () => mq.removeEventListener('change', sync)
  }, [])

  useEffect(() => {
    if (!on) return
    const el = nav.current, motion = matchMedia(MOTION).matches
    const links = [...el.querySelectorAll('a')], layers = [...el.querySelectorAll('.rail-layer')], pill = el.querySelector('.rail-pill')
    const marks = layers.map((ly) => [...ly.querySelectorAll('.rail-cell > svg')])
    const rings = layers.map((ly) => [...ly.querySelectorAll('.rail-ring')])
    const main = document.getElementById('main'), footer = document.querySelector('footer')
    const linkRow = footer?.querySelector('[data-footer-links]')
    let active = -1, ringAt = -1, released = !window.__intro || window.__intro.released, gone = false, sagging = false

    // ---- Cached geometry (ResizeObserver), in page coordinates.
    let bands = [], edges = [], layerTop = 0, layerBottom = 0, t = 0.04, mainBottom = 0, footerH = 0, rowTop = 0
    const measure = () => {
      const tops = TONES.map(([id, tone]) => ({ s: document.getElementById(id), tone })).filter((b) => b.s).map((b) => ({ top: pageTop(b.s), tone: b.tone }))
      tops.sort((a, b) => a.top - b.top)
      mainBottom = pageTop(main) + main.offsetHeight
      bands = tops.map((b, i) => ({ top: i ? b.top : -1e6, bottom: tops[i + 1]?.top ?? mainBottom, tone: b.tone }))
      bands.push({ top: mainBottom, bottom: 1e7, tone: 'light' })
      edges = [...main.querySelectorAll('svg > path')]
        .filter((p) => p.parentNode.getAttribute('viewBox') === '0 0 1000 120')
        .map((p) => ({ p, y: pageTop(p.parentNode.parentElement) }))
      const r = layers[0].getBoundingClientRect()
      layerTop = r.top
      layerBottom = r.bottom
      t = (r.left + r.width / 2) / document.documentElement.clientWidth
      footerH = footer?.offsetHeight ?? 0
      rowTop = linkRow?.offsetTop ?? 0
      update()
    }

    // ---- Per scroll / frame, from cached values only; the one DOM read is an edge path's `d` attribute (no layout).
    const toneAt = (y) => bands.find((b) => y >= b.top - scrollY && y < b.bottom - scrollY)?.tone ?? 'light'
    const update = () => {
      // §8 sag at the rail's x for an edge near the rail: the quadratic M0 60 Q W/2 c, W 60 sampled at x = t·W.
      let sag = 0
      sagging = false
      for (const e of edges) {
        const y = e.y - scrollY
        if (y < layerTop - 70 || y > layerBottom + 70) continue
        const c = +(/Q500 (-?[\d.]+)/.exec(e.p.getAttribute('d'))?.[1] ?? 60)
        if (Math.abs(c - 60) > 0.05) (sagging = true), (sag = 2 * t * (1 - t) * (c - 60))
      }
      const vb = bands.map((b) => ({ top: b.top - scrollY, bottom: b.bottom - scrollY, tone: b.tone }))
      const { ink, paper } = railClips(vb, layerTop, layerBottom, sag)
      layers[0].style.clipPath = ink
      layers[1].style.clipPath = paper
      if (active >= 0) pill.dataset.tone = toneAt(layerTop + PAD + active * 48 + 22)
      const g = railGiveWay({ mainBottomPage: mainBottom, scrollY, innerHeight, footerHeight: footerH, linkRowOffsetTop: rowTop, railFocused: el.contains(document.activeElement) })
      if (g !== gone) (gone = g), el.classList.toggle('away', gone)
      el.inert = gone || !released
    }

    // ---- Hover / focus: one active link at a time; only the drawn mark tilts (k 260, ζ 0.25).
    const tilt = LINKS.map(() => ({ x: 0, v: 0 }))
    const activate = (i) => {
      active = i
      if (i >= 0) {
        pill.textContent = LINKS[i].name
        pill.style.top = `${i * 48 + 8}px`
        pill.dataset.tone = toneAt(layerTop + PAD + i * 48 + 22)
      }
      pill.classList.toggle('show', i >= 0)
      wake()
    }
    const ring = (i) => {
      ringAt = i
      rings.forEach((rs) => rs.forEach((r, j) => r.classList.toggle('f', j === i)))
    }

    // ---- One scheduler subscriber while something moves: a spring, a recent scroll, or a sagging edge.
    let off = null, lastScroll = 0
    const sub = {
      step(h) { if (motion) tilt.forEach((s, i) => stepSpring(s, i === active ? -10 : 0, 260, 0.25, h)) },
      frame() {
        update()
        let still = true
        tilt.forEach((s, i) => {
          const target = motion && i === active ? -10 : 0
          if (settled(s, target)) (s.x = target), (s.v = 0)
          else still = false
          for (const m of marks) m[i].style.transform = s.x ? `rotate(${s.x.toFixed(2)}deg)` : ''
        })
        if (still && !sagging && performance.now() - lastScroll > 150) (off(), (off = null))
      },
    }
    const wake = () => { if (!off) off = subscribe(sub) }
    const onScroll = () => ((lastScroll = performance.now()), update(), wake())

    const unbind = links.map((a, i) => {
      const on = {
        pointerenter: () => activate(i),
        pointerleave: () => { if (active === i && ringAt !== i) activate(-1) },
        focus: () => { if (a.matches(':focus-visible')) (ring(i), activate(i)) },
        blur: () => { if (ringAt === i) ring(-1); if (active === i) activate(-1) },
      }
      for (const k in on) a.addEventListener(k, on[k])
      return () => { for (const k in on) a.removeEventListener(k, on[k]) }
    })
    // Focus wins over give-way; once focus has left the rail, give-way may run.
    const onFocusOut = () => setTimeout(update)
    el.addEventListener('focusout', onFocusOut)

    // Inert until the intro stage releases (the head script removes html.intro).
    const mo = new MutationObserver(() => {
      if (document.documentElement.classList.contains('intro')) return
      released = true
      mo.disconnect()
      update()
    })
    if (!released) mo.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })

    const ro = new ResizeObserver(measure)
    ro.observe(document.body)
    if (footer) ro.observe(footer)
    addEventListener('scroll', onScroll, { passive: true })
    measure()
    return () => {
      off?.()
      ro.disconnect()
      mo.disconnect()
      removeEventListener('scroll', onScroll)
      el.removeEventListener('focusout', onFocusOut)
      unbind.forEach((f) => f())
    }
  }, [on])

  if (!on) return null
  return (
    <nav ref={nav} aria-label="Profiles" className="rail" inert>
      <Layer tone="ink" />
      <Layer tone="paper" />
      {LINKS.map(({ name, href }) => {
        const mail = href.startsWith('mailto:')
        return (
          <a
            key={name}
            href={href}
            {...(mail ? {} : { target: '_blank', rel: 'noreferrer' })}
            aria-label={mail ? `Email ${contact.email}` : `${name} (opens in a new tab)`}
          />
        )
      })}
      <span aria-hidden="true" className="rail-pill" />
    </nav>
  )
}
