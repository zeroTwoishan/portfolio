// Credentials counters. Each reads only its own provider's saved entry in stats.json, never résumé figures.

const s = (n) => (n === 1 ? '' : 's')

const TILES = [
  { key: 'leetcode', label: 'LeetCode solved', get: (st) => st?.leetcode?.solved, clause: (n) => `${n} LeetCode problem${s(n)} solved` },
  { key: 'contributions', label: 'GitHub contributions, last year', get: (st) => st?.github?.contributionsLastYear, clause: (n) => `${n} GitHub contribution${s(n)} in the last year` },
  { key: 'authored', label: 'PRs authored', get: (st) => st?.github?.prsAuthored, clause: (n) => `${n} pull request${s(n)} authored` },
  { key: 'merged', label: 'PRs merged', get: (st) => st?.github?.prsMerged, clause: (n) => `${n} pull request${s(n)} merged` },
  { key: 'repos', label: 'Public repos', get: (st) => st?.github?.publicRepos, clause: (n) => `${n} public ${n === 1 ? 'repository' : 'repositories'}` },
]

// Available = a whole number ≥ 0. Zero is real; missing, null, fractional, negative or non-numeric is not.
export const isCount = (n) => Number.isInteger(n) && n >= 0

// The tiles that exist, in order: { key, label, value }.
export const counters = (stats) =>
  TILES.flatMap(({ key, label, get }) => (isCount(get(stats)) ? [{ key, label, value: get(stats) }] : []))

// The one screen-reader sentence, with only the available clauses ('' if none).
export function statsSentence(stats) {
  const clauses = counters(stats).map((c) => TILES.find((t) => t.key === c.key).clause(c.value))
  return clauses.length ? clauses.join(', ') + '.' : ''
}

const LEVELS = [['easy', 'Easy'], ['medium', 'Medium'], ['hard', 'Hard']]

// LeetCode by difficulty: the legend entries that are available, and the bar only when all three are.
// null when there is nothing to show (e.g. no LeetCode provider).
export function difficulty(stats) {
  const lc = stats?.leetcode
  const legend = LEVELS.flatMap(([key, label]) => (isCount(lc?.[key]) ? [{ key, label, value: lc[key] }] : []))
  if (!legend.length) return null
  const bar = legend.length === 3 ? { easy: lc.easy, medium: lc.medium, hard: lc.hard } : null
  return { legend, bar }
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
// A real "YYYY-MM-DD" day (2026-02-31 fails the round trip).
export const isDay = (d) => /^\d{4}-\d{2}-\d{2}$/.test(d) && new Date(Date.parse(d) || 0).toISOString().slice(0, 10) === d

// "2026-12-08" → "8 Dec 2026" (UTC).
export function formatDate(iso) {
  const d = new Date(iso)
  return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`
}

// "8 Dec 2026" from github.updatedAt, else leetcode.updatedAt, else null.
export function updatedAt(stats) {
  const day = [stats?.github?.updatedAt, stats?.leetcode?.updatedAt].find(isDay)
  return day ? formatDate(day) : null
}
