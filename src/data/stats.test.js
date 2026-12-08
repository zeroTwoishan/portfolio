import { test } from 'node:test'
import assert from 'node:assert/strict'
import { counters, statsSentence } from './stats.js'

const fixture = (github) => ({ leetcode: { solved: 348 }, github: { contributionsLastYear: 434, prsMerged: 89, ...github } })

test('all valid: three tiles and the full sentence', () => {
  const stats = fixture()
  assert.deepEqual(counters(stats), [
    { key: 'leetcode', label: 'LeetCode solved', value: 348 },
    { key: 'contributions', label: 'Contributions', value: 434 },
    { key: 'prs', label: 'PRs merged', value: 89 },
  ])
  assert.equal(statsSentence(stats), '348 LeetCode problems solved, 434 GitHub contributions in the last year, 89 pull requests merged.')
})

test('a true zero renders 0 and stays in the sentence', () => {
  const stats = fixture({ prsMerged: 0 })
  assert.deepEqual(counters(stats).at(-1), { key: 'prs', label: 'PRs merged', value: 0 })
  assert.equal(statsSentence(stats), '348 LeetCode problems solved, 434 GitHub contributions in the last year, 0 pull requests merged.')
})

test('a missing PR count omits its tile and clause', () => {
  const stats = fixture()
  delete stats.github.prsMerged
  assert.deepEqual(counters(stats).map((c) => c.key), ['leetcode', 'contributions'])
  assert.equal(statsSentence(stats), '348 LeetCode problems solved, 434 GitHub contributions in the last year.')
})

test('null, negative, NaN, Infinity and strings are unavailable', () => {
  for (const bad of [null, -1, NaN, Infinity, '89', '']) {
    const stats = fixture({ prsMerged: bad })
    assert.deepEqual(counters(stats).map((c) => c.key), ['leetcode', 'contributions'], String(bad))
    assert.doesNotMatch(statsSentence(stats), /pull request/)
  }
})

test('nothing available gives no tiles and an empty sentence', () => {
  assert.deepEqual(counters({}), [])
  assert.equal(statsSentence({}), '')
  assert.equal(statsSentence(undefined), '')
  assert.equal(statsSentence({ github: { prsMerged: 1 } }), '1 pull request merged.')
})

