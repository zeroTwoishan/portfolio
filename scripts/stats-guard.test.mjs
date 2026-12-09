import { test } from 'node:test'
import assert from 'node:assert/strict'
import { withLeetcode, withGithub, withPrs } from './stats-guard.mjs'

const ctx = { username: 'u', today: '2026-12-09', heatStart: '2026-12-01' }
const gh = { username: 'u', today: '2026-12-08', heatStart: '2025-12-07' } // GitHub's window in the snapshot: 367 days
const saved = () => ({
  leetcode: { username: 'u', solved: 348, easy: 163, medium: 173, hard: 12, ranking: 421641, heat: { start: '2025-12-07', levels: '0' }, updatedAt: '2026-12-08' },
  github: { username: 'u', publicRepos: 14, contributionsLastYear: 441, prsAuthored: 96, prsMerged: 91, heat: { start: '2025-12-07', levels: '0' }, updatedAt: '2026-12-08' },
})
// The script assigns only what these return, so a throw keeps the saved entry; this also checks nothing was mutated.
const keepsSaved = (fn) => {
  const stats = saved()
  assert.throws(() => fn(stats))
  assert.deepEqual(stats, saved())
}

const leetcode = (acSubmissionNum) => ({
  matchedUser: {
    submitStatsGlobal: { acSubmissionNum },
    profile: { ranking: 400000 },
    userCalendar: { submissionCalendar: JSON.stringify({ [Date.parse('2026-12-02') / 1000]: 3 }) },
  },
})
const counts = [{ difficulty: 'All', count: 350 }, { difficulty: 'Easy', count: 164 }, { difficulty: 'Medium', count: 174 }, { difficulty: 'Hard', count: 12 }]

test('a valid LeetCode payload replaces the saved entry', () => {
  const next = withLeetcode(saved(), leetcode(counts), ctx)
  assert.deepEqual(next.leetcode, {
    username: 'u', solved: 350, easy: 164, medium: 174, hard: 12, ranking: 400000,
    heat: { start: '2026-12-01', levels: '020000000' }, updatedAt: '2026-12-09',
  })
  assert.deepEqual(next.github, saved().github)
})

test('an incomplete LeetCode payload (HTTP 200, empty counts) keeps the saved entry', () => {
  keepsSaved((s) => withLeetcode(s, leetcode([]), ctx))
  keepsSaved((s) => withLeetcode(s, leetcode(undefined), ctx))
  keepsSaved((s) => withLeetcode(s, leetcode(counts.slice(1)), ctx)) // no "All"
  keepsSaved((s) => withLeetcode(s, leetcode([{ ...counts[0], count: '350' }, ...counts.slice(1)]), ctx))
  keepsSaved((s) => withLeetcode(s, { matchedUser: null }, ctx))
  keepsSaved((s) => withLeetcode(s, undefined, ctx))
})

const withCalendar = (submissionCalendar) => ({ matchedUser: { ...leetcode(counts).matchedUser, userCalendar: { submissionCalendar } } })

test('a malformed LeetCode calendar keeps the saved entry; a genuinely empty one is accepted', () => {
  keepsSaved((s) => withLeetcode(s, withCalendar('1'), ctx)) // Codex: produced nine zero days
  keepsSaved((s) => withLeetcode(s, withCalendar('[]'), ctx))
  keepsSaved((s) => withLeetcode(s, withCalendar('null'), ctx))
  keepsSaved((s) => withLeetcode(s, withCalendar(JSON.stringify({ yesterday: 3 })), ctx))
  keepsSaved((s) => withLeetcode(s, withCalendar(JSON.stringify({ 1764633600: -2 })), ctx))
  keepsSaved((s) => withLeetcode(s, withCalendar('{'), ctx))
  assert.equal(withLeetcode(saved(), withCalendar('{}'), ctx).leetcode.heat.levels, '000000000')
})

const days = Array.from({ length: 367 }, (_, i) => `<td data-date="${new Date(Date.parse('2025-12-07') + i * 86_400_000).toISOString().slice(0, 10)}" data-level="${i % 5}"></td>`).join('\n')
const page = (heading) => `<h2>\n  ${heading}\n</h2>\n<table>${days}</table>`

test('a valid GitHub payload replaces the counts and keeps the PR numbers', () => {
  const next = withGithub(saved(), { public_repos: 15 }, page('1,234 contributions in the last year'), gh)
  assert.equal(next.github.publicRepos, 15)
  assert.equal(next.github.contributionsLastYear, 1234)
  assert.equal(next.github.heat.start, '2025-12-07')
  assert.equal(next.github.heat.levels.length, 367)
  assert.equal(next.github.prsMerged, 91)
  assert.equal(next.github.updatedAt, '2026-12-08')
})

test('a GitHub payload missing the count, repos or heat keeps the saved entry', () => {
  keepsSaved((s) => withGithub(s, { public_repos: 15 }, page('Contributions'), gh))
  keepsSaved((s) => withGithub(s, {}, page('434 contributions in the last year'), gh))
  keepsSaved((s) => withGithub(s, { public_repos: '15' }, page('434 contributions in the last year'), gh))
  keepsSaved((s) => withGithub(s, { public_repos: 15 }, '<h2>434 contributions in the last year</h2>', gh))
})

test('a malformed GitHub count or calendar keeps the saved entry', () => {
  const same = Array.from({ length: 300 }, () => '<td data-date="2026-01-01" data-level="9"></td>').join('')
  keepsSaved((s) => withGithub(s, { public_repos: 15 }, `<h2>, contributions in the last year</h2>${same}`, gh)) // Codex: 0 contributions, 300 nines
  keepsSaved((s) => withGithub(s, { public_repos: 15 }, `<h2>, contributions in the last year</h2>${days}`, gh))
  keepsSaved((s) => withGithub(s, { public_repos: 15 }, page('434 contributions in the last year').replace('data-level="4"', 'data-level="5"'), gh))
  keepsSaved((s) => withGithub(s, { public_repos: 15 }, page('434 contributions in the last year').replace('2026-03-01', '2026-02-30'), gh))
  keepsSaved((s) => withGithub(s, { public_repos: 15 }, page('434 contributions in the last year').replace(/<td data-date="2026-03-01"[^>]*><\/td>/, ''), gh)) // a gap
})

const prs = (authored, merged) => ({ data: { user: { authored: { totalCount: authored }, merged: { totalCount: merged } } } })

test('valid PR counts replace the saved ones, and a true zero is kept', () => {
  assert.deepEqual(withPrs(saved(), prs(97, 92)).github, { ...saved().github, prsAuthored: 97, prsMerged: 92 })
  assert.equal(withPrs({ github: {} }, prs(0, 0)).github.prsMerged, 0)
})

test('a PR payload with a non-numeric or missing count, errors, or a drop keeps the saved entry', () => {
  keepsSaved((s) => withPrs(s, prs(97, 'ninety')))
  keepsSaved((s) => withPrs(s, prs(97, null)))
  keepsSaved((s) => withPrs(s, prs(97, -1)))
  keepsSaved((s) => withPrs(s, prs(97, 1.5)))
  keepsSaved((s) => withPrs(s, { data: { user: { authored: { totalCount: 97 } } } }))
  keepsSaved((s) => withPrs(s, { errors: [{ message: 'Bad credentials' }] }))
  keepsSaved((s) => withPrs(s, prs(90, 85))) // fewer than the saved 96: the token lost access
  keepsSaved((s) => withPrs(s, prs(97, 123))) // Codex: more merged than authored is impossible
  keepsSaved((s) => withPrs(s, prs(97, 0))) // Codex: would erase 91 observed merges
  keepsSaved((s) => withPrs(s, prs(97, 90))) // merged dropped below the saved 91
})

// Codex review on PR #3: contradictory totals, malformed count tokens, and calendars that miss part of the year.
test('LeetCode totals that contradict the breakdown keep the saved entry; a consistent zero is accepted', () => {
  keepsSaved((s) => withLeetcode(s, leetcode([{ difficulty: 'All', count: 0 }, ...counts.slice(1)]), ctx)) // All 0, 164/174/12
  keepsSaved((s) => withLeetcode(s, leetcode([{ difficulty: 'All', count: 351 }, ...counts.slice(1)]), ctx))
  const zero = ['All', 'Easy', 'Medium', 'Hard'].map((difficulty) => ({ difficulty, count: 0 }))
  const next = withLeetcode(saved(), leetcode(zero), ctx).leetcode
  assert.deepEqual([next.solved, next.easy, next.medium, next.hard], [0, 0, 0, 0])
})

test('a malformed contributions token keeps the saved entry, even when its tail looks like a count', () => {
  for (const token of ['-1', '12.5', '1,23', '1,2345', ',441', '441,'])
    keepsSaved((s) => withGithub(s, { public_repos: 15 }, page(`${token} contributions in the last year`), gh))
  const tagged = `<h2 class="f4">1,234 contributions in the last year</h2><table>${days}</table>`
  assert.equal(withGithub(saved(), { public_repos: 15 }, tagged, gh).github.contributionsLastYear, 1234)
})

const year = gh
const span = (from, n) => Array.from({ length: n }, (_, i) => `<td data-date="${new Date(Date.parse(from) + i * 86_400_000).toISOString().slice(0, 10)}" data-level="${i % 5}"></td>`).join('')
const yearPage = (cells) => `<h2>441 contributions in the last year</h2><table>${cells}</table>`

test('a contribution calendar that misses the start or the end of the requested year keeps the saved entry', () => {
  keepsSaved((s) => withGithub(s, { public_repos: 15 }, yearPage(span('2025-12-07', 300)), year)) // Codex: first 300 of 367 days
  keepsSaved((s) => withGithub(s, { public_repos: 15 }, yearPage(span('2026-02-01', 311)), year)) // missing prefix
  assert.equal(withGithub(saved(), { public_repos: 15 }, yearPage(span('2025-12-07', 367)), year).github.heat.levels.length, 367)
  keepsSaved((s) => withGithub(s, { public_repos: 15 }, yearPage(span('2025-12-07', 400)), year)) // Codex: 33 future days
  keepsSaved((s) => withGithub(s, { public_repos: 15 }, yearPage(span('2025-11-07', 397)), year)) // 30 extra past days
  keepsSaved((s) => withGithub(s, { public_repos: 15 }, yearPage(span('2025-12-07', 369)), year)) // ends 2 days after today
  // GitHub draws the year in the profile's time zone: either end may be one day off.
  assert.equal(withGithub(saved(), { public_repos: 15 }, yearPage(span('2025-12-06', 369)), year).github.heat.levels.length, 369)
  assert.equal(withGithub(saved(), { public_repos: 15 }, yearPage(span('2025-12-08', 365)), year).github.heat.start, '2025-12-08')
})
