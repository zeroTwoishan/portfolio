// Labels computed from the data, so nothing on the page is typed by hand.

import { isDay } from './stats.js'

// "React 19" → "React", "Tailwind CSS v4" → "Tailwind CSS", "Chrome Extensions (Manifest V3)" → "Chrome Extensions"
export const baseName = (s) => s.replace(/\s*\(.*\)$/, '').replace(/\s+v?\d+$/, '')

// "Shipped" if a featured project uses it, "Learning" if the item says so itself, otherwise no label.
export function skillLabel(item, projects) {
  if (/learning|basics/i.test(item)) return 'Learning'
  const used = new Set(projects.flatMap((p) => p.stack.map(baseName)))
  return used.has(baseName(item)) ? 'Shipped' : null
}

const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec']

// Status as of the build date: the month the entry ends in is "Ongoing" if it's the build month, else "Complete".
// `when` is "2025", "Aug 2026" or a range like "Jun–Jul 2026" (the last month counts).
export function logStatus(when, buildDate) {
  const year = Number(when.match(/(\d{4})\s*$/)[1])
  const month = MONTHS.indexOf((when.match(/([A-Za-z]{3})[a-z]*\s+\d{4}\s*$/)?.[1] ?? 'dec').toLowerCase())
  const built = new Date(buildDate)
  return year === built.getUTCFullYear() && month === built.getUTCMonth() ? 'Ongoing' : 'Complete'
}

const DAY = 86_400_000

// LeetCode's submission calendar ({ unixSeconds: submissions }) as one 0–4 level per UTC day from `start`
// to `end` (both "YYYY-MM-DD", inclusive): the same shape GitHub's contribution levels are saved in.
export function calendarLevels(counts, start, end) {
  const perDay = {}
  for (const [ts, n] of Object.entries(counts)) {
    const day = Math.floor((ts * 1000) / DAY)
    perDay[day] = (perDay[day] ?? 0) + n
  }
  let levels = ''
  for (let d = Date.parse(start) / DAY; d <= Date.parse(end) / DAY; d++) {
    const n = perDay[d] ?? 0
    levels += n >= 7 ? 4 : n >= 4 ? 3 : n >= 2 ? 2 : n >= 1 ? 1 : 0
  }
  return levels
}

// ── Activity calendars ────────────────────────────────────────────────────────

const iso = (day) => new Date(day * DAY).toISOString().slice(0, 10)

// A saved heat map: a real "YYYY-MM-DD" start and one 0–4 digit per UTC day.
export const validHeat = (heat) => isDay(heat?.start) && /^[0-4]+$/.test(heat?.levels ?? '')

// Both calendars on one date axis: only the days both valid providers cover, a column per week, Sunday in row 0.
// Every week is kept. Returns null when neither heat map is valid; an invalid one gets `null` in `providers`.
// { start, end, weeks, months: [{ col, label }], providers: [{ columns: [[level|null × 7] × weeks], active } | null] }
export function calendarWeeks(heatA, heatB) {
  const heats = [heatA, heatB].map((h) => (validHeat(h) ? h : null))
  const valid = heats.filter(Boolean)
  if (!valid.length) return null
  const first = Math.max(...valid.map((h) => Date.parse(h.start) / DAY))
  const last = Math.min(...valid.map((h) => Date.parse(h.start) / DAY + h.levels.length - 1))
  if (first > last) return null
  const origin = first - ((first + 4) % 7) // day 0 (1 Jan 1970) was a Thursday
  const weeks = Math.floor((last - origin) / 7) + 1

  const providers = heats.map((h) => {
    if (!h) return null
    const offset = Date.parse(h.start) / DAY
    const columns = Array.from({ length: weeks }, (_, c) =>
      Array.from({ length: 7 }, (_, r) => {
        const day = origin + c * 7 + r
        return day < first || day > last ? null : Number(h.levels[day - offset])
      }),
    )
    return { columns, active: columns.flat().filter((l) => l > 0).length }
  })

  // A label where each month starts (the opening month at column 0), dropping one within 3 columns of the next.
  const months = []
  for (let day = first; day <= last; day++) {
    const d = new Date(day * DAY)
    if (day === first || d.getUTCDate() === 1) months.push({ col: Math.floor((day - origin) / 7), label: MONTHS[d.getUTCMonth()].replace(/^./, (c) => c.toUpperCase()) })
  }
  return { start: iso(first), end: iso(last), weeks, months: months.filter((m, i) => !months[i + 1] || months[i + 1].col - m.col > 3), providers }
}

// SPEC §5b "Activity sizing": the first row that fits the board's content width W.
export function activityLayout(W, weeks) {
  if (W - 144 >= weeks * 20 - 4) return { labels: 'left', cell: 16, gap: 4 }
  if (W >= weeks * 20 - 4) return { labels: 'above', cell: 16, gap: 4 }
  if (W >= weeks * 16 - 3) return { labels: 'above', cell: 13, gap: 3 }
  if (W >= weeks * 13 - 3) return { labels: 'above', cell: 10, gap: 3 }
  return { labels: 'scroll', cell: 12, gap: 3 }
}

// ── Experience and Field notes ────────────────────────────────────────────────

// The tag on an Experience nail: NEXT (incoming), NOW (ongoing), otherwise the start year.
export function tagLabel({ when, status }) {
  if (status === 'Incoming') return 'NEXT'
  if (/Present\s*$/.test(when)) return 'NOW'
  return when.match(/\d{4}/)[0]
}

// The seven Field notes: the `story` milestones, then the first lesson. The opening milestone carries education[0].
// month is the calendar page word ("—" when the milestone has no month), year the board's label.
export function fieldNotes(story, lessons, education) {
  const nn = (i) => String(i + 1).padStart(2, '0')
  const school = education[0]
  const notes = story.map(({ when, what }, i) => ({
    index: i,
    lab: `${nn(i)} · ${when}`,
    year: Number(when.match(/(\d{4})\s*$/)[1]),
    month: when.replace(/\s*\d{4}\s*$/, '').toUpperCase() || '—',
    title: what,
  }))
  if (notes.length && school) {
    const shown = school.notes.filter((n) => !n.confirm).map((n) => n.text) // `confirm` items stay unrendered
    notes[0].education = { degree: school.degree, school: school.school, line: [school.when.replace('Present', 'present'), ...shown].join(' · ') }
  }
  const lesson = lessons[0]
  if (lesson) {
    const i = notes.length
    notes.push({ index: i, lab: `${nn(i)} · Lesson`, year: 'LESSON', month: 'NOTE', title: lesson.title, what: lesson.what, learned: lesson.learned })
  }
  return notes
}

// MOTION §14: the last note whose cached text top (page coords) is at or above the reading line; 0 before any.
export function activeNote(tops, scrollY, viewportH, line = 0.55) {
  const y = scrollY + line * viewportH
  let active = 0
  tops.forEach((top, i) => {
    if (top <= y) active = i
  })
  return active
}
