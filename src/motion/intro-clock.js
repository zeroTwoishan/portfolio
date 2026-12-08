// The intro clock starts at first paint, in the head script (index.html), not when React mounts, so late JS
// joins the intro where it is and never restarts it. After the release (at the end, on error, or by the head
// script's 3.2 s timer) the intro never plays again.
export function introClock() {
  const I = window.__intro ?? { t0: 0, released: true }
  return {
    get released() { return I.released },
    now: () => performance.now() - I.t0,
    release: () => (I.release ? I.release() : (I.released = true)),
  }
}
