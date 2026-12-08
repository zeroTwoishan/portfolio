// Pendulum wipe (MOTION.md §2). Layer A is left of the cord, Layer B right of it.
const RAD = Math.PI / 180

// x of the cord at a depth below the pivot (cx = pivot x).
export const cordX = (deg, depthFromPivot, cx) => cx + depthFromPivot * Math.tan(deg * RAD)

// pivotDepth: how far the pivot is above the hero top (−pivotY, positive).
export function clipPaths({ deg, pivotDepth, H, cx }) {
  const x0 = cordX(deg, pivotDepth, cx).toFixed(1), x1 = cordX(deg, pivotDepth + H, cx).toFixed(1)
  return {
    a: `polygon(0 0, ${x0}px 0, ${x1}px 100%, 0 100%)`,
    b: `polygon(${x0}px 0, 100% 0, 100% 100%, ${x1}px 100%)`,
  }
}

// Fires (returns true) only on entering the hidden zone (deg ≥ swapDeg from below): never on leaving, never while
// paused. Starts "inside", so the first swap needs a full pass out and back in. Make a new one on re-layout.
export function createSwapper(swapDeg) {
  let inZone = true
  return {
    update(deg, { paused = false } = {}) {
      const zone = deg >= swapDeg, enter = zone && !inZone
      inZone = zone
      return enter && !paused
    },
  }
}
