// Hero → About hand-off (MOTION.md §17.1). The portrait never waits on a hero that has stopped getting frames:
// the deadline is wall-clock, owned here, and checked again when a hidden tab comes back.

export const SETTLE_MS = 600

// Pure: hero is a snapshot { visible, static, paused, holding, reduced } or null (absent).
export function decide(hero, at) {
  if (!hero || !hero.visible || hero.static || hero.paused || hero.holding || hero.reduced) return { action: 'release-now' }
  return { action: 'settle', deadline: at + SETTLE_MS }
}

const hidden = () => typeof document !== 'undefined' && document.hidden

// The hero registers { visible(), static, paused, holding, reduced, settle(onDone) }. settle glides to Layer A
// (not a Pause); this module never touches the hero's Pause state.
export function createHandoff({ now = () => performance.now() } = {}) {
  let hero = null
  let decision = null
  let released = false
  let timer = 0
  const fns = new Set()

  function release() {
    if (released) return
    released = true
    clearTimeout(timer)
    if (typeof document !== 'undefined') document.removeEventListener('visibilitychange', check)
    for (const fn of fns) fn()
    fns.clear()
  }

  // Timers run late (background tabs) or while hidden: release only once visible and past the deadline.
  function check() {
    if (released || !decision) return
    const left = decision.deadline - now()
    if (left > 0) timer = setTimeout(check, left)
    else if (!hidden()) release()
  }

  return {
    register(h) {
      hero = h
      return () => { if (hero === h) hero = null }
    },
    // From either trigger (About 30% in view, or hero under 40%); only the first counts.
    request(reason) {
      if (decision) return null
      const h = hero
      decision = { reason, ...decide(h && { ...h, visible: h.visible() }, now()) }
      if (decision.action === 'release-now') release()
      else {
        if (typeof document !== 'undefined') document.addEventListener('visibilitychange', check)
        timer = setTimeout(check, SETTLE_MS)
        h.settle(release) // a stale completion after the deadline is a no-op
      }
      return decision
    },
    // Fires exactly once; a late subscriber after release is called at once.
    onRelease(fn) {
      if (released) fn()
      else fns.add(fn)
      return () => fns.delete(fn)
    },
    get released() { return released },
    dispose() {
      clearTimeout(timer)
      fns.clear()
      if (typeof document !== 'undefined') document.removeEventListener('visibilitychange', check)
    },
  }
}
