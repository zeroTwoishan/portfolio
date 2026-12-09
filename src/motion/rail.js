// Profile rail (MOTION.md §13): pure geometry for the tone split and the footer give-way. No DOM here.

const px = (v) => `${+v.toFixed(2)}px`

// One clip for a set of [a, b] intervals in rail-local px: an inset for one, else a polygon of stacked
// rectangles joined along the left edge (the joins have zero area).
function clip(spans, h) {
  if (!spans.length) return 'inset(100% 0 0 0)'
  if (spans.length === 1) return `inset(${px(spans[0][0])} 0 ${px(h - spans[0][1])} 0)`
  return `polygon(${spans.map(([a, b]) => `0 ${px(a)}, 100% ${px(a)}, 100% ${px(b)}, 0 ${px(b)}`).join(', ')})`
}

// bands: cached sections { top, bottom, tone: 'light' | 'dark' } in viewport px (page coords − scrollY).
// The ink layer shows over light bands, the paper layer over dark ones; the clips meet at the same px, so an
// edge through a mark splits it exactly. sag: the edge's §8 offset at the rail's x (down +), 0 at rest.
export function railClips(bands, railTop, railBottom, sag = 0) {
  const h = railBottom - railTop
  const spans = { light: [], dark: [] }
  for (const { top, bottom, tone } of bands) {
    const a = Math.max(0, top + sag - railTop), b = Math.min(h, bottom + sag - railTop)
    if (b > a) spans[tone].push([a, b])
  }
  for (const s of Object.values(spans)) s.sort((p, q) => p[0] - q[0])
  return { ink: clip(spans.light, h), paper: clip(spans.dark, h) }
}

// The rail gives way once main's bottom is at or above the footer link row's top (both viewport px, the row
// read while the footer is stuck). Focus wins: never while a rail link has focus.
export function railGiveWay({ mainBottomPage, scrollY, innerHeight, footerHeight, linkRowOffsetTop, railFocused }) {
  return !railFocused && mainBottomPage - scrollY <= innerHeight - footerHeight + linkRowOffsetTop
}
