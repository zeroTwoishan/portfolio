import { test } from 'node:test'
import assert from 'node:assert/strict'
import { counters, statsSentence, difficulty, updatedAt, isCount, isDay } from './stats.js'
// A frozen snapshot: stats.json is refreshed daily, so exact dates and counts are asserted against this copy.
import snapshot from './fixtures/stats-2026-12-08.json' with { type: 'json' }
import live from './stats.json' with { type: 'json' }

const copy = () => structuredClone(snapshot)
const keys = (stats) => counters(stats).map((c) => c.key)

test('the snapshot gives five tiles in order and the five-clause sentence', () => {
  assert.deepEqual(counters(snapshot), [
    { key: 'leetcode', label: 'LeetCode solved', value: 348 },
    { key: 'contributions', label: 'GitHub contributions, last year', value: 441 },
    { key: 'authored', label: 'PRs authored', value: 96 },
    { key: 'merged', label: 'PRs merged', value: 91 },
    { key: 'repos', label: 'Public repos', value: 14 },
  ])
  assert.equal(
    statsSentence(snapshot),
    '348 LeetCode problems solved, 441 GitHub contributions in the last year, 96 pull requests authored, 91 pull requests merged, 14 public repositories.',
  )
  assert.deepEqual(difficulty(snapshot), {
    legend: [{ key: 'easy', label: 'Easy', value: 163 }, { key: 'medium', label: 'Medium', value: 173 }, { key: 'hard', label: 'Hard', value: 12 }],
    bar: { easy: 163, medium: 173, hard: 12 },
  })
  assert.equal(updatedAt(snapshot), '8 Dec 2026')
})

test('a missing PR pair leaves three tiles', () => {
  const stats = copy()
  delete stats.github.prsAuthored
  delete stats.github.prsMerged
  assert.deepEqual(keys(stats), ['leetcode', 'contributions', 'repos'])
  assert.equal(statsSentence(stats), '348 LeetCode problems solved, 441 GitHub contributions in the last year, 14 public repositories.')
})

test('a missing LeetCode provider leaves four tiles and no difficulty', () => {
  const stats = copy()
  delete stats.leetcode
  assert.deepEqual(keys(stats), ['contributions', 'authored', 'merged', 'repos'])
  assert.equal(difficulty(stats), null)
  assert.equal(statsSentence(stats), '441 GitHub contributions in the last year, 96 pull requests authored, 91 pull requests merged, 14 public repositories.')
})

test('zero is kept: prsMerged 0 and hard 0', () => {
  const stats = copy()
  stats.github.prsMerged = 0
  stats.leetcode.hard = 0
  assert.deepEqual(counters(stats)[3], { key: 'merged', label: 'PRs merged', value: 0 })
  assert.match(statsSentence(stats), /, 0 pull requests merged, /)
  assert.deepEqual(difficulty(stats).bar, { easy: 163, medium: 173, hard: 0 })
  assert.deepEqual(difficulty(stats).legend.at(-1), { key: 'hard', label: 'Hard', value: 0 })
})

test('fractional, negative, null and non-numbers are dropped', () => {
  for (const bad of [1.5, -1, null, NaN, Infinity, '89', '', undefined]) {
    const stats = copy()
    stats.github.prsMerged = bad
    assert.deepEqual(keys(stats), ['leetcode', 'contributions', 'authored', 'repos'], String(bad))
    assert.doesNotMatch(statsSentence(stats), /merged/)
    assert.equal(isCount(bad), false)
  }
  assert.equal(statsSentence({ github: { prsMerged: 1.5 } }), '')
  assert.equal(statsSentence({ github: { prsMerged: 1, publicRepos: 1 } }), '1 pull request merged, 1 public repository.')
})

test('an incomplete difficulty breakdown drops the bar but keeps the legend', () => {
  const stats = copy()
  stats.leetcode.medium = 2.5
  assert.deepEqual(difficulty(stats), { legend: [{ key: 'easy', label: 'Easy', value: 163 }, { key: 'hard', label: 'Hard', value: 12 }], bar: null })
  assert.equal(difficulty({ leetcode: { solved: 3 } }), null)
})

test('nothing available gives no tiles and an empty sentence', () => {
  assert.deepEqual(counters({}), [])
  assert.equal(statsSentence(undefined), '')
  assert.equal(difficulty(undefined), null)
  assert.equal(updatedAt(undefined), null)
})

test('updatedAt falls back to LeetCode, and ignores a bad date', () => {
  assert.equal(updatedAt({ github: { updatedAt: 'soon' }, leetcode: { updatedAt: '2026-01-05' } }), '5 Jan 2026')
  assert.equal(updatedAt({ github: {} }), null)
  assert.equal(isDay('2026-02-31'), false)
  assert.equal(isDay('2026-02-28'), true)
})

// The live, daily-refreshed stats.json: shape only, never its dates or counts.
test('the live stats.json still gives whole-number tiles and a sentence', () => {
  const tiles = counters(live)
  assert.ok(tiles.length > 0)
  assert.ok(tiles.every((t) => isCount(t.value)))
  assert.match(statsSentence(live), /\.$/)
})
