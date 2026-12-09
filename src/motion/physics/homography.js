// Rect-to-quad projective map as a CSS matrix3d (MOTION.md §16.5 sheet strips). An element w × h px with its
// origin at its top-left corner (transform-origin: 0 0) maps onto quad [p0, p1, p2, p3] = the images of
// (0,0), (w,0), (w,h), (0,h). Heckbert's square-to-quad, scaled by 1/w, 1/h.

// True when every corner is finite and the quad is strictly convex (one turning direction, no zero-length turns).
export function validQuad(q) {
  if (q.length !== 4 || !q.every((p) => Number.isFinite(p[0]) && Number.isFinite(p[1]))) return false
  const cross = q.map((a, i) => {
    const b = q[(i + 1) % 4], c = q[(i + 2) % 4]
    return (b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0])
  })
  return cross.every((k) => k > 1e-9) || cross.every((k) => k < -1e-9)
}

// Returns the 16 matrix3d values, column-major as CSS expects, or null for an invalid quad.
export function rectToQuad(w, h, q) {
  if (!(w > 0 && h > 0) || !validQuad(q)) return null
  const [p0, p1, p2, p3] = q
  const sx = p0[0] - p1[0] + p2[0] - p3[0], sy = p0[1] - p1[1] + p2[1] - p3[1]
  const dx1 = p1[0] - p2[0], dx2 = p3[0] - p2[0], dy1 = p1[1] - p2[1], dy2 = p3[1] - p2[1]
  const den = dx1 * dy2 - dx2 * dy1
  const G = (sx * dy2 - dx2 * sy) / den, H = (dx1 * sy - sx * dy1) / den // 0 for a parallelogram
  const A = p1[0] - p0[0] + G * p1[0], B = p3[0] - p0[0] + H * p3[0]
  const D = p1[1] - p0[1] + G * p1[1], E = p3[1] - p0[1] + H * p3[1]
  return [A / w, D / w, 0, G / w, B / h, E / h, 0, H / h, 0, 0, 1, 0, p0[0], p0[1], 0, 1]
}
