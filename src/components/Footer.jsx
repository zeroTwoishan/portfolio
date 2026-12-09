import { useEffect, useRef } from 'react'
import { contact } from '../data/projects.js'
import { Arrow } from './ui.jsx'
import { MOTION } from '../motion/gsap.js'
import { subscribe } from '../motion/scheduler.js'
import { createChimes, stepChimes, push, tap, createGust, asleep, need, fitSize } from '../motion/physics/chimes.js'
import { bell, whoosh, addPending } from '../motion/sound.js'
import '../styles/footer.css'

const ROWS = ['ISHAN', 'KESHARI']
// Bridle attachment points on the glyph's top, as fractions of the letter's width (MOTION.md §16.6).
const ATTACH = { I: [0.5], S: [0.36, 0.64], H: [0.13, 0.87], A: [0.43, 0.57], N: [0.13, 0.87], K: [0.14, 0.84], E: [0.16, 0.8], R: [0.16, 0.6] }

// Footer (SPEC.md §5, §5b, §5c; MOTION.md §9, §16.6): sticky under Contact and revealed as Contact scrolls off it.
// The wordmark is a wind chime: each letter hangs from a rod and swings. Server and first render: still letters.
export default function Footer() {
  const root = useRef(null)

  useEffect(() => {
    const el = root.current, box = el.querySelector('.chime-box'), word = el.querySelector('[data-word]')
    const letters = [...word.querySelectorAll('.ch-l')]
    const motion = matchMedia(MOTION).matches
    let adv = null, W = 0, fs = 0, dead = false
    let c = null, G = null, off = null, unPending = null, p = 0

    // ---- Fit (§16.6): the seven KESHARI advances at 178 px, measured once the font is ready; W on resize.
    const fit = () => {
      if (!adv || !W) return
      const size = fitSize(W, need([...'KESHARI'].map((ch) => adv[ch])), innerWidth >= 1024 ? 200 : 58)
      if (size === fs) return
      fs = size
      word.style.fontSize = `${fs}px`
      if (motion) build()
    }
    const advances = () => {
      if (dead) return
      const m = document.createElement('span')
      m.className = 'disp ch-l' // outside the word, whose parallax scale would skew the measure
      m.style.cssText = 'position:absolute;visibility:hidden;font-size:178px'
      box.appendChild(m)
      adv = {}
      for (const ch of 'ISHANKER') {
        m.textContent = ch
        adv[ch] = m.getBoundingClientRect().width
      }
      m.remove()
      fs = 0
      fit()
    }
    // A face that starts loading late (after fonts.ready resolved) measures again when it lands.
    document.fonts.ready.then(advances)
    document.fonts.addEventListener('loadingdone', advances)
    const ro = new ResizeObserver(([e]) => ((W = e.contentRect.width), fit()))
    ro.observe(box)

    // ---- Motion only: the chime, the gust and the §9 reveal parallax.
    function build() {
      const s = fs / 178
      c = createChimes({ rows: ROWS.map((w) => [...w].map((ch) => adv[ch] * s)), h: 0.74 * fs, s })
      c.all.forEach((L, i) => ((L.i = i), (L.el = letters[i]), (L.el.style.transform = '')))
      G = createGust(c)
    }
    const unfonts = () => document.fonts.removeEventListener('loadingdone', advances)
    if (!motion) return () => ((dead = true), ro.disconnect(), unfonts())

    const paint = () => { for (const L of c.all) L.el.style.transform = L.phi ? `rotate(${L.phi.toFixed(4)}rad)` : '' }
    const sub = {
      step(h) {
        G.step(h)
        for (const { a, b, rel } of stepChimes(c, h)) {
          if (rel <= 35) continue
          const vol = Math.min(1, rel / 650) * 0.1
          bell(a.i, vol)
          bell(b.i, vol * 0.8)
        }
      },
      frame() {
        if (!G.pending.length && unPending) (unPending(), (unPending = null))
        const still = !G.pending.length && asleep(c)
        paint()
        if (still) (off(), (off = null)) // nothing runs once settled
      },
    }
    // Runs only while the footer is uncovered (p > 0): being sticky, it "intersects" the viewport all along.
    const wake = () => { if (c && !off && p > 0) off = subscribe(sub) }

    let vx = 0, lx = 0, lt = 0
    const onMove = (e) => {
      if (e.pointerType === 'touch') return
      if (lt) vx = ((e.clientX - lx) / Math.max(8, e.timeStamp - lt)) * 1000
      lx = e.clientX
      lt = e.timeStamp
    }
    const onLeave = () => (lt = vx = 0)
    const onEnter = (e) => {
      if (!c || e.pointerType === 'touch' || Math.abs(vx) <= 60) return
      push(c.all[letters.indexOf(e.currentTarget)], vx) // one push per entry
      wake()
    }
    const onTap = (e) => {
      if (!c) return
      const r = e.currentTarget.getBoundingClientRect()
      tap(c.all[letters.indexOf(e.currentTarget)], e.clientX < r.left + r.width / 2)
      wake()
    }
    word.addEventListener('pointermove', onMove)
    word.addEventListener('pointerleave', onLeave)
    for (const l of letters) (l.addEventListener('pointerenter', onEnter), l.addEventListener('click', onTap))

    const contactEl = document.getElementById('contact')
    let bottom = 0, h = 1, max = 48
    const measure = () => {
      bottom = contactEl.getBoundingClientRect().bottom + scrollY
      h = el.offsetHeight
      max = innerWidth < 768 ? 28 : 48
      onScroll()
    }
    const onScroll = () => {
      p = Math.max(0, Math.min(1, (scrollY + innerHeight - bottom) / h))
      word.style.transform = `translateY(${(1 - p) * 40}px) scale(${0.94 + 0.06 * p})`
      contactEl.style.setProperty('--contact-r', `${p * max}px`)
      if (p <= 0 && off) (off(), (off = null)) // frozen off-screen; resumes from the same state
      if (!G) return
      if (G.reveal(p)) {
        whoosh()
        unPending?.()
        unPending = addPending(() => (G.pending.length = 0)) // muting or hiding drops the gust's pending kicks
      }
      wake()
    }
    const ro2 = new ResizeObserver(measure)
    ro2.observe(document.body)
    addEventListener('scroll', onScroll, { passive: true })
    return () => {
      dead = true
      unfonts()
      ro.disconnect()
      ro2.disconnect()
      removeEventListener('scroll', onScroll)
      off?.()
      unPending?.()
    }
  }, [])

  return (
    <footer ref={root} className="sticky bottom-0 z-0 bg-orange pt-[92px] pb-7 text-ink lg:pt-[120px] lg:pb-10">
      <div className="wrap chime-box">
        <p className="sr-only">Ishan Keshari</p>
        <div data-word aria-hidden="true" className="chime disp w-max origin-bottom-left">
          {ROWS.map((w) => (
            <div key={w} className="ch-row">
              <span className="ch-rod" />
              {[...w].map((ch, j) => (
                <span key={j} className="ch-l">
                  <svg>
                    {ATTACH[ch].map((f) => <line key={f} x1="50%" y1="0" x2={`${f * 100}%`} y2="100%" />)}
                    <circle cx="50%" cy="0" r="1.6" />
                  </svg>
                  {ch}
                </span>
              ))}
            </div>
          ))}
        </div>
        <div data-footer-links className="mt-10 flex flex-wrap items-center gap-x-7 text-[15px] lg:mt-14">
          <Arrow href={contact.github}>GitHub</Arrow>
          <Arrow href={contact.linkedin}>LinkedIn</Arrow>
          <Arrow href={contact.leetcode}>LeetCode</Arrow>
          <Arrow href={`mailto:${contact.email}`}>Email</Arrow>
          <Arrow href="#top" glyph="↑">Back to top</Arrow>
          <span className="w-full font-medium md:ml-auto md:w-auto">© 2026 Ishan Keshari</span>
        </div>
      </div>
    </footer>
  )
}
