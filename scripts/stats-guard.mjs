// Validates each provider's payload and returns the next stats. Each function throws on anything incomplete,
// so fetch-stats.mjs keeps that provider's saved entry; the saved stats are never mutated.
import { calendarLevels } from '../src/data/derive.js'

function count(n, name) {
  if (!Number.isInteger(n) || n < 0) throw new Error(`${name} is ${JSON.stringify(n)}, not a count`)
  return n
}

// LeetCode's calendar is a JSON object of { unixSeconds: submissions }. An empty object is a real "no activity";
// anything else ("1", an array, a bad key or count) is a failed fetch, never a year of zeros.
function submissions(json) {
  const cal = JSON.parse(json)
  if (!cal || typeof cal !== 'object' || Array.isArray(cal)) throw new Error('submission calendar is not an object')
  for (const [ts, n] of Object.entries(cal)) {
    if (!/^\d{9,11}$/.test(ts)) throw new Error(`calendar key ${JSON.stringify(ts)} is not a timestamp`)
    count(n, 'submissions')
  }
  return cal
}

const DAY = 86_400_000

// GitHub's cells: unique, contiguous UTC days, each with a level 0–4, so later dates can't shift. They must also
// match the requested window (heatStart to today); GitHub draws the year in the profile's time zone, so each end
// may be one day off, but a missing or extra prefix or suffix is a failed fetch.
function heat(days, { heatStart, today }) {
  if (days.length < 300) throw new Error('contribution days not found in the page')
  days.forEach(([date, level], i) => {
    if (!/^[0-4]$/.test(level)) throw new Error(`level ${level} on ${date} is not 0–4`)
    const t = Date.parse(date)
    if (!Number.isFinite(t) || new Date(t).toISOString().slice(0, 10) !== date) throw new Error(`${date} is not a date`)
    if (i && t - Date.parse(days[i - 1][0]) !== DAY) throw new Error(`contribution days are not contiguous at ${date}`)
  })
  const first = days[0][0], last = days.at(-1)[0]
  // Both ends within one day of the window: fewer days lose recent activity, more days save dates the year
  // doesn't cover (future days, or a longer past that would stretch the Activity axis).
  const near = (date, want) => Math.abs(Date.parse(date) - Date.parse(want)) <= DAY
  if (!near(first, heatStart)) throw new Error(`calendar starts ${first}, not within a day of ${heatStart}`)
  if (!near(last, today)) throw new Error(`calendar ends ${last}, not within a day of ${today}`)
  return { start: first, levels: days.map((d) => d[1]).join('') }
}

// `data` is the LeetCode GraphQL response's `data`.
export function withLeetcode(stats, data, { username, today, heatStart }) {
  const user = data?.matchedUser
  if (!user) throw new Error('no user in response')
  const n = Object.fromEntries((user.submitStatsGlobal?.acSubmissionNum ?? []).map((d) => [d.difficulty?.toLowerCase(), d.count]))
  const [solved, easy, medium, hard] = ['all', 'easy', 'medium', 'hard'].map((k) => count(n[k], k))
  // The total and the breakdown are saved together, so they must agree (All 0 with 348 by difficulty is not a zero).
  if (solved !== easy + medium + hard) throw new Error(`solved ${solved} is not easy + medium + hard (${easy + medium + hard})`)
  return {
    ...stats,
    leetcode: {
      username,
      solved, easy, medium, hard,
      ranking: count(user.profile?.ranking, 'ranking'),
      heat: { start: heatStart, levels: calendarLevels(submissions(user.userCalendar?.submissionCalendar), heatStart, today) },
      updatedAt: today,
    },
  }
}

// `user` is the GitHub REST user; `html` is the public contributions page.
export function withGithub(stats, user, html, { username, today, heatStart }) {
  html = html.replace(/\s+/g, ' ')
  // shortcut: the contributions count is read from GitHub's public profile HTML, which can change;
  // switch to the GraphQL API (needs a token) if this starts failing.
  // The whole token before "contributions", so "-1", "12.5" or "1,23" fail instead of saving their tail.
  const match = html.match(/([^\s>]+) contributions? in the last year/)
  if (!match) throw new Error('contributions count not found in the page')
  if (!/^(\d{1,3}(,\d{3})+|\d+)$/.test(match[1])) throw new Error(`contributions count ${JSON.stringify(match[1])} is not a number`)
  // One cell per day in the same HTML: its date and its level (validated in heat()).
  const days = [...html.matchAll(/data-date="([^"]*)"[^>]*data-level="([^"]*)"/g)].map((m) => [m[1], m[2]]).sort()
  return {
    ...stats,
    github: {
      ...stats.github, // keeps the PR counts, which have their own source
      username,
      publicRepos: count(user?.public_repos, 'public_repos'),
      contributionsLastYear: count(Number(match[1].replace(/,/g, '')), 'contributions'),
      heat: heat(days, { heatStart, today }),
      updatedAt: today,
    },
  }
}

// `body` is the GitHub GraphQL response: { data, errors }.
export function withPrs(stats, { data, errors } = {}) {
  if (errors?.length || !data?.user) throw new Error(errors?.[0]?.message ?? 'no user in response')
  const authored = count(data.user.authored?.totalCount, 'authored')
  const merged = count(data.user.merged?.totalCount, 'merged')
  if (merged > authored) throw new Error(`${merged} merged is more than ${authored} authored`)
  // All-time counts never drop; a lower number means the token can no longer see some repos (e.g. the org).
  // The pair is kept or replaced together.
  for (const [n, key] of [[authored, 'prsAuthored'], [merged, 'prsMerged']])
    if (n < (stats.github?.[key] ?? 0)) throw new Error(`token sees ${n} for ${key}, fewer than the saved ${stats.github[key]}; check its access`)
  return { ...stats, github: { ...stats.github, prsAuthored: authored, prsMerged: merged } }
}
