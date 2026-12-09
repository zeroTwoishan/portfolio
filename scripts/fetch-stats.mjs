// Refreshes LeetCode and GitHub stats before each build. Each source that fails keeps its saved numbers,
// so the build never breaks. A payload with a missing or invalid field counts as a failure (see stats-guard.mjs).
import { readFile, writeFile } from 'node:fs/promises'
import { withLeetcode, withGithub, withPrs } from './stats-guard.mjs'

const FILE = 'src/data/stats.json'
const LEETCODE_USER = 'ishan_zerotwo'
const GITHUB_USER = 'zeroTwoishan'
const today = new Date().toISOString().slice(0, 10)
// Heatmaps cover the same window GitHub shows: from the Sunday 52 weeks back, to today.
const heatStart = new Date(Date.parse(today) - (364 + new Date(today).getUTCDay()) * 86_400_000).toISOString().slice(0, 10)
let stats = JSON.parse(await readFile(FILE, 'utf8'))

async function get(url, init) {
  const res = await fetch(url, { ...init, signal: AbortSignal.timeout(10_000) })
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  return res
}

try {
  const query = `query ($username: String!) {
    matchedUser(username: $username) {
      submitStatsGlobal { acSubmissionNum { difficulty count } }
      profile { ranking }
      userCalendar { submissionCalendar }
    }
  }`
  const res = await get('https://leetcode.com/graphql', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Referer: 'https://leetcode.com' },
    body: JSON.stringify({ query, variables: { username: LEETCODE_USER } }),
  })
  const { data } = await res.json()
  stats = withLeetcode(stats, data, { username: LEETCODE_USER, today, heatStart })
  console.log(`LeetCode: ${stats.leetcode.solved} solved`)
} catch (err) {
  console.warn(`LeetCode fetch failed (${err.message}); keeping the saved numbers`)
}

try {
  const user = await (await get(`https://api.github.com/users/${GITHUB_USER}`)).json()
  const html = await (await get(`https://github.com/users/${GITHUB_USER}/contributions`)).text()
  stats = withGithub(stats, user, html, { username: GITHUB_USER, today, heatStart })
  console.log(`GitHub: ${stats.github.publicRepos} repos, ${stats.github.contributionsLastYear} contributions`)
} catch (err) {
  console.warn(`GitHub fetch failed (${err.message}); keeping the saved numbers`)
}

// Pull requests, all time. Public search misses private team repos (XCEED), so this needs a read-only token
// (GH_STATS_TOKEN, a GitHub Actions secret). Without one, the saved numbers stay as they are.
if (process.env.GH_STATS_TOKEN) {
  try {
    const res = await get('https://api.github.com/graphql', {
      method: 'POST',
      headers: { Authorization: `bearer ${process.env.GH_STATS_TOKEN}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        query: `query ($login: String!) { user(login: $login) {
          authored: pullRequests { totalCount }
          merged: pullRequests(states: MERGED) { totalCount }
        } }`,
        variables: { login: GITHUB_USER },
      }),
    })
    stats = withPrs(stats, await res.json())
    console.log(`GitHub PRs: ${stats.github.prsAuthored} authored, ${stats.github.prsMerged} merged`)
  } catch (err) {
    console.warn(`GitHub PR fetch failed (${err.message}); keeping the saved numbers`)
  }
} else {
  console.log('GitHub PRs: no GH_STATS_TOKEN, keeping the saved numbers')
}

await writeFile(FILE, JSON.stringify(stats, null, 2) + '\n')
