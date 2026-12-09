// One note, one page (MOTION.md §16.1, §17.4): the page queue shared by the desktop calendar and the phone strip.
// Times in seconds. A flip is never interrupted; when it ends the queue checks again and walks one page at a time.

export const DESKTOP = { normal: 0.68, fast: 0.3 }
export const COMPACT = { normal: 0.36, fast: 0.2 }

// last = index of the final page (NOTE), which never wraps.
export function createFlipQueue({ normal, fast, last }) {
  let events = []
  const clamp = (i) => Math.max(0, Math.min(last, i))
  const q = {
    shown: 0, target: 0, flip: null, reserved: null,

    setTarget(i) {
      if (q.reserved != null) return // scroll positions passed during a Next-note scroll don't retarget
      q.target = clamp(i); pump()
    },
    // Next note: reserve one page past the reservation (or the target) and turn it now if idle.
    // duration overrides that turn's length (the corner peek's fold and lift).
    reserve(duration) {
      const dest = Math.min(last, (q.reserved ?? q.target) + 1)
      q.reserved = dest; q.target = dest; pump(duration)
      return dest
    },
    // Scrolling has been still for 150 ms: the target becomes the note actually on the reading line.
    endReservation(active) { q.reserved = null; q.setTarget(active) },

    // Returns [{ type: 'start' | 'end', flip }] since the last call, in order.
    advance(dt) {
      while (q.flip && dt > 0) {
        const f = q.flip, left = f.duration - f.t
        if (dt < left) { f.t += dt; dt = 0; break }
        f.t = f.duration; dt -= left
        q.flip = null; q.shown = f.to
        events.push({ type: 'end', flip: f })
        pump()
      }
      const out = events; events = []
      return out
    },

    // First measure, or a live switch to reduced motion: drop everything in flight and show `active` directly.
    cancelAll(active) {
      q.flip = null; q.reserved = null; events = []
      q.shown = q.target = clamp(active)
      return q.shown
    },
  }
  q.enter = q.cancelAll

  function pump(duration) {
    if (q.flip || q.shown === q.target) return
    const dir = q.target > q.shown ? 1 : -1
    const d = duration ?? (Math.abs(q.target - q.shown) > 1 ? fast : normal)
    q.flip = { from: q.shown, to: q.shown + dir, dir, duration: d, t: 0 }
    events.push({ type: 'start', flip: q.flip })
  }
  return q
}
