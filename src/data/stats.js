// Credentials counters. Each reads only its own provider's saved entry in stats.json, never résumé figures.

const s = (n) => (n === 1 ? '' : 's')

const TILES = [
  { key: 'leetcode', label: 'LeetCode solved', get: (st) => st?.leetcode?.solved, clause: (n) => `${n} LeetCode problem${s(n)} solved` },
  { key: 'contributions', label: 'Contributions', get: (st) => st?.github?.contributionsLastYear, clause: (n) => `${n} GitHub contribution${s(n)} in the last year` },
  { key: 'prs', label: 'PRs merged', get: (st) => st?.github?.prsMerged, clause: (n) => `${n} pull request${s(n)} merged` },
]

// Zero is a real value; missing, null, non-numeric, non-finite or negative means unavailable.
const available = (n) => Number.isFinite(n) && n >= 0

// The tiles that exist, in order: { key, label, value }.
export const counters = (stats) =>
  TILES.flatMap(({ key, label, get }) => (available(get(stats)) ? [{ key, label, value: get(stats) }] : []))

// The one screen-reader sentence, with only the available clauses ('' if none).
export function statsSentence(stats) {
  const clauses = counters(stats).map((c) => TILES.find((t) => t.key === c.key).clause(c.value))
  return clauses.length ? clauses.join(', ') + '.' : ''
}
