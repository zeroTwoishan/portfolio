// Hero pendulum geometry (MOTION.md §2, port of reference/tools/hero-geometry.mjs): can the cord fully hide every
// question before it swaps, while the tag and its 76 px tap target stay on screen? Hero box, origin top-left, y down.
// The pivot is above the hero (negative y). A positive angle swings the tag right. The cord is the line pivot → tag.

const RAD = Math.PI / 180
const CLEAR = 8 // the cord passes the union's corner by this much at the swap angle...
const MARGIN = 16 // ...and by this much more at the required amplitude (the hidden zone)
const GAP = 24 // text bottom → tag top
export const TAP = 76

// union: box around Layer A and every question at final layout. compact: under 1024 or pointer: coarse.
export function heroGeometry({ vw, H, union, tag, compact }) {
  const cx = vw / 2
  const pivotY = compact ? -1.0 * H : -0.8 * H
  const tagY = union.bottom + GAP + tag / 2 // tag centre
  const L = tagY - pivotY
  const top = union.top - pivotY // depth of the text's top below the pivot
  // Leaning either way, the cord is nearest the centre at the text's TOP, so both sides are checked there.
  const need = union.right + CLEAR + MARGIN - cx
  const needLeft = cx - (union.left - CLEAR - MARGIN)
  const swapDeg = Math.atan((union.right + CLEAR - cx) / top) / RAD
  const Areq = Math.max(Math.atan(need / top), Math.atan(needLeft / top)) / RAD
  const Amax = Math.asin(Math.min(1, (cx - Math.max(tag, TAP) / 2) / L)) / RAD
  const A = Math.min(28, Amax) // the approved look is about ±28°; never more than fits
  const reach = top * Math.tan(A * RAD) // how far right of centre the cord gets at the text top
  return { ok: A >= Areq, A, Areq, Amax, swapDeg, pivotY, L, cx, tagY, reach, need }
}

// Measured entry for production: union from real DOM boxes at the candidate size.
export const measureFit = ({ vw, H, union, compact }) => heroGeometry({ vw, H, union, tag: compact ? 56 : 88, compact })

// Candidate headline sizes, largest first.
export function headlineSizes(vw, compact) {
  const range = (a, b, d) => Array.from({ length: (a - b) / d + 1 }, (_, i) => a - i * d)
  return !compact && vw >= 1024 ? range(96, 64, 4) : vw >= 768 ? range(64, 40, 4) : range(36, 28, 2)
}

// From em widths: lines = { a: em width of Layer A, questions: em widths of each line of each question }.
// Returns the first passing size with its geometry, or null for the static composition.
export function fitHeadline({ vw, H, lines, compact, sizes = headlineSizes(vw, compact) }) {
  for (const size of sizes) {
    const lh = 0.9 * size
    const half = (Math.max(lines.a, ...lines.questions.flat()) * size) / 2
    const tallest = Math.max(1, ...lines.questions.map((q) => q.length)) * lh
    const cy = compact ? 0.51 * H : 0.5 * H
    const union = { left: vw / 2 - half, right: vw / 2 + half, top: cy - tallest / 2, bottom: cy + tallest / 2 }
    const g = measureFit({ vw, H, union, compact })
    if (g.ok) return { size, ...g, union }
  }
  return null
}

// Pendulum params for a fitted hero (MOTION.md §0.9: lengths and g scale with s = H/400).
export const pendulumParams = ({ vw, H, pivotY, L }) => ({ px: vw / 2, py: pivotY, L, g: 2225 * (H / 400), k: 900, c: 15, startY: -90 * (H / 400) })
