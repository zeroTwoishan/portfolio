// Calendar drop (MOTION.md §16.1): the card falls on two bungee cords that pull only when stretched.
// y is the card's offset from its resting place, px, down +. Reference px; scale g by s (K, C stay).

export const BUNGEE = { g: 2225, K: 520, C: 10, startY: -560 }

export const createBungee = (y = BUNGEE.startY) => ({ y, v: 0, caught: false, resting: false })

// One semi-implicit Euler step. Returns true on the step the cords first catch (y first reaches 0), so the
// caller can kick the swing (+0.35 rad/s).
export function stepBungee(b, h, { g, K, C } = BUNGEE) {
  if (b.resting) return false
  const caughtNow = !b.caught && b.y >= 0
  if (caughtNow) b.caught = true
  const stretch = b.y + g / K
  const a = stretch > 0 ? g - K * stretch - C * b.v : g
  b.v += a * h; b.y += b.v * h
  if (b.caught && Math.abs(b.y) < 0.15 && Math.abs(b.v) < 1.5) { b.y = 0; b.v = 0; b.resting = true }
  return caughtNow
}
