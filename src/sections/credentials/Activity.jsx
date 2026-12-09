import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import saved from '../../data/stats.json' with { type: 'json' }
import { counters, statsSentence, difficulty, updatedAt, formatDate } from '../../data/stats.js'
import { calendarWeeks, activityLayout } from '../../data/derive.js'
import { contact } from '../../data/projects.js'
import { Arrow } from '../../components/ui.jsx'
import { MOTION, entrance } from '../../motion/gsap.js'
import { subscribe } from '../../motion/scheduler.js'
import { flapSequence } from '../../motion/physics/flap.js'
import { mulberry32 } from '../../motion/physics/rng.js'
import '../../styles/activity.css'

const PROVIDERS = [
  { name: 'GitHub', what: 'daily contributions', tone: 'gh', key: 'var(--color-ink)' },
  { name: 'LeetCode', what: 'daily submissions', tone: 'lc', key: 'var(--color-orange)' },
]
const DOT = { easy: 'var(--color-muted-ink)', medium: 'var(--color-orange)', hard: 'var(--color-ink)' }
// The server (and the first client render) draws the phone scroller: it never overflows, whatever the width.
const FIRST = activityLayout(0, 1)

// The Activity board (SPEC.md §5 Credentials, §5b, §5c). Everything is drawn from `stats`; a missing value closes up.
export default function Activity({ stats = saved }) {
  const tiles = counters(stats)
  const diff = difficulty(stats)
  const updated = updatedAt(stats)
  const cw = useMemo(() => calendarWeeks(stats?.github?.heat, stats?.leetcode?.heat), [stats])
  const cals = cw ? PROVIDERS.flatMap((p, i) => (cw.providers[i] ? [{ ...p, ...cw.providers[i] }] : [])) : []
  const span = cw && `${formatDate(cw.start)} – ${formatDate(cw.end)}`

  const [lay, setLay] = useState(FIRST)
  const root = useRef(null)
  const head = useRef(null)
  const layRef = useRef(lay)
  const stopSweep = useRef(null)

  // Layout from the board's own width (never the viewport), after hydration so the first render matches the server.
  useLayoutEffect(() => {
    if (!cw) return
    const fit = (W) => setLay((old) => {
      const next = activityLayout(W, cw.weeks)
      return next.labels === old.labels && next.cell === old.cell ? old : next
    })
    fit(root.current.getBoundingClientRect().width)
    const ro = new ResizeObserver(([e]) => fit(e.contentRect.width))
    ro.observe(root.current)
    return () => ro.disconnect()
  }, [cw])

  // A layout change rebuilds the grids, so a sweep in progress just completes.
  useEffect(() => {
    layRef.current = lay
    stopSweep.current?.()
  }, [lay])

  useEffect(() => entrance(head.current, () => head.current.classList.add('played')), [])

  // MOTION.md §15: once, at 30% in view. Flaps → bar → one sweep. Reduced motion / no html.js: already settled.
  useEffect(() => {
    const el = root.current
    if (!matchMedia(MOTION).matches || !document.documentElement.classList.contains('js')) return
    const timers = []
    let off = null, sc = null, onScroll = null
    const finish = () => {
      off?.()
      off = stopSweep.current = null
      sc?.removeEventListener('scroll', onScroll)
      el.querySelector('.act-line')?.classList.remove('on')
      el.classList.add('barred', 'swept')
      land(el)
    }

    const sweep = () => {
      const grids = [...el.querySelectorAll('.act-cal')]
      const line = el.querySelector('.act-line')
      const n = grids[0].children.length
      const show = (c, now) => grids.forEach((g) => g.children[c].classList.contains('on') || g.children[c].classList.add('on', ...(now ? ['now'] : [])))
      const pitch = layRef.current.cell + layRef.current.gap
      let c0 = 0, c1 = n - 1
      sc = el.querySelector('.act-sc')
      if (sc && sc.scrollWidth > sc.clientWidth) {
        // rtl scroller: scrollLeft is 0 at the latest week and negative towards the first.
        const visible = () => {
          const from = sc.scrollWidth - sc.clientWidth + sc.scrollLeft
          return [Math.max(0, Math.floor(from / pitch)), Math.min(n - 1, Math.floor((from + sc.clientWidth) / pitch))]
        }
        ;[c0, c1] = visible()
        // Panning during the sweep shows newly visible weeks at once (MOTION.md §17.5).
        onScroll = () => {
          const [a, b] = visible()
          for (let c = a; c <= b; c++) show(c, true)
        }
        sc.addEventListener('scroll', onScroll, { passive: true })
      }
      const x0 = c0 * pitch, x1 = (c1 + 1) * pitch - layRef.current.gap
      let k = c0, t = 0
      line.style.transform = `translateX(${x0}px)`
      line.classList.add('on')
      stopSweep.current = finish
      off = subscribe({
        frame(dt) {
          t += dt
          const p = Math.min(1, t / 1.4)
          const x = x0 + (x1 - x0) * (0.5 - Math.cos(Math.PI * p) / 2) // ease-in-out-sine
          line.style.transform = `translateX(${x}px)`
          while (k <= c1 && k * pitch <= x) show(k++)
          if (p === 1) finish()
        },
      })
    }

    const play = () => {
      let t = flip(el)
      if (el.querySelector('.act-bar')) {
        timers.push(setTimeout(() => el.classList.add('barred'), t + 120))
        t += 120 + 700
      } else el.classList.add('barred')
      if (el.querySelector('.act-cal')) timers.push(setTimeout(sweep, t + 100))
      else el.classList.add('swept')
    }

    const io = new IntersectionObserver(([e]) => {
      const seen = e.intersectionRatio >= 0.3 || e.intersectionRect.height >= 0.3 * (e.rootBounds?.height ?? innerHeight)
      if (seen) (io.disconnect(), play())
      else if (!e.isIntersecting && e.boundingClientRect.top < 0) (io.disconnect(), finish()) // already scrolled past
    }, { threshold: [0, 0.1, 0.2, 0.3] })
    io.observe(el)
    return () => {
      io.disconnect()
      land(el)
      timers.forEach(clearTimeout)
      off?.()
      sc?.removeEventListener('scroll', onScroll)
      stopSweep.current = null
    }
  }, [])

  const legend = (p, br) => (
    <div>
      <p className="text-[15px] leading-snug font-extrabold">
        {!br && <span aria-hidden="true" className="mr-[7px] inline-block size-2.5 rounded-[3px]" style={{ background: p.key }} />}
        {p.name}
      </p>
      <p className="mt-0.5 text-[12px] leading-snug text-muted-paper">
        {p.what}{br ? <br /> : ' · '}<b className="font-bold text-ink">{p.active}</b> active days, {span}
      </p>
    </div>
  )
  const grid = (p) => (
    <div aria-hidden="true" className={`act-cal ${p.tone}`}>
      {p.columns.map((col, c) => (
        <span key={c} className="wk">
          {col.map((l, r) => <i key={r} className={l == null ? undefined : `l${l}`} />)}
        </span>
      ))}
    </div>
  )
  const months = cw && (
    <div aria-hidden="true" className="act-months">
      {cw.months.map((m) => <span key={m.col} style={{ '--col': m.col }}>{m.label}</span>)}
    </div>
  )
  const vars = { '--c': `${lay.cell}px`, '--g': `${lay.gap}px` }

  return (
    <div ref={root} className="act">
      <div ref={head} className="relative flex items-baseline justify-between gap-4 pb-3">
        <h3 className="rv-up text-[17px] font-extrabold" style={{ '--delay': '0ms' }}>Activity</h3>
        {updated && <p className="rv-up text-[13px] text-muted-paper" style={{ '--delay': '120ms' }}>Updated {updated}</p>}
        <span aria-hidden="true" className="rv-rule absolute inset-x-0 bottom-0 h-[1.5px] bg-ink" />
      </div>

      {tiles.length > 0 && <p className="sr-only">{statsSentence(stats)}</p>}
      {tiles.length > 0 && (
        <div aria-hidden="true" className="grid grid-cols-2 gap-x-5 md:grid-cols-3 lg:gap-x-12">
          {tiles.map((t, k) => (
            <div key={t.key} className="border-b border-rule-paper pt-4 pb-3.5 lg:flex lg:h-[84px] lg:items-center lg:justify-between lg:gap-4 lg:py-0">
              <p className="lab min-h-8 leading-[1.45] text-muted-paper lg:min-h-0 lg:max-w-[150px]">{t.label}</p>
              <span className="mt-2 flex gap-[3px] lg:mt-0 lg:gap-1">
                {String(t.value).split('').map((d, i) => (
                  <span key={i} data-flap={d} data-k={k} data-i={i} className="flap h-[38px] w-[26px] text-[23px] font-black text-paper tabular-nums lg:h-[50px] lg:w-[34px] lg:text-[32px]">
                    <span className="half top"><span className="g">{d}</span></span>
                    <span className="half bot"><span className="g">{d}</span></span>
                    <span className="absolute inset-x-0 top-1/2 h-px bg-rule-ink" />
                  </span>
                ))}
              </span>
            </div>
          ))}
        </div>
      )}

      {diff && (
        <div className="mt-6 lg:mt-8">
          <p className="text-[15px]">LeetCode by difficulty, almost all in C++ · <Arrow href={contact.leetcode}>Profile</Arrow></p>
          {diff.bar && (
            <div aria-hidden="true" className="act-bar mt-1 flex h-3 gap-[2px] overflow-hidden rounded-[6px] bg-[#e6e0d7]">
              {Object.entries(diff.bar).map(([k, v]) => v > 0 && <span key={k} className="basis-0" style={{ flexGrow: v, background: DOT[k] }} />)}
            </div>
          )}
          <p className="mt-3 flex flex-wrap gap-x-[22px] gap-y-1.5 text-[14px]">
            {diff.legend.map((d) => (
              <span key={d.key} className="inline-flex items-center gap-2">
                <span aria-hidden="true" className="size-2.5 rounded-full" style={{ background: DOT[d.key] }} />
                <span className="text-muted-paper">{d.label}</span> <b className="font-extrabold">{d.value}</b>
              </span>
            ))}
          </p>
        </div>
      )}

      {cals.length > 0 && (
        <div className="mt-7 lg:mt-12" data-layout={lay.labels}>
          {lay.labels === 'left' && (
            <div className="act-cals relative grid grid-cols-[120px_auto] gap-x-6" style={vars}>
              <div />
              {months}
              {cals.map((p, i) => [
                <div key={`l${i}`} className={i ? 'mt-5' : 'mt-2'}>{legend(p, true)}</div>,
                <div key={`c${i}`} className={i ? 'mt-5' : 'mt-2'}>{grid(p)}</div>,
              ])}
              <span aria-hidden="true" className="act-line" style={{ '--x0': '144px' }} />
            </div>
          )}
          {lay.labels === 'above' && (
            <div className="act-cals relative" style={vars}>
              {months}
              {cals.map((p, i) => (
                <div key={i} className="mt-[18px]">
                  {legend(p)}
                  <div className="mt-2">{grid(p)}</div>
                </div>
              ))}
              <span aria-hidden="true" className="act-line" />
            </div>
          )}
          {lay.labels === 'scroll' && (
            <div className="act-cals" style={vars}>
              <div className="flex flex-col gap-3.5">{cals.map((p, i) => <div key={i}>{legend(p)}</div>)}</div>
              <div className="act-sc mt-3" tabIndex={0} role="group" aria-label="Activity calendars, scroll sideways for the whole year" onKeyDown={homeEnd}>
                <div aria-hidden="true">
                  {months}
                  {cals.map((p, i) => <div key={i} className={i ? 'mt-2.5' : 'mt-1'}>{grid(p)}</div>)}
                  <span className="act-line" />
                </div>
              </div>
              <p aria-hidden="true" className="mt-1.5 flex justify-between text-[12px] text-muted-paper">
                <span>‹ Swipe for the whole year</span><span>Latest week →</span>
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

// Browsers send Home / End to the page, not a sideways scroller: jump to the first / latest week (rtl: 0 is the latest).
function homeEnd(e) {
  if (e.key !== 'Home' && e.key !== 'End') return
  e.preventDefault()
  const sc = e.currentTarget
  sc.scrollLeft = e.key === 'End' ? 0 : -(sc.scrollWidth - sc.clientWidth)
}

// Split-flap (MOTION.md §12): each digit flips through a short seeded sequence, 70 ms a flip, and lands on its
// real value (0 included). The top half folds down in the first half of a flip, the bottom half in the second.
// Returns when the last digit lands (ms).
function flip(el) {
  const rnd = mulberry32(12)
  let end = 0
  el.querySelectorAll('[data-flap]').forEach((tile) => {
    const seq = flapSequence(Number(tile.dataset.flap), { counterIndex: Number(tile.dataset.k), digitIndex: Number(tile.dataset.i), rnd })
    end = Math.max(end, (seq.length - 1) * 70)
    const [top, bot] = tile.querySelectorAll('.g')
    const topHalf = tile.querySelector('.top'), botHalf = tile.querySelector('.bot')
    let n = 0
    delete tile.dataset.landed
    const next = () => {
      if (n >= seq.length - 1 || tile.dataset.landed) return
      const cur = seq[n], nxt = seq[++n]
      top.textContent = cur
      bot.textContent = cur
      topHalf.animate([{ transform: 'rotateX(0)' }, { transform: 'rotateX(-90deg)' }], { duration: 35, fill: 'forwards' }).onfinish = () => {
        if (tile.dataset.landed) return
        top.textContent = nxt
        bot.textContent = nxt
        topHalf.getAnimations().forEach((a) => a.cancel())
        botHalf.animate([{ transform: 'rotateX(90deg)' }, { transform: 'rotateX(0)' }], { duration: 35 }).onfinish = next
      }
    }
    next()
  })
  return end
}

// Every digit shows its real value whatever interrupts the flips (a hidden tab, an early finish, unmount):
// a stopped chain must never leave a seeded in-between digit on screen.
function land(el) {
  el.querySelectorAll('[data-flap]').forEach((tile) => {
    tile.dataset.landed = '1'
    tile.querySelectorAll('.top, .bot').forEach((h) => h.getAnimations().forEach((a) => a.cancel()))
    tile.querySelectorAll('.g').forEach((g) => (g.textContent = tile.dataset.flap))
  })
}
