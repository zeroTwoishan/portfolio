import { gsap } from 'gsap'
import { SplitText } from 'gsap/SplitText'

// GSAP is only for simple tweens (MOTION.md §0.7); springs and physics are hand-written in physics/.
gsap.registerPlugin(SplitText)

export const MOTION = '(prefers-reduced-motion: no-preference)'

// One-shot reveals: run `play` the first time `el` enters the lower part of the viewport, or right away if it is
// already above it (a deep link or restored scroll). An IntersectionObserver reads no layout.
export function reveal(el, play, rootMargin = '0px 0px -20% 0px') {
  const io = new IntersectionObserver(([e]) => {
    if (e.isIntersecting || e.boundingClientRect.top < 0) (io.disconnect(), play())
  }, { rootMargin })
  io.observe(el)
  return () => io.disconnect()
}

// Section entrances (MOTION.md §11): only for motion-OK visitors while html.js is set; otherwise the CSS final
// state already shows. Threshold rootMargin −6% at the bottom.
export function entrance(el, play) {
  if (!matchMedia(MOTION).matches || !document.documentElement.classList.contains('js')) return
  return reveal(el, play, '0px 0px -6% 0px')
}

export { gsap, SplitText }
