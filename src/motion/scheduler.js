// The one shared animation loop (MOTION.md §0.4): fixed 1/240 s physics steps, at most 0.05 s per frame,
// paused while the tab is hidden. Effects subscribe while their section is in view (`whileVisible`).
// Subscribers: { step?(h) } runs per fixed step; { frame?(dt) } runs once per frame to write styles.
// Never read layout inside either: measure in ResizeObserver callbacks and cache.

export const STEP = 1 / 240
const subs = new Set()
let raf = 0
let last = 0
let acc = 0

function tick(now) {
  const dt = Math.min(0.05, (now - last) / 1000)
  last = now
  acc += dt
  let n = 0
  while (acc >= STEP && n < 12) {
    for (const s of subs) s.step?.(STEP)
    acc -= STEP
    n++
  }
  for (const s of subs) s.frame?.(dt)
  raf = subs.size && !document.hidden ? requestAnimationFrame(tick) : 0
}

function wake() {
  if (raf || !subs.size || document.hidden) return
  last = performance.now()
  acc = 0
  raf = requestAnimationFrame(tick)
}

if (typeof document !== 'undefined') document.addEventListener('visibilitychange', wake)

export function subscribe(sub) {
  subs.add(sub)
  wake()
  return () => subs.delete(sub)
}

// Subscribe only while `el` is (nearly) in view.
export function whileVisible(el, sub, rootMargin = '100px 0px') {
  let off = null
  const io = new IntersectionObserver(([e]) => {
    if (e.isIntersecting && !off) off = subscribe(sub)
    else if (!e.isIntersecting && off) (off(), (off = null))
  }, { rootMargin })
  io.observe(el)
  return () => (io.disconnect(), off?.())
}

export const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches
// "Compact" is one rule everywhere: under 1024 px, or a coarse pointer.
export const isCompact = () => matchMedia('(max-width: 1023.98px), (pointer: coarse)').matches
