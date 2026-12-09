// The phase the hero starts in after a (re)setup: first load, a resize, a font swap, or a change to the
// reduced-motion preference (MOTION.md §2; Ishan's mobile follow-up on PR #4).
// `prev` is the previous simulation's { phase, glideTo, reduced, userPaused }, or null on the first setup.
// Returns { phase, fromReduced }; fromReduced means full motion just came back, so the catch is long past.
export function heroPhase({ reduce, prev }) {
  // Under reduced motion the hero is still: the static composition, with "Swing it" where a swing fits.
  if (reduce) return { phase: 'held', fromReduced: false }
  if (!prev) return { phase: 'wait', fromReduced: false }
  // Leaving reduced motion: whatever the reduced hero was doing (its still pose, or a one-off "Swing it" still
  // in flight), the visitor's own choice decides. Their Pause is kept apart from the preference's hold.
  if (prev.reduced || prev.phase === 'held') return { phase: prev.userPaused ? 'paused' : 'swing', fromReduced: true }
  return { phase: prev.phase === 'glide' ? prev.glideTo : prev.phase, fromReduced: false }
}
