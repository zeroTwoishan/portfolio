// Hero loader drop (MOTION.md §2): a point mass on a bungee about a pivot above the hero.
// Hero coordinates, y down. Angles in degrees, positive = tag to the right of the pivot.
// Reference frame 640 × 400; scale lengths and g by s = H/400 (k, c, angles and times stay).

const RAD = Math.PI / 180
export const STEP = 1 / 240

export const REF = { px: 320, py: -320, L: 600, g: 2225, k: 900, c: 15, startY: -90 }

// params: { px, py, L, g, k, c, startY }. Returns the state { x, y, vx, vy, t, caught }.
export function createPendulum({ startDeg = 20, ...p } = {}) {
  const P = { ...REF, ...p }
  return { x: P.px + P.L * Math.sin(startDeg * RAD), y: P.startY, vx: 0, vy: 0, t: 0, caught: false }
}

// One semi-implicit Euler step. The bungee pulls only when stretched; no tangential damping.
export function stepPendulum(s, dt, p = REF) {
  const { px, py, L, g, k = 900, c = 15 } = p
  let ax = 0, ay = g
  const dx = s.x - px, dy = s.y - py, d = Math.hypot(dx, dy)
  if (d > L) {
    const ux = dx / d, uy = dy / d, f = -k * (d - L) - c * (s.vx * ux + s.vy * uy)
    ax += f * ux; ay += f * uy
  }
  s.vx += ax * dt; s.vy += ay * dt; s.x += s.vx * dt; s.y += s.vy * dt; s.t += dt
  if (!s.caught && Math.hypot(s.x - px, s.y - py) > L) s.caught = true
  return s
}

export const angleDeg = (s, p = REF) => Math.atan2(s.x - p.px, s.y - p.py) / RAD
// Angular velocity in °/s (tangential velocity over distance).
export const angularVel = (s, p = REF) => {
  const dx = s.x - p.px, dy = s.y - p.py
  return ((s.vx * dy - s.vy * dx) / (dx * dx + dy * dy)) / RAD
}

// Put the tag on the rope circle at `deg`, at rest (Play after Pause).
export function placeAt(s, deg, p = REF) {
  s.x = p.px + p.L * Math.sin(deg * RAD); s.y = p.py + p.L * Math.cos(deg * RAD); s.vx = 0; s.vy = 0
  return s
}

// Energy per unit mass: kinetic + gravity about the pivot + the bungee's stored ½k(d − L)².
export function energy(s, p = REF) {
  const { px, py, L, g, k = 900 } = p
  const d = Math.hypot(s.x - px, s.y - py)
  return 0.5 * (s.vx * s.vx + s.vy * s.vy) - g * (s.y - py) + (d > L ? 0.5 * k * (d - L) ** 2 : 0)
}

// Simulate a drop from startDeg: the catch angle and the right extremes (local maxima of the angle after the catch).
export function dropProfile(startDeg, p = REF, { peaks = 1, maxT = 60 } = {}) {
  const s = createPendulum({ ...p, startDeg })
  let catchDeg = null, catchT = null, prevW = 0
  const right = []
  while (s.t < maxT && right.length < peaks) {
    stepPendulum(s, STEP, p)
    if (!s.caught) continue
    if (catchDeg === null) { catchDeg = angleDeg(s, p); catchT = s.t; prevW = angularVel(s, p); continue }
    const w = angularVel(s, p)
    if (prevW > 0 && w <= 0) right.push({ deg: angleDeg(s, p), t: s.t })
    prevW = w
  }
  return { catchDeg, catchT, peakDeg: right[0]?.deg, peakT: right[0]?.t, right, state: s }
}

// Bisect the start angle with the real simulator so the first right peak equals targetDeg (MOTION.md §2
// "Hitting A"). Returns the low bracket, so the first peak never exceeds the target; later right extremes only
// shrink (the bungee's damping bleeds a little energy). About 3–4 s simulated per try: cache per layout.
export function startAngleFor(targetDeg, p = REF) {
  let lo = 0.5, hi = 60
  for (let i = 0; i < 30; i++) {
    const mid = (lo + hi) / 2
    if (dropProfile(mid, p).peakDeg <= targetDeg) lo = mid; else hi = mid
  }
  return lo
}
