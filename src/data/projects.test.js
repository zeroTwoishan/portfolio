import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, copyFileSync, writeFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import snapshot from './stats.json' with { type: 'json' }

// Load the real page data next to a different stats.json, as a prerender with that snapshot would.
async function pageDataWith(stats) {
  const dir = mkdtempSync(join(tmpdir(), 'page-data-'))
  try {
    for (const f of ['projects.js', 'stats.js']) copyFileSync(new URL(f, import.meta.url), join(dir, f))
    writeFileSync(join(dir, 'stats.json'), JSON.stringify(stats))
    return await import(pathToFileURL(join(dir, 'projects.js')))
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
}

test('the page data imports without LeetCode and never says "undefined"', async () => {
  for (const leetcode of [undefined, {}, { solved: 1.5 }]) {
    const data = await pageDataWith({ github: snapshot.github, leetcode })
    assert.doesNotMatch(JSON.stringify(data), /undefined|NaN/, JSON.stringify(leetcode))
    assert.match(data.bio.about, /on LeetCode most days, and I'm learning/)
    assert.ok(!data.funFacts.some((f) => /LeetCode problems/.test(f)))
  }
})

test('with the snapshot, About and the fun facts carry the solved count', async () => {
  const data = await import('./projects.js')
  const n = snapshot.leetcode.solved
  assert.ok(data.bio.about.includes(`most days (${n} so far), and`))
  assert.ok(data.funFacts.includes(`${n} LeetCode problems, almost all in C++.`))
  assert.deepEqual(data.headlines.answer, ['Ask Ishan'])
})
