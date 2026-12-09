// Skills pile (MOTION.md §7), incremental port of reference/tools/pile.mjs. Fixed 1/240 s internal step; drag and
// floor friction are per-second rates. Physical boxes are axis-aligned and never rotate; the tilt is drawn only.
import { mulberry32 } from './rng.js'

export const STEP = 1 / 240
const TOL = 0.5
const SPS = 240 // steps per second
const drag = Math.pow(0.995, 180 * STEP), floorFriction = Math.pow(0.86, 180 * STEP)

export function createPile({ W, H, widths, chipH = 42, seed = 3 }) {
  const rnd = mulberry32(seed)
  const chips = widths.map((w, i) => {
    const slot = ((i * 7) % 6) / 6
    return { w, h: chipH, x: 8 + slot * (W - 16 - w) + rnd() * 40, y: -50 - i * 34 * (chipH / 42), vx: rnd() * 80 - 40, vy: 0, tilt: rnd() * 6 - 3 }
  })
  return { W, H, chipH, chips, acc: 0, n: 0, mark: null, asleep: false }
}

function tick(p) {
  const { W, chips: sk } = p, F = p.H - p.chipH, h = STEP
  for (const c of sk) {
    c.vy += 1900 * h; c.x += c.vx * h; c.y += c.vy * h; c.vx *= drag
    if (c.x < 0) { c.x = 0; c.vx *= -0.3 }
    if (c.x + c.w > W) { c.x = W - c.w; c.vx *= -0.3 }
    if (c.y > F) { c.y = F; if (c.vy > 0) c.vy *= c.vy > 120 ? -0.22 : 0; c.vx *= floorFriction }
  }
  for (let it = 0; it < 4; it++) {
    for (let i = 0; i < sk.length; i++) for (let j = i + 1; j < sk.length; j++) {
      const a = sk[i], b = sk[j]
      const ox = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)
      const oy = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y)
      if (ox <= 0 || oy <= 0) continue
      if (oy < ox) {
        const up = a.y < b.y ? a : b, dn = up === a ? b : a, fl = dn.y >= F - TOL
        up.y -= fl ? oy : oy / 2; if (!fl) dn.y += oy / 2
        if (up.vy > dn.vy) { const m = (up.vy + dn.vy) / 2; up.vy = Math.min(m, 0) * 0.2; dn.vy = m }
        up.vx += (dn.vx - up.vx) * 0.15
        if (ox < up.w * 0.5) up.vx += (up.x + up.w / 2 < dn.x + dn.w / 2 ? -1 : 1) * 40 // ledge rule: no towers
      } else {
        const l = a.x < b.x ? a : b, r = l === a ? b : a
        l.x -= ox / 2; r.x += ox / 2
        if (l.vx > r.vx) { const m = (l.vx + r.vx) / 2; l.vx = m * 0.5; r.vx = m * 0.5 }
      }
    }
    for (const c of sk) { if (c.y > F) c.y = F; if (c.x < 0) c.x = 0; if (c.x + c.w > W) c.x = W - c.w }
  }
  // Sleep by displacement every 0.5 s (resting stacks jitter a few px/s), or at 6 s simulated since waking.
  p.n++
  if (p.n % (SPS / 2) === 0) {
    const moved = p.mark ? Math.max(...sk.map((c, i) => Math.hypot(c.x - p.mark[i][0], c.y - p.mark[i][1]))) : Infinity
    p.mark = sk.map((c) => [c.x, c.y])
    if (moved < 1.5) p.asleep = true
  }
  if (p.n * h >= 6) p.asleep = true
}

// Advance by a frame's dt (the scheduler caps it at 0.05 s). Does nothing once asleep.
export function stepPile(p, dt) {
  p.acc += dt * SPS
  while (p.acc >= 1 - 1e-9 && !p.asleep) { p.acc -= 1; tick(p) }
  if (p.asleep) p.acc = 0
  return p
}

export const asleep = (p) => p.asleep
const wake = (p) => { p.asleep = false; p.n = 0; p.mark = null; p.acc = 0 }

// Pointer at (x, y) moving at (vx, vy) px/s, container coordinates. Returns true if it hit a chip.
export function shove(p, x, y, vx, vy) {
  if (Math.hypot(vx, vy) <= 60) return false
  const cl = (v) => Math.max(-900, Math.min(900, v))
  let hit = false
  for (const c of p.chips) if (x > c.x - 4 && x < c.x + c.w + 4 && y > c.y - 4 && y < c.y + c.h + 4) {
    c.vx = cl(vx * 0.7); c.vy = Math.min(c.vy, cl(vy * 0.7) - 160); hit = true
  }
  if (hit) wake(p)
  return hit
}

export function hop(p, i) { p.chips[i].vy = -500; wake(p) }

// New container width after settling: clamp inside, wake, settle again (no re-drop).
export function resizePile(p, W) {
  if (Math.abs(W - p.W) <= 1) return p
  p.W = W
  for (const c of p.chips) c.x = Math.max(0, Math.min(W - c.w, c.x))
  wake(p)
  return p
}

export const rows = (p) => (p.H - Math.min(...p.chips.map((c) => c.y))) / p.chipH
export const visualRotation = (c) => Math.max(-12, Math.min(12, c.vx * 0.03 + c.tilt))

// Wrapped list (< 1024 px), as CSS flex-wrap lays it out with `gap` both ways.
export function wrapSlots(widths, W, chipH = 36, gap = 10) {
  let x = 0, y = 0
  const chips = widths.map((w) => {
    if (x > 0 && x + w > W) { x = 0; y += chipH + gap }
    const slot = { x, y, w }
    x += w + gap
    return slot
  })
  return { rows: y / (chipH + gap) + 1, height: y + chipH, chips }
}
