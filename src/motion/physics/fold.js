// The calendar corner peek (MOTION.md §16.2). Page coordinates: px, origin top-left, y down; 292 × 214.

export const PAGE = { W: 292, H: 214 }
export const PEEK = { k: 380, c: 16.4, rest: 30, reach: 130, extra: 84 }
export const FOLD_S = 0.28, LIFT_S = 0.56

// How far the corner lifts: 0 off the calendar, 30 on it, up to 114 within `reach` of the bottom-left corner.
export function peekTarget(inside, d = Infinity) {
  if (!inside) return 0
  return d < PEEK.reach ? PEEK.rest + (1 - d / PEEK.reach) * PEEK.extra : PEEK.rest
}

// p = { s, v }: one semi-implicit Euler step of s'' = 380·(target − s) − 16.4·s'.
export function stepPeek(p, target, h) {
  p.v += (PEEK.k * (target - p.s) - PEEK.c * p.v) * h
  p.s += p.v * h
  return p
}

// Sutherland–Hodgman against one half-plane: keeps points with f(q) ≥ 0.
function clipHalf(pts, f) {
  const out = []
  pts.forEach((a, i) => {
    const b = pts[(i + 1) % pts.length], fa = f(a), fb = f(b)
    if (fa >= 0) out.push(a)
    if ((fa >= 0) !== (fb >= 0)) { const t = fa / (fa - fb); out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]) }
  })
  return out
}

const area = (pts) => Math.abs(pts.reduce((a, p, i) => { const q = pts[(i + 1) % pts.length]; return a + p[0] * q[1] - q[0] * p[1] }, 0)) / 2

// Fold along the line n·p = c (n a unit normal pointing into the folded part). Returns the page's visible
// polygon (its clip-path) and the flap: the cut piece mirrored over the line. flap is [] when nothing is cut.
export function foldPolygons(n, c, { W, H } = PAGE) {
  const rect = [[0, 0], [W, 0], [W, H], [0, H]], dot = (q) => q[0] * n[0] + q[1] * n[1]
  const cut = clipHalf(rect, (q) => dot(q) - c)
  if (area(cut) < 1e-6) return { visible: rect, flap: [] } // a line touching only the edge cuts nothing
  const flap = cut.map((q) => { const k = 2 * (dot(q) - c); return [q[0] - k * n[0], q[1] - k * n[1]] })
  return { visible: clipHalf(rect, (q) => c - dot(q)), flap }
}

// Hover: a 45° line s px along each edge from the bottom-left corner.
export const hoverLine = (s, H = PAGE.H) => ({ n: [-Math.SQRT1_2, Math.SQRT1_2], c: (H - s) * Math.SQRT1_2 })

// Click, phase 1 (u 0 → 1 over 280 ms): the line turns 45° → level while its midpoint moves from
// (s0/2, H − s0/2) to the page centre. flat (0 → 1 over the last 45%) evens the flap shading out.
export function clickFoldLine(s0, u, { W, H } = PAGE) {
  const e = u * u * (1.6 - 0.6 * u), a = Math.PI * (0.75 - 0.25 * e), n = [Math.cos(a), Math.sin(a)]
  const P = [s0 / 2 + (W / 2 - s0 / 2) * e, H - s0 / 2 + (H / 2 - (H - s0 / 2)) * e]
  return { n, c: n[0] * P[0] + n[1] * P[1], flat: Math.max(0, (e - 0.55) / 0.45) }
}

// Click, phase 2 (u 0 → 1 over 560 ms): the folded page lifts over the binding as the §16.1 leaf.
export function liftAngles(u) {
  const e = 1 - (1 - u) ** 2.4
  return { top: 196 * e, lower: 179 - 34 * e, fade: Math.max(0, Math.min(1, 1 - (u - 0.8) / 0.15)) }
}
