import { test } from 'node:test'
import assert from 'node:assert/strict'
import { baseName, skillLabel, logStatus, calendarLevels, validHeat, calendarWeeks, activityLayout, tagLabel, fieldNotes, activeNote } from './derive.js'
import { projects, skills, experience, story, lessons, education } from './projects.js'
// A frozen snapshot: stats.json is refreshed daily, so exact dates and counts are asserted against this copy.
import stats from './fixtures/stats-2026-12-08.json' with { type: 'json' }
import live from './stats.json' with { type: 'json' }

test('baseName strips versions and parentheses', () => {
  assert.equal(baseName('React 19'), 'React')
  assert.equal(baseName('React Router 7'), 'React Router')
  assert.equal(baseName('Tailwind CSS v4'), 'Tailwind CSS')
  assert.equal(baseName('Chrome Extensions (Manifest V3)'), 'Chrome Extensions')
  assert.equal(baseName('C++'), 'C++')
})

test('skill labels come only from the project data', () => {
  assert.equal(skillLabel('React', projects), 'Shipped')
  assert.equal(skillLabel('Tailwind CSS', projects), 'Shipped')
  assert.equal(skillLabel('Chrome Extensions', projects), 'Shipped')
  assert.equal(skillLabel('C++', projects), null) // LeetCode work, not a featured project
  assert.equal(skillLabel('Learning ML', projects), 'Learning')
  assert.equal(skillLabel('Java (basics)', projects), 'Learning')
  for (const items of Object.values(skills)) for (const s of items) skillLabel(s, projects) // never throws
})

test('log status is computed against the build date', () => {
  assert.equal(logStatus('Nov 2026', '2026-11-10'), 'Ongoing')
  assert.equal(logStatus('Oct 2026', '2026-11-10'), 'Complete')
  assert.equal(logStatus('Jun–Jul 2026', '2026-11-10'), 'Complete')
  assert.equal(logStatus('Jun–Jul 2026', '2026-07-03'), 'Ongoing')
  assert.equal(logStatus('2025', '2026-11-10'), 'Complete')
})

test('calendarLevels gives one level per day, summing submissions within a UTC day', () => {
  const at = (iso) => Date.parse(iso) / 1000
  const counts = { [at('2026-01-02T00:00:00Z')]: 1, [at('2026-01-02T23:59:00Z')]: 3, [at('2026-01-04T10:00:00Z')]: 9, [at('2025-12-25T00:00:00Z')]: 5 }
  assert.equal(calendarLevels(counts, '2026-01-01', '2026-01-05'), '03040')
})

test('validHeat accepts a real start date and 0–4 digits only', () => {
  assert.equal(validHeat(stats.github.heat), true)
  for (const bad of [undefined, {}, { start: '2025-12-07', levels: '' }, { start: '2025-12-07', levels: '0125' }, { start: '2025-02-30', levels: '0' }, { start: '7 Dec', levels: '0' }])
    assert.equal(validHeat(bad), false, JSON.stringify(bad))
})

test('calendarWeeks: the snapshot is 53 weeks, Sunday on top, every week kept', () => {
  const cal = calendarWeeks(stats.github.heat, stats.leetcode.heat)
  assert.equal(cal.weeks, 53)
  assert.equal(cal.start, '2025-12-07')
  assert.equal(cal.end, '2026-12-08')
  const [github, leetcode] = cal.providers
  assert.equal(github.columns.length, 53)
  assert.equal(github.columns[0][0], Number(stats.github.heat.levels[0])) // 2025-12-07, a Sunday: row 0 of column 0
  assert.deepEqual(github.columns[52].slice(3), [null, null, null, null]) // after Tue 8 Dec 2026
  assert.equal(github.active, 70)
  assert.equal(leetcode.active, 147)
  assert.equal(cal.months[0].label, 'Jan') // Dec (col 0) is within 3 columns of Jan (col 3), so it is dropped
  assert.ok(cal.months.every((m, i) => i === 0 || m.col - cal.months[i - 1].col > 3))
})

test('calendarWeeks intersects two ranges that differ, and works with one provider', () => {
  const a = { start: '2026-01-01', levels: '1234012340' } // Thu 1 Jan – Sat 10 Jan
  const b = { start: '2026-01-04', levels: '4444444444' } // Sun 4 Jan – Tue 13 Jan
  const cal = calendarWeeks(a, b)
  assert.equal(cal.start, '2026-01-04')
  assert.equal(cal.end, '2026-01-10')
  assert.equal(cal.weeks, 1)
  assert.deepEqual(cal.providers[0].columns, [[4, 0, 1, 2, 3, 4, 0]])
  assert.equal(cal.providers[0].active, 5)
  assert.equal(cal.providers[1].active, 7)

  const solo = calendarWeeks(a, { start: 'bad', levels: '1' })
  assert.equal(solo.providers[1], null)
  assert.deepEqual(solo.providers[0].columns, [[null, null, null, null, 1, 2, 3], [4, 0, 1, 2, 3, 4, 0]])
  assert.equal(calendarWeeks(undefined, undefined), null)
  assert.equal(calendarWeeks(a, { start: '2027-01-01', levels: '1' }), null) // no overlap
})

test('activityLayout picks the first SPEC §5b row that fits', () => {
  const pick = (W) => { const l = activityLayout(W, 53); return `${l.labels}/${l.cell}` }
  assert.equal(pick(1210), 'left/16')
  assert.equal(pick(1075), 'above/16')
  assert.equal(pick(860), 'above/13')
  assert.equal(pick(689), 'above/10')
  assert.equal(pick(342), 'scroll/12')
  assert.equal(pick(272), 'scroll/12')
})

test('experience tags come from the data', () => {
  assert.deepEqual(experience.map(tagLabel), ['NEXT', 'NOW'])
  assert.equal(tagLabel({ when: 'Jan 2024 – Mar 2025' }), '2024')
})

test('fieldNotes: six milestones then the lesson, with the NIT Jalandhar detail first', () => {
  const notes = fieldNotes(story, lessons, education)
  assert.equal(notes.length, 7)
  assert.deepEqual(notes.map((n) => n.month), ['—', 'JUN–JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'NOTE'])
  assert.deepEqual(notes.map((n) => n.year), [2025, 2026, 2026, 2026, 2026, 2026, 'LESSON'])
  assert.deepEqual(notes.map((n) => n.index), [0, 1, 2, 3, 4, 5, 6])
  assert.equal(notes[0].lab, '01 · 2025')
  assert.equal(notes[1].lab, '02 · Jun–Jul 2026')
  assert.deepEqual(notes[0].education, {
    degree: 'B.Tech, Instrumentation and Control Engineering',
    school: 'Dr B R Ambedkar National Institute of Technology Jalandhar',
    line: '2025 – present · CGPA 8.44',
  })
  assert.equal(notes[6].title, 'Free hosting goes to sleep')
  assert.equal(notes[6].lab, '07 · Lesson')
  assert.ok(notes[6].what && notes[6].learned)
})

test('activeNote follows the 55% line in both directions', () => {
  const tops = [1000, 1800, 2600]
  const at = (y) => activeNote(tops, y, 1000) // line = y + 550
  assert.equal(at(0), 0) // before the first crosses
  assert.equal(at(450), 0)
  assert.equal(at(1250), 1) // 1800 exactly on the line counts
  assert.equal(at(2049), 1)
  assert.equal(at(2050), 2)
  assert.equal(at(1249), 0) // scrolling back up walks back
  assert.equal(activeNote(tops, 800, 1000, 1), 1) // a custom line
})

// The live, daily-refreshed stats.json: each saved provider's own calendar is valid and spans a year, whatever the
// date. Providers refresh independently (a failed fetch keeps its saved calendar), so never assert their overlap.
test('each live calendar is valid and covers its own year', () => {
  const heats = [live.github?.heat, live.leetcode?.heat].filter(Boolean)
  assert.ok(heats.length > 0)
  for (const heat of heats) {
    assert.equal(validHeat(heat), true)
    const weeks = calendarWeeks(heat).weeks
    assert.ok(weeks >= 52 && weeks <= 54, String(weeks))
  }
})

const shift = (heat, days) => ({ ...heat, start: new Date(Date.parse(heat.start) + days * 86_400_000).toISOString().slice(0, 10) })

test('calendarWeeks with a stale or a missing provider (frozen fixture)', () => {
  // LeetCode kept through a 21-day outage while GitHub refreshed: only the 346 shared days, both providers kept.
  const fresh = shift(stats.github.heat, 21)
  const cal = calendarWeeks(fresh, stats.leetcode.heat)
  assert.equal(cal.start, fresh.start)
  assert.equal(cal.end, '2026-12-08') // the stale LeetCode end
  assert.equal(cal.weeks, 50)
  assert.ok(cal.providers.every(Boolean))
  // A missing provider: the other one alone, over its full year.
  const solo = calendarWeeks(stats.github.heat, null)
  assert.equal(solo.weeks, 53)
  assert.equal(solo.providers[0].active, 70)
  assert.equal(solo.providers[1], null)
})
