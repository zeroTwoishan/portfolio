// Validates each provider's payload and returns the next stats. Each function throws on anything incomplete,
// so fetch-stats.mjs keeps that provider's saved entry; the saved stats are never mutated.
import { calendarLevels } from '../src/data/derive.js'

function count(n, name) {
  if (!Number.isInteger(n) || n < 0) throw new Error(`${name} is ${JSON.stringify(n)}, not a count`)
  return n
}

// `data` is the LeetCode GraphQL response's `data`.
export function withLeetcode(stats, data, { username, today, heatStart }) {
  const user = data?.matchedUser
  if (!user) throw new Error('no user in response')
  const n = Object.fromEntries((user.submitStatsGlobal?.acSubmissionNum ?? []).map((d) => [d.difficulty?.toLowerCase(), d.count]))
  return {
    ...stats,
    leetcode: {
      username,
      solved: count(n.all, 'solved'), easy: count(n.easy, 'easy'), medium: count(n.medium, 'medium'), hard: count(n.hard, 'hard'),
      ranking: count(user.profile?.ranking, 'ranking'),
      heat: { start: heatStart, levels: calendarLevels(JSON.parse(user.userCalendar.submissionCalendar), heatStart, today) },
      updatedAt: today,
    },
  }
}

// `user` is the GitHub REST user; `html` is the public contributions page.
export function withGithub(stats, user, html, { username, today }) {
  html = html.replace(/\s+/g, ' ')
  // shortcut: the contributions count is read from GitHub's public profile HTML, which can change;
  // switch to the GraphQL API (needs a token) if this starts failing.
  const match = html.match(/([\d,]+) contributions? in the last year/)
  if (!match) throw new Error('contributions count not found in the page')
  // One cell per day in the same HTML: its date and a 0–4 level.
  const days = [...html.matchAll(/data-date="(\d{4}-\d\d-\d\d)"[^>]*data-level="(\d)"/g)].map((m) => [m[1], m[2]]).sort()
  if (days.length < 300) throw new Error('contribution days not found in the page')
  return {
    ...stats,
    github: {
      ...stats.github, // keeps the PR counts, which have their own source
      username,
      publicRepos: count(user?.public_repos, 'public_repos'),
      contributionsLastYear: count(Number(match[1].replace(/,/g, '')), 'contributions'),
      heat: { start: days[0][0], levels: days.map((d) => d[1]).join('') },
      updatedAt: today,
    },
  }
}

// `body` is the GitHub GraphQL response: { data, errors }.
export function withPrs(stats, { data, errors } = {}) {
  if (errors?.length || !data?.user) throw new Error(errors?.[0]?.message ?? 'no user in response')
  const authored = count(data.user.authored?.totalCount, 'authored')
  const merged = count(data.user.merged?.totalCount, 'merged')
  // An all-time count never drops; a lower number means the token can no longer see some repos (e.g. the org).
  if (authored < (stats.github?.prsAuthored ?? 0)) throw new Error(`token sees only ${authored} PRs, fewer than the saved ${stats.github.prsAuthored}; check its access`)
  return { ...stats, github: { ...stats.github, prsAuthored: authored, prsMerged: merged } }
}
