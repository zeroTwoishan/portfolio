// Split-flap digit sequence (MOTION.md §12): 6 + 2·counter + 2·digit flips, the last one the real digit.
export function flapSequence(target, { counterIndex = 0, digitIndex = 0, rnd = Math.random } = {}) {
  const n = 6 + 2 * counterIndex + 2 * digitIndex
  const seq = Array.from({ length: n - 1 }, () => String(Math.floor(rnd() * 10)))
  seq.push(String(target))
  return seq
}
