// About portrait (MOTION.md §3, MotionExtras board panel 1). Reference card 180 × 218, cord rest length 98.
// s = cardWidth/180: lengths, px/s and px/s² scale by s; k, c, ω, ζ, angles and times don't.
// y: the card's drop below its rest point (px, taut when > 0). th: swing (°), hg: hinge wobble on the ring (°).
// Angles follow CSS rotate(): positive turns clockwise about the ceiling point, moving the ring left.

const RAD = Math.PI / 180
const G = 2200, K = 1050, C = 15, W = 6.61, W2 = 16
export const CORD = 98
export const ROPE = { n: 14, g: 1500, damping: 0.982, iterations: 16 } // scale g and length (CORD·s) by s

export const createPortrait = ({ s = 1, rest = -5, kick = 14 } = {}) => ({
  s, rest, kick, t: 0, y: -330 * s, vy: 0, th: 0, vth: 0, hg: 0, vhg: 0,
  taut: false, tautAt: null, arm: false, travel: 0, goal: 0, tap: 1,
})

export function stepPortrait(P, h) {
  const s = P.s
  P.t += h
  const ay = G * s - (P.y > 0 ? K * P.y + C * P.vy : 0) // the rope only pulls; it goes slack on each rebound
  P.vy += ay * h; P.y += P.vy * h
  if (!P.taut && P.y > 0 && P.vy > 200 * s) {
    P.taut = true; P.tautAt = P.t
    const dv = 0.85 * P.kick * W * Math.max(0.6, Math.min(1.2, P.vy / (1200 * s)))
    P.vth += dv; P.vhg -= 0.9 * dv
  }
  if (P.taut && !P.arm && P.t > 1.3 && ((Math.abs(P.th - P.rest) < 1.2 && Math.abs(P.vth) < 8) || P.t > 2.8)) { P.arm = true; P.travel = 0 }
  if (P.arm) P.goal = Math.max(P.goal, Math.min(1, P.travel / 140))
  const target = P.rest * (1 - P.goal), z = P.arm ? 0.45 : 0.22
  const ath = P.y > -2 * s ? -W * W * (P.th - target) - 2 * z * W * P.vth : -1.5 * P.vth // restoring only while taut
  P.vth += ath * h; P.th += P.vth * h
  const ahg = -W2 * W2 * P.hg - 2 * 0.22 * W2 * P.vhg - 1.0 * ath
  P.vhg += ahg * h; P.hg += P.vhg * h
  return P
}

// Page scrolled by ds px (positive = down). Armed: counts toward the 140 px straighten. Before straightening,
// scrolling down bobs it; never an upward throw.
export function scrollPortrait(P, ds) {
  if (P.arm) P.travel += Math.abs(ds)
  if (P.taut && P.goal < 1 && ds > 0) P.vy += Math.min(160 * P.s, ds * 4)
}

// Pointer entered the card's rotated bounds with smoothed velocity (vx, vy) px/s. Enter only, not continuous.
export function hitPortrait(P, vx, vy) {
  const imp = Math.max(-90, Math.min(90, (-vx / P.s) * 0.06))
  P.vth += imp; P.vhg -= 0.7 * imp
  if (P.taut) P.vy += Math.max(-180 * P.s, Math.min(180 * P.s, vy * 0.12))
}

// Touch: a small alternating swing.
export function tapPortrait(P) { P.vth += 30 * P.tap; P.tap = -P.tap }

// Ring position relative to the ceiling point (the rope's lower end).
export function ringPos(P) {
  const d = CORD * P.s + P.y, a = P.th * RAD
  return { x: -d * Math.sin(a), y: d * Math.cos(a) }
}

// Is (mx, my), relative to the ceiling point, inside the rotated card? (Board offsets: card top 3 px below the ring.)
export function cardHit(P, mx, my) {
  const rot = (x, y, deg) => { const a = -deg * RAD; return [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)] }
  const s = P.s, d = CORD + P.y / s
  let [x, y] = rot(mx / s, my / s, P.th)
  ;[x, y] = rot(x, y - d, P.hg)
  return x >= -90 && x <= 90 && y >= 3 && y <= 221
}
