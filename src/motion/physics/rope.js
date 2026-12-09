// Verlet rope (MOTION.md §2, §3): n segments, both ends pinned, constraints only pull so it hangs slack.
// Hero: { n: 24, length: 600·s, g: 2225·s, damping: 0.985, iterations: 24 }.
// Portrait: { n: 14, length: 98·s, g: 1500·s, damping: 0.982, iterations: 16 }.

// Points on the straight line a → b.
export function createRope(n, a, b) {
  return Array.from({ length: n + 1 }, (_, i) => {
    const x = a.x + ((b.x - a.x) * i) / n, y = a.y + ((b.y - a.y) * i) / n
    return { x, y, px: x, py: y }
  })
}

// Pin both ends, then pull every over-long segment back to rest length (never push).
export function relax(pts, a, b, seg, iterations) {
  const n = pts.length - 1
  for (let it = 0; it < iterations; it++) {
    pts[0].x = a.x; pts[0].y = a.y; pts[n].x = b.x; pts[n].y = b.y
    for (let i = 0; i < n; i++) {
      const A = pts[i], B = pts[i + 1], dx = B.x - A.x, dy = B.y - A.y, d = Math.hypot(dx, dy) || 1e-4
      if (d <= seg) continue
      const f = (d - seg) / d / 2
      if (i > 0) { A.x += dx * f; A.y += dy * f }
      if (i + 1 < n) { B.x -= dx * f; B.y -= dy * f }
    }
  }
  pts[0].x = a.x; pts[0].y = a.y; pts[n].x = b.x; pts[n].y = b.y
  return pts
}

// One verlet step. The boards' damping is per 1/120 s substep, so it is rescaled to dt.
export function stepRope(pts, dt, a, b, { length, g, damping, iterations }) {
  const n = pts.length - 1, keep = Math.pow(damping, dt * 120)
  for (let i = 1; i < n; i++) {
    const p = pts[i], vx = (p.x - p.px) * keep, vy = (p.y - p.py) * keep
    p.px = p.x; p.py = p.y; p.x += vx; p.y += vy + g * dt * dt
  }
  return relax(pts, a, b, length / n, iterations)
}

// Pre-warm: let a freshly created rope sag before it is shown (the boards' 90 frames at 60 Hz = 1.5 s).
export function prewarm(pts, a, b, opts, seconds = 1.5, dt = 1 / 240) {
  for (let t = 0; t < seconds; t += dt) stepRope(pts, dt, a, b, opts)
  return pts
}
