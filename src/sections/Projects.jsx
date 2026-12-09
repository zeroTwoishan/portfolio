import { useEffect, useRef, useState } from 'react'
import { projects } from '../data/projects.js'
import { Title, Arrow } from '../components/ui.jsx'
import { entrance, MOTION } from '../motion/gsap.js'
import { whileVisible } from '../motion/scheduler.js'
import '../styles/projects.css'

const label = (p) => (p.slug === 'litgit' ? '2026 · From repo' : p.live ? `${p.year} · Live` : `${p.year} · In use`)
const stackLine = (p) => p.stack.slice(0, 6).join(' · ')

// Still image from the existing responsive sizes. Darkroom's poster is the last frame of the demo.
function Shot({ p, className = '' }) {
  const { base, widths, w, h } = p.img
  const set = (ext) => widths.map((x) => `${base}-${x}.${ext} ${x}w`).join(', ')
  return (
    <picture>
      <source type="image/avif" srcSet={set('avif')} sizes="(min-width: 1024px) 320px, 100vw" />
      <img src={`${base}-${widths[0]}.webp`} srcSet={set('webp')} sizes="(min-width: 1024px) 320px, 100vw" width={w} height={h} alt={p.alt} loading="lazy" decoding="async" className={className} />
    </picture>
  )
}

// LitGit has no screenshot: a small static diagram of its two ways in (SPEC.md §5). Every phrase is from the résumé.
export function LitGitDiagram({ className = '' }) {
  const lane = 'rounded-md border-[1.5px] border-ink bg-paper px-1.5 py-1 text-[10.5px] font-bold leading-tight'
  return (
    <div
      role="img"
      aria-label="Two ways into one repo: an accepted LeetCode solution becomes one commit with the problem, code, runtime and memory; a bulk sync of past solutions runs in a background tab, rate-limited for GitHub. Both end in the GitHub repo. Works on LeetCode.com and LeetCode.cn."
      className={`flex flex-col justify-between bg-paper p-3 text-ink ${className}`}
    >
      <p aria-hidden="true" className="lab !text-[9px] font-extrabold">Two ways into one repo</p>
      <div aria-hidden="true" className="flex gap-2.5">
        <div className="flex flex-1 flex-col gap-4">
          <div className="flex items-center gap-1.5"><span className={`${lane} flex-1`}>Accepted on LeetCode</span>→<span className={`${lane} flex-[1.3]`}>1 commit: problem, code, runtime and memory</span>→</div>
          <div className="flex items-center gap-1.5"><span className={`${lane} flex-1 !bg-orange`}>Bulk sync, past solutions</span>→<span className={`${lane} flex-[1.3]`}>Background tab, rate-limited for GitHub</span>→</div>
        </div>
        <div className="grid w-[66px] place-items-center rounded-lg bg-ink p-1.5 text-center text-[11px] leading-[1.3] font-extrabold text-paper">GitHub repo</div>
      </div>
      <p aria-hidden="true" className="text-[9.5px] text-[#4A3F38]">Works on LeetCode.com and LeetCode.cn</p>
    </div>
  )
}

// Projects (SPEC.md §5, §5b, §5c; MOTION.md §5, §11, §16.4, §17.3).
export default function Projects() {
  const grid = useRef(null)
  useEffect(() => entrance(grid.current, () => grid.current.classList.add('played')), [])
  useEffect(() => onFine(() => tilt(grid.current)), [])
  return (
    <section id="projects" aria-labelledby="projects-h" className="bg-paper pt-[88px] pb-11 lg:pt-36 lg:pb-[72px]">
      <div className="wrap">
        <Title id="projects-h" lines={['Projects']} />
        <div ref={grid} className="grid gap-x-16 gap-y-14 md:grid-cols-2 lg:gap-x-20 lg:gap-y-16">
          {projects.map((p, i) => (
            <article key={p.slug} data-project={p.slug} className="relative pt-6" style={{ '--delay': `${(i % 2) * 120}ms` }}>
              <span aria-hidden="true" className="rv-rule absolute inset-x-0 top-0 h-[1.5px] bg-ink" />
              <div className="rv-up proj-persp" style={{ '--delay': `${150 + (i % 2) * 120}ms` }}>
                {/* ≥ 1024 with a fine pointer this layer tilts toward the pointer; the article and its links never move. */}
                <div data-tilt className="proj-tilt">
                  <div className="proj-z22 flex items-baseline justify-between gap-4">
                    <h3 className="text-[20px] font-extrabold lg:text-[24px]">{p.title}</h3>
                    <span className="lab shrink-0 text-muted-paper">{label(p)}</span>
                  </div>
                  <p className="proj-z16 mt-3 mb-2 max-w-[44ch] text-[16px] leading-[1.35] font-extrabold lg:text-[17px]">{p.decision}</p>
                  {/* Under 1024 (or touch) every card shows its preview inline. */}
                  <InlinePreview p={p} />
                  <p className="proj-z8 mb-4 text-[15px] leading-[1.55] lg:text-[16px]">{p.summary}</p>
                  <p className="proj-z8 mb-4 text-[13px] text-muted-paper">{stackLine(p)}</p>
                </div>
                <p className="relative flex flex-wrap gap-x-5 text-[14px]">
                  {p.live && <Arrow href={p.live}>Live demo</Arrow>}
                  <Arrow href={p.repo}>Repository</Arrow>
                </p>
              </div>
            </article>
          ))}
        </div>
      </div>
      <HangingPreview />
    </section>
  )
}

// Inline preview (under 1024 or touch): a hard shadow, and a 4 px press onto it on pointerdown (transform only,
// scrolling untouched). Darkroom shows its poster with a real Play clip button that swaps in the animated WebP;
// it stops off-screen and when the tab is hidden. No button without JS or under reduced motion.
function InlinePreview({ p }) {
  const box = useRef(null)
  const [canPlay, setCanPlay] = useState(false)
  const [playing, setPlaying] = useState(false)
  const [down, setDown] = useState(false)

  useEffect(() => {
    if (!p.preview) return
    const mq = matchMedia(MOTION)
    const sync = () => (setCanPlay(mq.matches), mq.matches || setPlaying(false))
    const stop = () => setPlaying(false)
    const onHidden = () => document.hidden && stop()
    const io = new IntersectionObserver(([e]) => e.isIntersecting || stop())
    sync()
    mq.addEventListener('change', sync)
    document.addEventListener('visibilitychange', onHidden)
    io.observe(box.current)
    return () => (mq.removeEventListener('change', sync), document.removeEventListener('visibilitychange', onHidden), io.disconnect())
  }, [p.preview])

  const up = () => setDown(false)
  return (
    <div
      ref={box}
      onPointerDown={() => setDown(true)}
      onPointerUp={up}
      onPointerCancel={up}
      onPointerLeave={up}
      className={`proj-inline proj-press mt-3 mb-4${down ? ' down' : ''}`}
    >
      <div className="proj-face relative aspect-[16/10] overflow-hidden rounded-[12px] border-[3px] border-ink">
        {p.img
          ? playing ? <img src={p.preview} alt={p.alt} className="size-full object-cover object-top" /> : <Shot p={p} className="size-full object-cover object-top" />
          : <LitGitDiagram className="size-full" />}
        {canPlay && (
          <button
            type="button"
            onClick={() => setPlaying(!playing)}
            className="absolute bottom-2.5 left-2.5 inline-flex h-11 items-center gap-2 rounded-full bg-ink px-4 text-[13px] font-extrabold text-paper"
          >
            <span aria-hidden="true">{playing ? '❚❚' : '▶'}</span>
            {playing ? 'Pause' : 'Play clip'}
          </button>
        )}
      </div>
    </div>
  )
}

const FINE = '(min-width: 1024px) and (pointer: fine)'

// Run `start` while the window is ≥ 1024 with a fine pointer; its cleanup runs when it stops matching. Both
// directions, so widening a compact window sets the desktop behaviour up (and narrowing tears it down).
function onFine(start) {
  const mq = matchMedia(FINE)
  let stop = null
  const sync = () => {
    if (mq.matches && !stop) stop = start() || (() => {})
    else if (!mq.matches && stop) (stop(), (stop = null))
  }
  sync()
  mq.addEventListener('change', sync)
  return () => (mq.removeEventListener('change', sync), stop?.())
}

// Card tilt (MOTION.md §16.4): rotateX(−py·14°) rotateY(px·16°) toward the pointer, 120 ms ease-out while moving,
// a 600 ms spring back on leave (CSS). Only the inner [data-tilt] layer turns. Keyboard focus resets it.
function tilt(grid) {
  if (!matchMedia(MOTION).matches) return
  let cur = null, layer = null, box = null
  const reset = () => {
    if (!layer) return
    layer.style.transition = ''
    layer.style.transform = ''
    layer.classList.remove('on')
    cur = layer = box = null
  }
  const onMove = (e) => {
    if (e.pointerType !== 'mouse') return
    const a = e.target.closest?.('[data-project]')
    if (a !== cur) (reset(), a && ((cur = a), (layer = a.querySelector('[data-tilt]'))))
    if (!a) return
    box ||= a.getBoundingClientRect() // measured once per hover, dropped on scroll
    const px = Math.max(-0.5, Math.min(0.5, (e.clientX - box.left) / box.width - 0.5))
    const py = Math.max(-0.5, Math.min(0.5, (e.clientY - box.top) / box.height - 0.5))
    layer.style.transition = 'transform 120ms ease-out'
    layer.style.transform = `rotateX(${(-py * 14).toFixed(2)}deg) rotateY(${(px * 16).toFixed(2)}deg)`
    layer.classList.add('on')
  }
  const onScroll = () => (box = null)
  const onFocus = (e) => e.target.matches(':focus-visible') && reset()
  addEventListener('pointermove', onMove, { passive: true })
  addEventListener('scroll', onScroll, { passive: true })
  document.documentElement.addEventListener('pointerleave', reset)
  grid.addEventListener('focusin', onFocus)
  return () => {
    reset()
    removeEventListener('pointermove', onMove)
    removeEventListener('scroll', onScroll)
    document.documentElement.removeEventListener('pointerleave', reset)
    grid.removeEventListener('focusin', onFocus)
  }
}

// Desktop with a fine pointer: the preview hangs 48 px below the cursor on a cord, trails and tilts.
// Keyboard: a still card beside the focused project, only where it covers neither the focused link nor the
// top of the screen; Escape hides it until focus moves to another project. pointer-events: none throughout.
function HangingPreview() {
  const box = useRef(null)
  const [slug, setSlug] = useState(null)
  const [still, setStill] = useState(true)

  useEffect(() => onFine(() => {
    const motion = matchMedia(MOTION).matches
    const el = box.current
    const S = { x: 0, y: 0, tx: 0, ty: 0, s: 0.7, o: 0, show: 0, mode: null, dismissed: null, first: true }
    const off = whileVisible(el.closest('section'), {
      frame(dt) {
        const k = motion ? 1 - (1 - 0.16) ** (dt * 60) : 1
        const ka = motion ? 1 - (1 - 0.2) ** (dt * 60) : 1
        if (S.first) ((S.x = S.tx), (S.y = S.ty), (S.first = false))
        S.x += (S.tx - S.x) * k
        S.y += (S.ty - S.y) * k
        S.o += (S.show - S.o) * ka
        S.s = 0.7 + 0.3 * S.o
        const tilt = S.mode === 'hover' && motion ? Math.max(-14, Math.min(14, (S.tx - S.x) * 0.25)) : 0
        el.style.transform = `translate(${S.x - 160}px, ${S.y}px) rotate(${tilt}deg) scale(${S.s})`
        el.style.opacity = S.o
      },
    })
    const project = (t) => t?.closest?.('[data-project]')
    const onMove = (e) => {
      if (e.pointerType !== 'mouse') return
      const a = project(e.target)
      S.tx = e.clientX
      S.ty = e.clientY
      if (a) {
        if (S.mode !== 'hover') S.first = S.o < 0.05
        S.mode = 'hover'
        S.show = 1
        setSlug(a.dataset.project)
        setStill(!motion)
      } else if (S.mode === 'hover') S.show = 0
    }
    // Keyboard: place the still card beside the project, over the other column, never over the focused link.
    const place = (link) => {
      const card = project(link).getBoundingClientRect(), l = link.getBoundingClientRect()
      const right = card.left + card.width / 2 < innerWidth / 2
      const x = right ? card.right + 80 + 160 : card.left - 80 - 160
      const y = Math.max(card.top, 16) - 48
      const r = { left: x - 160, right: x + 160, top: y + 48, bottom: y + 248 }
      const clash = r.left < l.right && r.right > l.left && r.top < l.bottom && r.bottom > l.top
      return clash || r.top < 16 || r.bottom > innerHeight || r.left < 0 || r.right > innerWidth ? null : { x, y }
    }
    const onFocus = (e) => {
      const a = project(e.target)
      if (!a || !e.target.matches(':focus-visible')) return
      if (S.dismissed && S.dismissed !== a) S.dismissed = null
      const at = !S.dismissed && place(e.target)
      S.mode = 'key'
      S.show = at ? 1 : 0
      if (at) (S.tx = at.x), (S.ty = at.y), (S.first = true)
      setSlug(a.dataset.project)
      setStill(true)
    }
    const onBlur = (e) => !project(e.relatedTarget) && S.mode === 'key' && (S.show = 0)
    const onKey = (e) => {
      if (e.key !== 'Escape' || S.mode !== 'key' || !S.show) return
      S.dismissed = project(document.activeElement)
      S.show = 0
    }
    const onScroll = () => S.mode === 'key' && S.show && project(document.activeElement) && onFocus({ target: document.activeElement })
    addEventListener('pointermove', onMove, { passive: true })
    addEventListener('focusin', onFocus)
    addEventListener('focusout', onBlur)
    addEventListener('keydown', onKey)
    addEventListener('scroll', onScroll, { passive: true })
    return () => {
      off()
      removeEventListener('pointermove', onMove)
      removeEventListener('focusin', onFocus)
      removeEventListener('focusout', onBlur)
      removeEventListener('keydown', onKey)
      removeEventListener('scroll', onScroll)
      el.style.opacity = 0
    }
  }), [])

  const p = projects.find((x) => x.slug === slug)
  return (
    <div ref={box} aria-hidden="true" className="proj-hang pointer-events-none fixed top-0 left-0 z-40 w-[320px] origin-top opacity-0">
      <span className="mx-auto block size-3.5 rounded-full border-[1.5px] border-ink bg-paper" />
      <span className="mx-auto -mt-px block h-[34px] w-[1.5px] bg-ink" />
      <div className="h-[200px] overflow-hidden rounded-[14px] border-[3px] border-ink bg-paper shadow-[0_22px_26px_-14px_rgba(31,22,18,0.45)]">
        {p && (p.img ? (
          p.preview && !still
            ? <img src={p.preview} alt="" className="size-full object-cover object-top" />
            : <Shot p={p} className="size-full object-cover object-top" />
        ) : <LitGitDiagram className="size-full" />)}
      </div>
    </div>
  )
}
