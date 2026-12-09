// The calendar's page turns as pure functions of progress p (0 → 1). Angles in degrees.
// Desktop leaf (MOTION.md §16.1): two hinged 107 px halves. Compact sheet (§17.4): one sheet over the binding.

const RAD = Math.PI / 180
export const easeInOutCubic = (x) => (x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2)

// Faces fade (opacity 1 → 0) over [from, to] of p; the preserve-3d leaf itself never fades.
export const faceFade = (p, from, to) => Math.max(0, Math.min(1, 1 - (p - from) / (to - from)))

// Top half about the binding; the small extra lift before p 0.16 is the corner rising first.
export const leafA = (p) => 196 * easeInOutCubic(p) + (p < 0.16 ? 7 * Math.sin((Math.PI * p) / 0.16) : 0)
// Lower half about the middle of the page, lagging so the sheet bends.
export const leafB = (p) => -46 * Math.sin(Math.PI * p) * (1 - 0.35 * p)

// Everything a desktop leaf frame writes. Backward flips pass p running 1 → 0.
export function leafFrame(p) {
  const A = leafA(p), lifted = A < 90
  return {
    A, B: leafB(p),
    shade: 0.2 * Math.sin(Math.min(A, 180) * RAD),
    castScaleY: lifted ? Math.cos(A * RAD) : 0, // scaleY of the fixed 214 px band, from the top
    castOpacity: lifted ? 0.14 * Math.sin(A * RAD) : 0,
    fade: faceFade(p, 0.84, 0.96),
  }
}

// A backward flip lands and settles about its top edge.
export const SETTLE = {
  keyframes: [
    { transform: 'rotateX(0deg)' },
    { transform: 'rotateX(-6deg)', offset: 0.35 },
    { transform: 'rotateX(2deg)', offset: 0.7 },
    { transform: 'rotateX(0deg)' },
  ],
  options: { duration: 260, easing: 'ease-out' },
}

// Compact sheet: rotateX(0 → 190°).
export function compactFrame(p) {
  const A = 190 * easeInOutCubic(p)
  return { A, shade: 0.22 * Math.sin(Math.min(A, 180) * RAD), fade: faceFade(p, 0.75, 0.95) }
}
