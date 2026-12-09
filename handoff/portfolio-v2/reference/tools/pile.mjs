// Skills chips: the desktop pile simulation and the mobile wrapped-slot layout, as a standalone Node script.
// Same physics as the Effects board, but stepped the way production must step it (MOTION.md §0.4, §7):
// a fixed 1/240 s step, mulberry32 random numbers from a fixed seed, positions compared with a 0.5 px tolerance.
// Drag and floor friction are written per second (0.995^180 and 0.86^180), so they don't depend on the step.
//
//   node pile.mjs pile  W H chipH font padX seed    → resting positions (desktop, >= 1024 px)
//   node pile.mjs slots W chipH font padX gap       → wrapped-list slots (< 1024 px: the "drop into place" targets)
//
// Fixtures in ../data/ were made with:
//   node pile.mjs pile 1200 230 42 15 16 3 > ../data/skills-pile-desktop-1200x230.json
//   node pile.mjs slots 342 36 13 13 10    > ../data/skills-slots-mobile-342.json
//   node pile.mjs slots 272 36 13 13 10    > ../data/skills-slots-mobile-272.json
// Chip widths here are estimated (0.54 em per character). Production measures the real server-rendered chips.

import { pathToFileURL } from 'node:url'

export const LABELS = ['C++', 'JavaScript', 'Python', 'C', 'Java (basics)', 'React', 'Vite', 'Tailwind CSS', 'React Router', 'Chakra UI', 'Node.js', 'Express', 'REST APIs', 'JWT', 'MongoDB', 'Git', 'GitHub Actions', 'Docker', 'Linux', 'Vercel', 'Chrome Extensions', 'NumPy', 'pandas', 'Learning ML']

export function mulberry32(a) {
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export const STEP = 1 / 240
export const TOL = 0.5

const widthOf = (label, font, padX) => Math.round(label.length * font * 0.54 + padX * 2)

// Physical boxes are axis-aligned and unrotated. The visual rotation (tilt + vx·0.03, clamped ±12°) is drawn only.
export function simulatePile({ W, H, CH, font, padX, seed = 3, seconds = 10, widths }) {
  const rnd = mulberry32(seed)
  const sk = LABELS.map((label, i) => {
    const w = widths ? widths[i] : widthOf(label, font, padX)
    const slot = ((i * 7) % 6) / 6
    return { label, w, h: CH, x: 8 + slot * (W - 16 - w) + rnd() * 40, y: -50 - i * 34 * (CH / 42), vx: rnd() * 80 - 40, vy: 0, tilt: rnd() * 6 - 3 }
  })
  const F = H - CH
  const drag = Math.pow(0.995, 180 * STEP), floorFriction = Math.pow(0.86, 180 * STEP)
  let mark = null, sleptAt = null, sleepReason = null
  const steps = Math.round(seconds / STEP)
  for (let s = 0; s < steps; s++) {
    const h = STEP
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
          if (ox < up.w * 0.5) up.vx += (up.x + up.w / 2 < dn.x + dn.w / 2 ? -1 : 1) * 40
        } else {
          const l = a.x < b.x ? a : b, r = l === a ? b : a
          l.x -= ox / 2; r.x += ox / 2
          if (l.vx > r.vx) { const m = (l.vx + r.vx) / 2; l.vx = m * 0.5; r.vx = m * 0.5 }
        }
      }
      for (const c of sk) { if (c.y > F) c.y = F; if (c.x < 0) c.x = 0; if (c.x + c.w > W) c.x = W - c.w }
    }
    // Sleep (MOTION.md §7): judged by displacement, not instantaneous velocity, because resting stacks
    // carry a few px/s of contact jitter every step. Sleep when no chip has moved more than 1.5 px over
    // the last 0.5 s, or at 6 s of simulated time, whichever is first. Positions freeze from then on.
    const t = (s + 1) * h
    if (Math.abs(t / 0.5 - Math.round(t / 0.5)) < h / 2) {
      const moved = mark ? Math.max(...sk.map((c, i) => Math.hypot(c.x - mark[i][0], c.y - mark[i][1]))) : Infinity
      mark = sk.map(c => [c.x, c.y])
      if (moved < 1.5) { sleptAt = +t.toFixed(2); sleepReason = 'still'; break }
    }
    if (t >= 6) { sleptAt = 6; sleepReason = 'cap'; break }
  }
  const top = Math.min(...sk.map(c => c.y))
  let overlaps = 0
  for (let i = 0; i < sk.length; i++) for (let j = i + 1; j < sk.length; j++) {
    const a = sk[i], b = sk[j]
    if (Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x) > TOL && Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y) > TOL) overlaps++
  }
  return {
    params: { W, H, CH, font, padX, seed, step: '1/240 s', seconds, tolerance: TOL },
    rows: +((H - top) / CH).toFixed(2), overlaps, sleptAt, sleepReason,
    top: Math.round(top),
    chips: sk.map(c => ({ l: c.label, x: Math.round(c.x), y: Math.round(c.y), w: c.w, r: +c.tilt.toFixed(1) })),
  }
}

// Wrapped list, left to right, as CSS flex-wrap lays it out (gap in both directions).
export function wrapSlots({ W, CH, font, padX, gap = 10, widths }) {
  let x = 0, y = 0
  const chips = LABELS.map((l, i) => {
    const w = widths ? widths[i] : widthOf(l, font, padX)
    if (x > 0 && x + w > W) { x = 0; y += CH + gap }
    const slot = { l, x, y, w }
    x += w + gap
    return slot
  })
  return { params: { W, CH, font, padX, gap }, rows: y / (CH + gap) + 1, height: y + CH, chips }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [mode, ...n] = process.argv.slice(2)
  const a = n.map(Number)
  const out = mode === 'slots'
    ? wrapSlots({ W: a[0], CH: a[1], font: a[2], padX: a[3], gap: a[4] })
    : simulatePile({ W: a[0], H: a[1], CH: a[2], font: a[3], padX: a[4], seed: a[5] || 3 })
  console.log(JSON.stringify(out))
}
