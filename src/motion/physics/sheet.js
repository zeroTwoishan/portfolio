// Contact: the message sheet tears off the pad (MOTION.md §16.5). Viewport coordinates, y down.
// 15 points along the torn top edge, Verlet at 1/240 s of simulation time; the UI draws the strips.
// Reference sheet 600 px; s = width / 600 scales lengths, g, draft and snap (× s), kn, kt, turning coefficient (÷ s).

export const STEP = 1 / 240
export const SPEED = 1.1 // simulation time runs at 1.1× real time
export const N = 14
const TUG = 0.14, TEAR = 0.5, END = 2.6, FADE = 2.2

// x, y: the sheet's top-left corner when the tear starts; height is only carried for the UI.
export function createSheet({ width = 600, x = 0, y = 0, height = 0, scale = width / 600 } = {}) {
  const L = width / N, P = []
  for (let i = 0; i <= N; i++) P.push({ x: x + i * L, y, px: x + i * L, py: y, pin: true })
  return { P, L, s: scale, y0: y, height, n: 0, t: 0, released: false, relT: 0, acc: 0 }
}

// Advance by real seconds (capped per frame by the scheduler): simulation time is 1.1× and stepped at 1/240 s.
export function advance(S, realDt) {
  S.acc += realDt * SPEED
  while (S.acc >= STEP) { S.acc -= STEP; step(S) }
  return S
}

// One fixed step of simulation time: tug → tear → release → free fall.
export function step(S, h = STEP) {
  const P = S.P, s = S.s
  S.t = ++S.n * h
  if (S.t < TUG) {
    const e = 1 - (1 - S.t / TUG) ** 3
    for (const p of P) p.y = p.py = S.y0 + 4 * s * e
    return S
  }
  if (!S.released) {
    const prog = Math.min(1, (S.t - TUG) / TEAR)
    P.forEach((p, k) => { if (prog * (N + 1) > k) p.pin = false })
    if (prog >= 1) {
      S.released = true; S.relT = S.t
      // the last snap dips the right edge: +45·f right, +150·f down (px/s), as a Verlet velocity impulse
      for (let i = N - 3; i <= N; i++) { const f = (i - N + 4) / 4; P[i].px -= 45 * s * f * h; P[i].py -= 150 * s * f * h }
    }
  }
  physics(S, h, S.released ? S.t - S.relT : -1)
  return S
}

function physics(S, h, tr) {
  const P = S.P, s = S.s, g = 2000 * s, kt = 0.0016 / s, ramp = tr >= 0 ? Math.min(1, tr / 0.25) : 0
  const kn0 = (0.006 + 0.044 * ramp) / s, km = tr >= 0 ? 0.04 / s : 0
  const kb = 0.01 + 0.59 * ramp, kb3 = 0.3 * ramp, air = tr >= 0 ? 900 * s * Math.min(1, tr / 0.5) : 0
  let cx = 0, cy = 0, Vx = 0, Vy = 0
  for (const p of P) { cx += p.x; cy += p.y; Vx += (p.x - p.px) / h - air; Vy += (p.y - p.py) / h }
  cx /= N + 1; cy /= N + 1; Vx /= N + 1; Vy /= N + 1
  const Vl = Math.hypot(Vx, Vy) || 1, ux = Vx / Vl, uy = Vy / Vl, half = S.L * N / 2
  let Tx = P[N].x - P[0].x, Ty = P[N].y - P[0].y; const Tl = Math.hypot(Tx, Ty) || 1; Tx /= Tl; Ty /= Tl
  const Nx = -Ty, Ny = Tx, munk = km * (Vx * Tx + Vy * Ty) * (Vx * Nx + Vy * Ny)
  for (let k = 0; k <= N; k++) {
    const p = P[k]; if (p.pin) { p.px = p.x; p.py = p.y; continue }
    const a = P[Math.max(0, k - 1)], b = P[Math.min(N, k + 1)]
    let tx = b.x - a.x, ty = b.y - a.y; const tl = Math.hypot(tx, ty) || 1; tx /= tl; ty /= tl
    const nx = -ty, ny = tx, vx = (p.x - p.px) / h - air, vy = (p.y - p.py) / h
    const vn = vx * nx + vy * ny, vt = vx * tx + vy * ty
    // the edge leading into the airflow is pushed harder
    const lead = Math.max(-1, Math.min(1, ((p.x - cx) * ux + (p.y - cy) * uy) / half)), kn = kn0 * (1 + 0.6 * lead)
    let ax = -kn * vn * Math.abs(vn) * nx - kt * vt * Math.abs(vt) * tx
    let ay = g - kn * vn * Math.abs(vn) * ny - kt * vt * Math.abs(vt) * ty
    if (S.released) { const r = ((p.x - cx) * Tx + (p.y - cy) * Ty) / half; ax -= munk * r * Nx; ay -= munk * r * Ny }
    const x = p.x + (p.x - p.px) * 0.9995 + ax * h * h, y = p.y + (p.y - p.py) * 0.9995 + ay * h * h
    p.px = p.x; p.py = p.y; p.x = x; p.y = y
  }
  // stiff < 1: a bending link that resists folding only, never stretching
  const fix = (a, b, rest, stiff) => {
    const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1e-6
    if (stiff < 1 && d > rest) return
    const wa = a.pin ? 0 : 1, wb = b.pin ? 0 : 1, ws = wa + wb; if (!ws) return
    const diff = (d - rest) / d * stiff
    a.x += dx * diff * wa / ws; a.y += dy * diff * wa / ws; b.x -= dx * diff * wb / ws; b.y -= dy * diff * wb / ws
  }
  for (let it = 0; it < 12; it++) {
    for (let k = 0; k < N; k++) fix(P[k], P[k + 1], S.L, 1)
    for (let k = 0; k + 2 <= N; k++) fix(P[k], P[k + 2], 2 * S.L, kb)
    if (kb3) for (let k = 0; k + 3 <= N; k++) fix(P[k], P[k + 3], 3 * S.L, kb3)
  }
}

// Unit normals at the 15 top points (segment normals averaged at shared points), pointing down the sheet.
export function normals(S) {
  const P = S.P, seg = []
  for (let k = 0; k < N; k++) { const dx = P[k + 1].x - P[k].x, dy = P[k + 1].y - P[k].y, l = Math.hypot(dx, dy) || 1; seg.push([-dy / l, dx / l]) }
  return P.map((_, k) => {
    const a = seg[Math.max(0, k - 1)], b = seg[Math.min(N - 1, k)], x = a[0] + b[0], y = a[1] + b[1], l = Math.hypot(x, y) || 1
    return { x: x / l, y: y / l }
  })
}

export const centre = (S) => ({ x: S.P.reduce((a, p) => a + p.x, 0) / (N + 1), y: S.P.reduce((a, p) => a + p.y, 0) / (N + 1) })
// Chord angle first → last point in degrees; positive = right side lower.
export const tiltDeg = (S) => Math.atan2(S.P[N].y - S.P[0].y, S.P[N].x - S.P[0].x) * 180 / Math.PI
const sinceRelease = (S) => (S.released ? S.t - S.relT : -1)
// Layer opacity: fades from 2.2 s to 2.6 s after release.
export const opacity = (S) => Math.max(0, Math.min(1, 1 - (sinceRelease(S) - FADE) / (END - FADE)))
// Remove the layer when every point is past the viewport's right or bottom edge, or 2.6 s after release.
export const isDone = (S, vw, vh) => sinceRelease(S) >= END || S.P.every((p) => p.x > vw || p.y > vh)
