// Damped springs (MOTION.md §2 pause glide, §8 sag edges, §10 menu). State { x, v }; k in 1/s², zeta unitless.

// A spring counts as settled when |x − target| < SETTLE.x and |v| < SETTLE.v (px or °, per second).
export const SETTLE = { x: 0.5, v: 0.5 }
export const settled = (s, target) => Math.abs(s.x - target) < SETTLE.x && Math.abs(s.v) < SETTLE.v

// One semi-implicit Euler step. Returns the acceleration (the menu tilt couples to it).
export function stepSpring(s, target, k, zeta, dt) {
  const a = k * (target - s.x) - 2 * zeta * Math.sqrt(k) * s.v
  s.v += a * dt; s.x += s.v * dt
  return a
}

// Critically damped spring within 1% of its target after `seconds` (ωT = 7; 6.64 in continuous time, the margin
// covers the 1/240 s step). The pause glide uses criticalK(0.6).
export const criticalK = (seconds) => (7 / seconds) ** 2
export const stepCritical = (s, target, k, dt) => stepSpring(s, target, k, 1, dt)

// §8 Section edges. max: 42 reference, 56 desktop, 32 mobile.
export const SAG = { k: 220, zeta: 0.28 }
export const sagTarget = (scrollVel, max = 42) => Math.max(-max, Math.min(max, scrollVel * 0.022))
export const stepSag = (s, scrollVel, dt, max) => stepSpring(s, sagTarget(scrollVel, max), SAG.k, SAG.zeta, dt)
// Scroll velocity decays by 0.02^dt between events (events smooth it 50/50).
export const decayVel = (v, dt) => v * Math.pow(0.02, dt)

// §10 Page-drop menu. m = { y, vy, r, vr }: drop in px, tilt in °.
export const MENU = { drop: { k: 170, zeta: 0.32 }, tilt: { k: 260, zeta: 0.25 }, coupling: 0.0025, kickOpen: 34, kickClose: -22 }
export const menuDrop = (h) => Math.max(0.6 * h, Math.min(h - 120, 560))
export const kickMenu = (m, open) => { m.vr += open ? MENU.kickOpen : MENU.kickClose }
export function stepMenu(m, target, dt) {
  const d = { x: m.y, v: m.vy }
  const ay = stepSpring(d, target, MENU.drop.k, MENU.drop.zeta, dt)
  m.y = d.x; m.vy = d.v
  const { k, zeta } = MENU.tilt
  m.vr += (-k * m.r - 2 * zeta * Math.sqrt(k) * m.vr - MENU.coupling * ay) * dt // the drop's acceleration rocks the page
  m.r += m.vr * dt
  return m
}
