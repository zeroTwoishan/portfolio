// Footer: the wordmark is a wind chime (MOTION.md §16.6). Each letter is a pendulum about its hook.
// Reference frame: 178 px letters; s = fontSize / 178 scales lengths and g (ζ, angles and times stay).
import { mulberry32 } from './rng.js'

export const STEP = 1 / 240
const ZETA = 0.045, MAXPHI = 0.45, E = 0.45

// rows: arrays of letter widths (px, at the actual size); h: box height (px). Letters sit `gap` apart from x = 0.
export function createChimes({ rows, h, s = 1, gap = 8 * s, T = 40 * s }) {
  const all = []
  const out = rows.map((widths, row) => {
    let x = 0
    return widths.map((w, j) => {
      const L = { row, j, x, w, h, r: T + h, leff: (28 + 0.55 * h / s + ((j * 37) % 5 - 2) * 5) * s, phi: 0, om: 0 }
      x += w + gap; all.push(L); return L
    })
  })
  return { rows: out, all, g: 2225 * s, gap, s }
}

// Gap between neighbours a and b (px, at the bottom); negative means they overlap.
export const gapOf = (c, a, b) => c.gap + a.r * (Math.sin(a.phi) - Math.sin(b.phi))

// One fixed step. Returns the knocks [{ a, b, rel }] with the approach speed rel in px/s (ring when rel > 35).
export function stepChimes(c, h = STEP) {
  const knocks = []
  for (const L of c.all) {
    const w0 = Math.sqrt(c.g / L.leff)
    L.om += (-w0 * w0 * Math.sin(L.phi) - 2 * ZETA * w0 * L.om) * h
    L.phi += L.om * h
    if (Math.abs(L.phi) > MAXPHI) { L.phi = Math.sign(L.phi) * MAXPHI; L.om *= -0.3 }
  }
  for (const row of c.rows) for (let j = 0; j + 1 < row.length; j++) {
    const a = row[j], b = row[j + 1], r = a.r, gap = gapOf(c, a, b)
    if (gap >= 0) continue
    const va = -r * a.om, vb = -r * b.om
    if (va > vb) { // approaching: 1D collision at the bottom, masses ∝ widths
      const M = a.w + b.w, rel = va - vb, p = a.w * va + b.w * vb
      a.om = -(p - b.w * E * rel) / M / r; b.om = -(p + a.w * E * rel) / M / r
      knocks.push({ a, b, rel })
    }
    const fix = Math.min(0.01, -gap / (2 * r)); a.phi += fix; b.phi -= fix
  }
  return knocks
}

// Rest when every letter is nearly still; snaps them to exactly 0 so the wordmark lines up.
export function asleep(c) {
  const still = c.all.every((L) => Math.abs(L.om) < 0.003 && Math.abs(L.phi) < 0.0008)
  if (still) for (const L of c.all) { L.om = 0; L.phi = 0 }
  return still
}

const clamp = (v, m) => Math.max(-m, Math.min(m, v))
// Cursor entering a letter's box at horizontal speed vx (px/s); the caller checks |vx| > 60 and one push per entry.
export const push = (L, vx) => { L.om = clamp(L.om - clamp(vx, 900) * 0.0011, 1.1) }
// Click or tap: ±0.8 rad/s by which half was hit.
export const tap = (L, leftHalf) => { L.om += leftHalf ? -0.8 : 0.8 }

// The breeze: fires at reveal ≥ 0.5, re-arms below 0.15, at most once per 1.5 s. Its clock is simulation time,
// advanced by step(h), so delayed kicks never run while the footer is out of view.
export function createGust(c, { seed = 7 } = {}) {
  const rand = mulberry32(seed)
  const G = { t: 0, last: -Infinity, armed: true, pending: [] }
  G.reveal = (r) => {
    if (r < 0.15) { G.armed = true; return false }
    if (!G.armed || r < 0.5 || G.t - G.last < 1.5) return false
    G.armed = false; G.last = G.t
    // delay in reference px so the wave takes the same time at every size; second row a beat behind
    for (const L of c.all) G.pending.push({ L, at: G.t + (L.x / c.s) * 0.55e-3 + (L.row ? 0.09 : 0), dw: 0.5 + 0.3 * rand() })
    return true
  }
  G.step = (h = STEP) => {
    G.t += h
    G.pending = G.pending.filter((k) => (k.at <= G.t ? ((k.L.om -= k.dw), false) : true))
  }
  return G
}

// Footer fit (§16.6): need = Σ advances + 6 gaps of 8 + 2 rod overhangs of 14, all at 178 px.
export const need = (advances) => advances.reduce((a, b) => a + b, 0) + 6 * 8 + 2 * 14
export const fitSize = (W, needPx, cap) => Math.min(cap, Math.floor(178 * W / needPx))
