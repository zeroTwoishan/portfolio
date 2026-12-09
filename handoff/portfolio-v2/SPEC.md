# Portfolio V2: design spec

Approved by Ishan on 8 Dec 2026, revised after Codex's review the same day, and revised again on 9 Dec 2026 (**Revision 2**: profile rail, Field notes, Activity board, portrait silhouette, ASK ISHAN; README, "Revision 2", and the four `R2…` boards). Motion is specified separately in [MOTION.md](MOTION.md). Where this file and an older board disagree, this file and the two **Review fixes** boards win (README, "Decisions after review").

- **Design canvas:** https://claude.ai/artifact/8KDY4MAX3yYxqTJFm8HWos (private to Ishan; the same boards are in `reference/design-boards/`).
- **Visual reference:** frames in `reference/frames/`. The source recording (`.agent/Screen Recording 2026-12-06 004623.mp4`) stays on Ishan's machine and is not committed; the frames are enough to build from.
- **Direction:** 90% the recording (burnt-orange hero, heavy uppercase type, generous spacing, light / dark / orange section rhythm), 10% ours (the hanging-object motion system).

## 1. Section order

Hero → About → Experience → Projects → Skills → Field notes → Credentials → Contact → Footer (revealed from underneath). Revision 2 replaced Education with Field notes.

| # | Section | Background | Title |
|---|---|---|---|
| 1 | Hero | orange | (pendulum headline) |
| 2 | About | paper | MEET / ISHAN. |
| 3 | Experience | ink | EXPERIENCE |
| 4 | Projects | paper | PROJECTS |
| 5 | Skills | paper, same band as Projects | SKILLS |
| 6 | Field notes (Revision 2; was Education) | **ink**, so the orange date card reads | FIELD NOTES |
| 7 | Credentials | paper | CREDENTIALS |
| 8 | Contact | ink, rounded bottom corners, shadow | LET'S TALK. |
| 9 | Footer | orange, sits under Contact | ISHAN / KESHARI wordmark |

## 2. Colour

| Token | Hex | Use |
|---|---|---|
| `--orange` | `#E8693F` | hero, footer, the Field notes date card, accents, primary button |
| `--ink` | `#1F1612` | text on light, dark sections, chips, tags |
| `--paper` | `#F3F0EA` | light sections, text on ink |
| `--white` | `#FFFFFF` | the hero's "Ask…" line only |
| `--muted-paper` | `#6A5E55` | secondary text on paper |
| `--muted-ink` | `#B3A79E` | secondary text on ink |
| `--body-ink` | `#E4DDD5` | body text on ink |
| `--rule-ink` | `#3A2E27` | rules and the timeline track on ink (decorative only) |
| `--field-ink` | `#857870` | form-field borders on ink: 4.2:1 against ink (review finding 6) |
| `--rule-paper` | `#D9D2C8` | rules on paper |
| intro wall face / lit face | `#2A201B` / `#5E4E44` | intro only |
| intro extrusion dark / lit | `#130D0A` / `#2B211C` | intro only |

Contrast:
- Ink on orange is 5.5:1, fine for body text.
- White on orange is 3.2:1, so white is used only at display sizes (36 px or more, weight 900).
- Orange is never used for small text on paper.
- Body text on ink is always `--body-ink` at full opacity (13.2:1). No reading state dims it.
- Placeholders on ink are `--muted-ink` (7.6:1); typed text is `--paper`.

**Focus rings** (`:focus-visible`, 2 px solid, offset 3 px, the element's own radius):

| Background | Ring | Contrast |
|---|---|---|
| paper | `--ink` | 15.6:1 |
| orange | `--ink` | 5.5:1 |
| ink | `--orange` | 5.5:1 |

Never an orange ring on paper (2.8:1).

**No glows, gradients or blur anywhere.** Ishan rejected them as "slop". Light and depth come from hard edges, flat fills and hard shadows.

## 3. Type

**One family: Archivo (variable, with the `wdth` axis).**
- Import `@fontsource-variable/archivo/wdth.css` (family `'Archivo Variable'`). The package's default import has the weight axis only, so `font-stretch: 112%` would do nothing with it.
- In `scripts/prerender.mjs`, replace the three V1 preload patterns with one for the Latin width file (`archivo-latin-wdth-normal-*.woff2`), keep the "throw if missing" check, and confirm in the built `dist/index.html` that the preloaded file is the one the page uses at 900 weight and 112% width.
- Measure every headline box only after `document.fonts.ready` (and again if the face loads late): fallback-font widths are wrong for the wipe.
- Remove V1's Big Shoulders, Hanken Grotesk, Martian Mono and Instrument Serif once nothing uses them.

| Role | Size desktop / mobile | Weight | Other |
|---|---|---|---|
| Display (hero line, section titles, wall name, footer wordmark) | see below | 900 | `font-stretch: 112%`, uppercase, `letter-spacing: -0.02em`, `line-height: 0.9` |
| Hero headline | 96 / 30 px at 1440 / 390 | 900 | display. Stepped down until the wipe geometry passes: desktop 96 → 64 by 4, tablet 64 → 40 by 4, phones 36 → 28 by 2 (MOTION.md §2). |
| Section title (h2) | 104 / 40 px | 900 | display. ≥ 1024: `clamp(3rem, 7.2vw, 6.5rem)`. Under 1024: content width ÷ 8.5, capped at 6.5rem, so the longest title ("CREDENTIALS", ≈ 8.4 em) fits on one line: 40 px at 390, 32 px at 320. |
| Footer wordmark | fitted, at most 200 / 58 px (§5b, §5c: 57 / 52 / 45 px at 390 / 360 / 320) | 900 | display, `line-height: 0.84` |
| Item title (h3) | 22–24 / 20–21 px | 800 | |
| About paragraph | 19 / 17 px | 400 | line-height 1.6 |
| Body | 15–16 px | 400 | line-height 1.55 |
| Meta, dates | 13 / 12 px | 400 | |
| Label | 12 / 11 px | 600 | uppercase, `letter-spacing: 0.14em` |
| Nav wordmark | 17 / 15 px | "Ishan" 800, "Keshari" 400 | |
| Split-flap digits | 32 / 26 px | 900 | tabular |

Use `text-wrap: balance` on titles.

## 4. Layout and spacing

| Item | Value |
|---|---|
| Content max width | 1200 px |
| Side gutter | 24 px under 768 (as on the Mobile board); `clamp(32px, 8vw, 120px)` from 768 |
| Section padding (block) | 144 / 88 px |
| Title to content | 80 / 48 px |
| Projects → Skills (one paper band) | 72 + 72 / 44 + 44 px |
| Timeline date column | 200 px + 40 px gap (stacks on mobile) |
| Project grid | 2 columns, gaps 64 × 80 (1 column on mobile) |
| Credentials grid | 3 columns, gap 56 (stacks on mobile) |
| Hero | `100svh`, min 640 px |
| Nav height | 88 / 68 px |
| Radii | chip 10, input 10, hero tag 26, portrait frame 64 (36 on mobile), contact bottom corners 48 (28 on mobile) |
| Touch targets | 44 px or more |

Breakpoints:
- **Desktop ≥ 1024:** full nav, physics skills pile, hover previews.
- **Tablet 768–1023:** desktop layout (two-column grids), but the page-drop **menu**, inline project previews, the "drop into place" skills and the touch hero geometry.
- **Mobile < 768:** single column.
- One rule decides all of these: **under 1024 px is "compact"**. MOTION.md uses the same breakpoint everywhere (review finding 2).

## 5. Sections

### Hero
- **Nav:**
  - wordmark: a 24 px ink square with "IK" in orange, then "**Ishan** Keshari";
  - links: About, Experience, Projects, Skills, **Field notes** (`#field-notes`; Revision 2, was Education);
  - an ink "CV ↓" pill linking to `public/resume.pdf`.
  - Under 1024: wordmark, CV pill, and a 44 px Menu button, fixed at the top right outside the page layer (MOTION.md §10).
  - No JavaScript, under 1024: no Menu button. The header shows a plain row of section links (About … Contact) that scrolls sideways. See the `FixesAccess` board.
- **Headline:** two stacked layers wiped by the pendulum cord (MOTION.md §2).
  - Layer A, white: one short line that is always the "answer".
  - Layer B, ink: two to four rotating lines it answers.
  - **The boards show the reference wording** ("ASK DANIEL." / "NEED PRODUCT-LED GROWTH?" / "NEED SEO & CONTENT?") only to demonstrate the wipe. Don't ship it.
- **Final headlines (Ishan's decision 5): Claude Code writes them.**
  - Source: `bio`, `story`, `projects` and `skills` in `src/data/projects.js`, and the technical work they describe (Darkroom's server pipeline, XCEED's auto-graded code, LitGit, CineScope, LeetCode in C++, learning ML).
  - Claude Code has freedom over the wording.
  - **Honest:** every line must be true from the repo. No invented clients, numbers or claims.
  - **No chatbot hint** in the questions: nothing that implies the deferred Ask Ishan AI, so no "Ask me anything"-style promise.
- **Layer A is fixed by Ishan (Revision 2): "Ask Ishan"**, shown as ASK ISHAN by the display style, **no period**. In `headlines.answer` it replaces "Hire Ishan". It is copy only: no input, no chat, nothing that answers back. The four questions Claude Code wrote stay as they are. At 6.68 em it is narrower than "Hire Ishan" (7.05 em), so the union box can only shrink; re-run the geometry test and report the fit table again.
  - **Readable mid-swing.** Limits are in em of Archivo 900 at 112%, because capitals vary a lot in width:
    - Layer A is one line. Each question is 2–4 lines.
    - To swing on every phone from 360 px up, keep the widest line of Layer A and of every question at **7.2 em or less (about 9 capitals)**. At 390 px the 4-line limit is 8.2 em; at 320 px it is 5.65 em.
    - Wider copy is allowed. A screen where no headline size passes the geometry simply gets the **static composition** (the reduced-motion hero: whole headline white, first question as an ink kicker, no swing and no button). A reduced-motion visitor gets the same composition with a "Swing it" button only where a swing fits (MOTION.md §2). With the reference wording that happens at 360 and 320 px, and that is acceptable.
    - The static composition itself must fit at 320 px without wrapping on its own.
    - Check with `reference/tools/hero-geometry.mjs` (`fitHeadline`), then with the real component at 320, 360, 390, 430, 820, 1024 and 1440 px.
  - **Line breaks:** set by hand, in the data. Nothing may wrap on its own or hyphenate unexpectedly.
  - **Where:** one exported array in `src/data/projects.js`, with the line breaks in the data.
  - **In the PR:** list the lines for Ishan to read.
- The real `<h1>` holds readable text ("Ishan Keshari, full-stack developer"). Both visual layers are `aria-hidden`, and screen readers get the questions as visually hidden text once, not on every swap.
- **Foot:** the label "FULL-STACK DEVELOPER · LEARNING ML", then the email as a link.
- **Swing control** (review finding 4): a stationary pill at the hero's bottom right (desktop: right 48, bottom 40; phones: right 20, bottom 24), ink outline, 44 px tall, Archivo 12 px 800. It reads "❚❚ Pause swing", "▶ Play swing" or, on touch after the automatic swings, "↻ Swing again". It replaces the reference's "Scroll ↓". Behaviour: MOTION.md §2.

### About
- Title "MEET / ISHAN.", then `bio.about` from `src/data/projects.js` (348 comes from `stats.json`).
- Hanging portrait on the right:
  - a thin cord from the section's top edge, a ring, and a 280 × 340 frame with a 4 px ink border and 64 px radius;
  - image `public/media/portrait/ishan-crop-*`, `object-fit: cover`;
  - the hard shadow `0 34px 44px -22px rgba(31,22,18,.5)` is a shadow, not a glow;
  - **Revision 2: the shadow belongs to the rounded frame only**, never to the `<figure>` that also holds the ring. The frame carries the border, the photo and the shadow, so all three turn together through the swing and the silhouette stays one rounded shape. The figure has no shadow and no background; the frame's background is ink, so anti-aliased corner pixels are dark. The ring and the cord stay above the frame. See `R2PortraitHero`.
- Mobile: the portrait is 148 × 180, beside the title.

### Experience (ink)
- **Revision 3:** Tags on the timeline, see §5b.
Vertical timeline: a 1.5 px `--rule-ink` line with 10 px orange square markers. Each entry has a date, a role (h3), the org in muted text, a description, and bullets with 6 px orange squares.
1. **Dec 2026 – Jan 2027 · Incoming.** Research Intern (Winter), NLP Lab · IIT Bhubaneswar. "LLM output annotation under Dr. Abhik Jana." **Confirmed by Ishan (decision 1): use exactly this wording, dates and status.**
2. **Aug 2026 – Present.** Full-Stack Developer, Team XCEED · NIT Jalandhar.
   - Description, from the updated résumé (`public/resume.pdf`): "Core contributor to the Learning module of XCEED, the institute's in-house platform for attendance, timetables and teaching (web, Android and iOS), with 260+ GitHub contributions to the team's repositories in 2026."
   - Four bullets as on the Main board, from the XCEED talking points in `projects.js`.
   - **Update the shared data too:** the XCEED `role` string in `src/data/projects.js` still says "170+ contributions to the team repos". Change it to the résumé's scoped, dated wording ("260+ GitHub contributions to the team's repositories in 2026") so every place that reads it agrees. Experience reads its text from that data.
   - This figure is résumé copy. It is not one of the Credentials counters and never feeds them.

Add an `experience` array to `src/data/projects.js`, not hard-coded JSX.

### Projects (paper)
- **Revision 3:** Card tilt, see §5b.
- A 2-column grid of the four `projects` (Darkroom, XCEED Learning, CineScope, LitGit), in that order.
- Each card: a 1.5 px ink top rule, title (h3 24 px), and a right-aligned label "2026 · Live", "In use" or "From repo".
- **Then one engineering decision** (the creative 10% after review): Archivo 800, 17 / 16 px, `--ink`, one or two short sentences, max 44 ch. Add a `decision` field to each project in `projects.js`:

  | Project | Decision |
  |---|---|
  | Darkroom | Preview edits in the browser. Render once on Apply. |
  | XCEED Learning | Run lab code in the browser. Grade it against hidden tests. |
  | CineScope | Two APIs, one search. TMDB and AniList share one card. |
  | LitGit | Commit each accepted solution. Backfill the rest in one sync. |

  Each line is backed by the repo or the résumé (Darkroom's live preview and single server-side Apply; XCEED's hidden test cases; `projects.js`'s "one search and one card layout"; LitGit's auto-commit and bulk sync). Claude Code may tighten the wording but must keep each one true.
- Then the summary, a short stack line (`--muted-paper`, 13 px), and links "Live demo ↗" / "Repository ↗" (only those that exist).
- **Preview:** ≥ 1024 with a fine pointer, the hover preview (MOTION.md §5). **Under 1024, every card shows its preview inline**, between the decision and the summary: 16:10, radius 14, 3 px ink border, `loading="lazy"`.
  - Darkroom inline: the still poster, never the animated WebP. Generate the poster from the **last** frame of `darkroom.webp` (the finished edit), not the first: change `scripts/images.mjs` accordingly and say so in the PR.
  - LitGit (no screenshot): a small static diagram, **"Two ways into one repo"**, built in HTML/SVG, not an image. Lane 1: "Accepted on LeetCode" → "1 commit: problem, code, runtime and memory". Lane 2: "Bulk sync, past solutions" → "Background tab, rate-limited for GitHub". Both arrows end at "GitHub repo". Footnote: "Works on LeetCode.com and LeetCode.cn". It replaces "Clip coming", and is also LitGit's desktop hover preview. Every phrase comes from the résumé. It is `role="img"` with an `aria-label` that says the same in one sentence. See the `FixesHero` board.

### Skills (same paper band)
- **Revision 3:** collision sound and the sound switch, see §5b.
- Title, then 24 ink chips (the orange "Learning ML" chip is the accent), from `skills` in `projects.js`. Always a `<ul>`.
- **≥ 1024: a resting physics pile** in a 230 px container, at most 6 rows (4 at 1200 px, 5 at 860 px).
- **Under 1024: the wrapped list is the final state.** The chips "drop into place" into their own slots (MOTION.md §7). Height follows the content: 8 rows at 390 px, 10 at 320 px. Chips 36 px tall, gap 10.
- SSR, no-JS and reduced motion show the wrapped list (gap 10) at every width.
- References in `reference/data/`: `skills-pile-desktop-1200x230.json` (the pile), `skills-slots-mobile-342.json` and `-272.json` (the wrapped slots at 390 and 320). For comparison only: production measures real chip widths.

### Field notes (ink) · Revision 2, replaces Education
- **Revision 3:** the wall calendar replaces the desktop date card, see §5b.
Boards: `R2FieldNotes` (live desktop prototype, storyboard, phone), `Main`, `Mobile`. Motion: MOTION.md §14.
- **Section:** `id="field-notes"`, ink, `on-ink`. Title "FIELD NOTES" (h2, same title rule; 7.93 em fits under CREDENTIALS' 8.62). Keep an empty `id="education"` anchor at the section's top so old links still land here.
- **Notes:** an `<ol>` of seven notes, in this order:
  1. the six `story` milestones (2025 → Nov 2026);
  2. the Darkroom lesson, `lessons[0]`: "Free hosting goes to sleep", with its `what` paragraph and its `learned` paragraph (prefixed "Learned:"), always visible, no disclosure toggle.
- **Opening milestone (01, "2025") carries the NIT Jalandhar detail** that Education used to show, from `education[0]`: "B.Tech, Instrumentation and Control Engineering" / "Dr B R Ambedkar National Institute of Technology Jalandhar" / "2025 – present · CGPA 8.44". The CGPA stays public (decision 2). "NITJ Data Science Club" stays flagged and unrendered until Ishan confirms.
- **Note typography (desktop):** lab line "01 · 2025" (11–12 px, 0.14em, `--muted-ink`; orange on the active note), then the milestone in Archivo 800 30 / 1.2 `--paper`, max 560 px; detail 15 / 1.6 `--body-ink`. A 9 px square marker 26 px left of the lab line: `--rule-ink`, orange when active. **Every note is always fully legible** (no dimming), as in Experience.
- **Desktop (≥ 1024):** two columns: 368 px for the date card, then the notes (column gap 96). Each note is at least 56vh tall with its text vertically centred, so one note at a time sits beside the card.
- **The date card** (decorative, `aria-hidden`), sticky in its column, centred in the viewport (`top: calc(50vh − 165px)`, at least 96 px):
  - 320 × 252, orange, radius 18, shadow `0 18px 30px −16px rgb(0 0 0 / .6)`. Two ink eyelets (10 px) 36 px in from each side, 8 px down.
  - It hangs on **two short cords**: 1.5 px `--muted-ink`, 64 px, from two nails (10 px `--muted-ink` rings) at the top of the sticky block. Cards and cords move as one sticky unit.
  - Content: counter "01 / 07" (lab, right-aligned, tabular); the **month** (Archivo 900 / 112%, 40 px, one 36 px roll window: "—", "JUN–JUL", "AUG", "SEP", "OCT", "NOV", then "LESSON"); the **year** (80 px, four digit windows 60 px wide and 74 px tall, plus one word window for "NOTE").
  - The 2025 milestone has no month in the data, so its month window shows "—" until Ishan supplies one (README, Revision 2, question 2).
- **Under 1024 (phones and tablets):** *superseded by the compact calendar (§5c); this layout remains the no-JS fallback.* No sticky card; it reads with ordinary scrolling. The year appears as a large orange heading where it changes (Archivo 900 / 112%, 56 px: "2025", then "2026" after a `--rule-ink` hairline). Each milestone shows its own date in its lab line (orange), then the milestone at 20 / 1.3 800. The lesson ends the section as **the orange card itself**: full width, hanging on two 51 px cords from two nails, with "07 · LESSON · DARKROOM", "NOTE" (64 px), the title (22 px 800) and both paragraphs (15 px, ink on orange 5.5 : 1).
- **No JS:** the card needs the active note, so it is not rendered; desktop falls back to the phone layout. **Reduced motion:** the card still sticks; its text changes instantly.

### Credentials (paper) · Revision 2: Achievements and the Activity board
Boards: `R2Activity` (settled desktop with a playable entrance, storyboard, phone, missing and zero states), `Main`, `Mobile`. Motion: MOTION.md §15.
- **Achievements** first: h3 with a 1.5 px rule, then the two items side by side (three columns on desktop, one on phones): Qualified JEE Advanced (2025); Smart India Hackathon 2026, selected after the NIT Jalandhar internal round.
- **Languages** stay flagged and unrendered until Ishan confirms; if confirmed, they become the third Achievements-row column.
- **Activity board**, 72 px below (56 on phones). It replaces the "Coding profiles" column. Layout follows V1's "Exposure data" panel; style is V2's.
  - **Header:** "Activity" (h3, 17 px 800) with the 1.5 px ink rule; right-aligned "Updated 8 Dec 2026" from `github.updatedAt` (fall back to `leetcode.updatedAt`; omit if neither).
  - **Counters**, in this order, each from its own provider in `stats.json`:
    | Label | Field |
    |---|---|
    | LeetCode solved | `leetcode.solved` |
    | GitHub contributions, last year | `github.contributionsLastYear` |
    | PRs authored | `github.prsAuthored` |
    | **PRs merged** | `github.prsMerged` (not "Merged into main": the data doesn't say which branch) |
    | Public repos | `github.publicRepos` |
    Desktop: a 3-column grid, 48 px column gap, 84 px rows with a 1 px `--rule-paper` line under each; lab label left (max 150 px), split-flaps right (34 × 50, 32 px). Under 1024: label above the flaps, 2 columns under 768 and 3 from 768; flaps 26 × 38, 23 px. Snapshot values: 348, 441, 96, 91, 14.
  - **Difficulty:** "LeetCode by difficulty, almost all in C++ · Profile ↗" (link to the LeetCode profile), then a 12 px bar (radius 6, track `#E6E0D7`) with segments `flex-grow` = easy / medium / hard and 2 px gaps: Easy `--muted-ink`, Medium orange, Hard ink. Legend below as real text: "● Easy 163  ● Medium 173  ● Hard 12" (colour is never the only cue). A 0 keeps its legend entry and has no segment.
  - **Calendars:** GitHub "daily contributions" (ink levels) and LeetCode "daily submissions" (orange levels), **one above the other on one shared date axis**, a column per week, Sunday on top, from `heat.start` + `heat.levels` (one digit 0–4 per UTC day). If the two providers' ranges differ, show only the dates both cover.
    - Level colours on paper: 0 `#E6E0D7`; GitHub 1–4 `#C8C3BD #9C958F #5E5550 #1F1612`; LeetCode 1–4 `#F1C3AE #EDA283 #EA8661 #E8693F`. Cells radius 3.
    - *(Sizes superseded by §5b “Activity sizing”, after Codex's Revision 3 review.)* ≥ 1024: the whole range (53 weeks in the snapshot), 16 px cells, 4 px gaps, a 120 px label column on the left ("GitHub" 15 px 800, "daily contributions", "70 active days"), month labels (11 px `--muted-paper`) above the top calendar only, and the first and last dates under the axis.
    - 768–1023: as many whole weeks as fit at 10 / 3 px, latest kept (53 at 820). Under 768: the latest weeks that fit at 10 / 3 px, at most 26 (26 at 390, 21 at 320); the label sits above each calendar ("GitHub" … "70 active days in the year"), and a caption says "Last 26 weeks, to 8 Dec 2026. Wider screens show the whole year." Drop a month label that would sit within 3 columns of the next.
    - "Active days" = days with level > 0, computed from the data, never typed.
  - **Missing and zero:** a value is available when it is a whole number ≥ 0. Anything else (absent, `null`, fractional, negative) removes its tile, its sentence clause and anything drawn from it, and the grid closes up. Zero is always shown. A missing LeetCode provider removes LeetCode solved, the difficulty block and the LeetCode calendar; a missing `heat` removes that calendar only.
  - **Accessibility:** one visually hidden sentence for the five counters (extend `statsSentence`): "348 LeetCode problems solved, 441 GitHub contributions in the last year, 96 pull requests authored, 91 pull requests merged, 14 public repositories." The flaps and calendars are `aria-hidden`; the legend and the calendar captions are real text.
  - **Data guard:** Codex's build review found that `scripts/stats-guard.mjs` accepts impossible PR pairs and malformed calendars. Those fixes (merged ≤ authored, valid levels 0–4 and dates) land before or with this board, because it now shows all five numbers and both calendars.

### Contact (ink)
- **Revision 3:** the notepad sheet, see §5b.
- Title "LET'S TALK.", then the label "LOCATION" and "Jalandhar, India".
- Outline pill links: GitHub ↗, LinkedIn ↗, LeetCode ↗, **Email ↗** (`mailto:`, Revision 2), in the rail's order. Under 1024 these and the footer row carry the profile links the rail carries on desktop.
- Form: Name and Email (2 columns), Message (full width), and an orange "Send message" button.
  - Keep the existing Formspree endpoint and the email fallback from `ContactForm.jsx`.
  - Inputs are 48 px tall with a 1.5 px `--field-ink` border (4.2:1), placeholder `--muted-ink`, typed text `--paper`, 16 px text on mobile. Focus: the orange ring.
- The IK tag hangs at the right edge of the section (MOTION.md §6).
- Bottom corners: 48 px (28 px on mobile), with shadow `0 40px 60px -30px rgba(0,0,0,.6)`. It sits above the footer.

### Footer (orange, revealed)
- **Revision 3:** the chime wordmark, see §5b.
- "ISHAN / KESHARI" in ink, fitted to the content width (at most 200 px desktop, 58 px phone; §5b, §5c).
- A link row in the rail's order (Revision 2): GitHub ↗, LinkedIn ↗, LeetCode ↗, Email ↗, Back to top ↑.

### Profile rail (desktop ≥ 1024) · Revision 2
Board: `R2Rail`. Motion: MOTION.md §13. Reference: V1's `SocialRail` in `src/components/Footer.jsx` on `main`.
- `<nav aria-label="Profiles">`, `position: fixed`, centred in the left gutter (`left: calc(var(--gutter) / 2 − 22px)`), 28 px above the viewport bottom; above sections, below the intro stage and the menu. Not rendered under 1024 or without JS.
- Four links, in this order: **GitHub, LinkedIn, LeetCode, Email**. Each is a stationary 44 × 44 hit area, 4 px apart. GitHub, LinkedIn and LeetCode open in a new tab ("GitHub (opens in a new tab)" …); Email is `mailto:` ("Email ivankaishan09092007@gmail.com").
- Marks, 22 px, from V1's `TechIcon`: Simple Icons GitHub and LeetCode (filled), V1's drawn "in" for LinkedIn (filled) and its envelope for Email (stroke 1.8). No brand colours: ink over orange and paper, paper over ink.
- A 1 px line, 56 px long, 12 px below Email, in the marks' colour at 55%.
- **Over any background, and across a boundary:** two visual copies of the marks and line (ink and paper, `aria-hidden`) are clipped to the light and dark bands behind the rail, so a section boundary splits the rail at its exact position (even through a mark). Only one set of real links exists, and they are transparent hit areas.
- **Hover / focus:** the active mark tilts; a short label pill ("GitHub", "LinkedIn", "LeetCode", "Email"; 28 px, Archivo 12 / 800, `aria-hidden`) appears 6 px to the right of the hit area, in the rail's tone (ink pill / paper text over light, paper pill / ink text over ink). Focus ring: 2 px on the 44 px square, radius 12, offset 2; ink over light, orange over ink.
- **Gives way** when the footer's link row is actually uncovered (MOTION.md §13), and is `inert` while gone.
- "© 2026 Ishan Keshari" right-aligned (below the links on mobile).

## 5b. Revision 3 additions · 9 Dec 2026

Boards: `R3Ideas` (A calendar, B skills sound, C depth) and `R4More` (3 corner peek, 4 tear-off send, 5 wind-chime footer, 6 Experience tags). Motion: MOTION.md §16. Everything in §5 stays unless it is replaced here.

### Header: the sound switch
- A "Sound off" / "Sound on" button (`aria-pressed`), outline pill, 12 / 800, with a small speaker mark drawn inline (no dependency).
  - ≥ 1024: between the section links and the CV pill.
  - Under 1024: in the menu, below the section links.
  - The Skills header shows the same switch (same state).
- Off by default. Not rendered without JS or under reduced motion (MOTION.md §16.0).

### Experience: tags on the timeline
- Each entry's 10 px orange marker stays where it is as the **nail**. A tag hangs from it on an 18 px cord (1.5 px `--muted-ink`), centred on the timeline line:
  - 58 × 28, orange, radius 8, shadow `0 6px 10px −4px rgb(0 0 0 / .55)`;
  - a 6 px hole ringed in 1.5 px ink near its top;
  - the label: Archivo 12 / 900, 0.08em, ink.
- **The label comes from the data:** **NOW** for an ongoing role ("Present"), **NEXT** for `status: 'Incoming'`, and the start year for a past role. Today that gives NEXT (IIT Bhubaneswar) and NOW (XCEED).
- The tag is `aria-hidden`; the dates already say it.
- The date text moves from 32 px to **56 px** right of the line, to make room for the tag.

### Projects: depth
- At ≥ 1024 with a fine pointer, cards tilt toward the pointer, with their content at depth (MOTION.md §16.4). Same grid, content and links.

### Field notes: the wall calendar (desktop ≥ 1024)
Replaces §5's date card on desktop. The notes, their order and content, the 55% rule, the phone layout and the no-JS fallback are unchanged.
- **The sticky block** fills the viewport height (`top: 0; height: 100vh`) in the 368 px column.
- **The calendar** is centred vertically in that block (`top: max(96px, 50vh − 156px)`). It hangs from the **top of the viewport** on two 1.5 px `--muted-ink` cords that end at its two binding rings. (The header is part of the hero and scrolls away with it, so nothing is layered over the cords.)
- **The board:** 320 × 312, orange, radius 16, shadow `0 18px 30px −16px rgb(0 0 0 / .6)`.
  - Two binding rings: 10 × 18, radius 5, 2 px ink border, paper fill, 31 px in from each side and 6 px above the top edge.
  - The year is printed on the board: Archivo 900 / 112%, 40 px, ink, at (22, 24), in a 276 × 36 roll window. It reads 2025, 2026, then LESSON on the last page.
- **The pad:** 292 × 214 at (14, 72), radius 10, paper.
  - Beneath the top page, a stack of the remaining pages shows as thin edges: one per page still to come, each 2 px lower and 1 px narrower per side, alternating `#E6E0D7` / `#F3F0EA`, outlined `0.5px rgb(31 22 18 / .25)`. It thins as you go.
- **Each page:**
  - lab "Field note" (or "Lesson · Darkroom") top-left in `--muted-paper`;
  - the counter "01 / 07" top-right (lab, tabular);
  - the month bottom-left, Archivo 900 / 112%, sized `min(76px, 248px ÷ the word's width in em)`.
  - Pages, in order: —, JUN–JUL, AUG, SEP, OCT, NOV, NOTE.
  - The "—" stays until Ishan gives the 2025 joining month (README, Revision 2, question 2).
- **Notes** are at least **70vh** tall (the lesson 78vh) with their text centred, and use `scroll-snap-align: center` (MOTION.md §16.1).
- The calendar is decorative (`aria-hidden`), as before.
- **Next note** (after Codex's review): a real `<button>` 34 px below the calendar, in the sticky column. It is a 44 px pill with a 1.5 px `#8C7F76` outline and `--paper` 13 / 800 text, reading "Next note ↓", and "Credentials ↓" on the last note. A visually hidden polite live region beside it says "Field note n of 7", once per settled note. A click on the calendar triggers the same action (MOTION §16.1).
- **Credentials ↓** (after Codex's mobile review): goes to the real Credentials section and, once scrolling settles, focuses its heading (the section's existing `<h2>`, given `tabindex="-1"`; `focus({ preventScroll: true })`). The heading gets the site's focus ring when focused this way. Activating the NOTE page does nothing.
- The 2025 page stays year-only ("—") until Ishan supplies the joining month (confirmed).

### Activity sizing (after Codex's Revision 3 review: replaces the calendar sizes in §5 Credentials)
Choose the layout from the board's own content width W (ResizeObserver), never the viewport. Take the first row that fits:

| W | Labels | Cells / gap | Weeks |
|---|---|---|---|
| W − 144 ≥ 53 × 20 − 4 (1440: W 1210) | left column, 120 + 24 | 16 / 4 | all |
| W ≥ 53 × 20 − 4 = 1056 (1280: W 1075) | above each calendar | 16 / 4 | all |
| W ≥ 53 × 16 − 3 = 845 (1024: W 860) | above | 13 / 3 | all |
| W ≥ 53 × 13 − 3 = 686 (820: W 689) | above | 10 / 3 | all |
| otherwise (phones) | a legend above | 12 / 3 in one horizontal scroller (§5c) | all, opening at the latest week |

- Use the real column count (53 in the snapshot), not a constant.
- Captions give each provider's **full-window** total ("70 active days, 7 Dec 2025 – 8 Dec 2026"), computed from the data.
- If a layout ever shows fewer weeks than exist, a separate axis caption names the visible range.
- The data guard lands first (build review), and the heat strings are validated before layout: digits 0–4, contiguous UTC days, no gaps, so later dates can't shift.
- An incomplete easy / medium / hard breakdown omits the bar and keeps the legend text.
- Fix: the R2Activity caption now says 70, not 69.


### Contact: the notepad sheet
The Message field becomes a sheet of a notepad. Name, Email, the button and the Formspree behaviour are unchanged.
- **The pad** is 200 px tall (164 px under 768). From the top:
  - an orange binding strip, 16 px, radius 6 6 2 2;
  - the sheet (paper) from 14 px down, radius 0 0 10 10, with a 2 px dotted `#B3A79E` perforation 5 px below its top, inset 10 px;
  - two under-sheets peeking out below and to the right: `#E6E0D7` (inset 2 px, 4 px lower) and `#D9D2C8` (inset 4 px, 8 px lower).
- **The `<textarea>`** sits on the sheet, 12 px below its top:
  - transparent, no border, padding 10 / 16;
  - ink text, Archivo 16 / 1.5; placeholder `--muted-paper` (5.6 : 1 on paper);
  - `resize: none`.
  - Its label "Message" stays above the pad as now.
  - **Focus:** a 2 px ink ring around the sheet (the "ink on paper" rule), never orange on paper.
- After a confirmed send, the sheet tears off (MOTION.md §16.5) and the fresh sheet underneath is empty.

### Footer: the chime wordmark
- "ISHAN" / "KESHARI" become individual letters hanging from two rods (MOTION.md §16.6). Their size is fitted from the measured letters: `min(200, floor(178 × W ÷ need))` at ≥ 1024 (200 at 1440, 181 at 1280, 144 at 1024) and `min(58, …)` below (§5c). `letter-spacing: 0` on the letters.
- Letters are 8 px apart (scaled), instead of the −0.02em tracking, so they can swing.
- The footer grows by the rods and threads: about 45 px above each row on desktop.
- The name stays real, visually hidden text; the letters are `aria-hidden`.
- The link row and the "©" line are unchanged and stay clear of the swinging letters (|φ| ≤ 0.45 rad never reaches them).

## 5c. The mobile pass (under 1024) · 9 Dec 2026, after Codex's Revision 3 review

Boards: `R5Phone390` (the whole page), `R5Phone320` (the tightest layouts), `R5Walkthrough` (touch moments), `R5FieldNotesPhone` (live), `R5Activity` (sizing) and `R6FooterFit` (the measured footer fit, correction pass). Motion: MOTION.md §17. Gutter 24 px; section titles `content width ÷ 8.5` (40 px at 390, 32 px at 320). Everything below is a **recommendation for review**, except where it says *confirmed*.

### Hero
- **390:** the measured swing at 30 px, ±7°; two automatic swings on touch, then "Swing again"; Pause at the bottom right (44 px).
- **320:** with the reference wording, the geometry fails, so the static composition: the questions on one line, ASK ISHAN and the tag. **No "Swing it"** (no swing fits, so there is nothing to start). The real headlines from Claude Code may swing from 360 up if each line is ≤ 7.2 em (unchanged from §5).
- **Reduced motion where the geometry passes** (e.g. 390): the same still composition **plus "Swing it"** (44 px pill under the tag), which plays one supervised swing. This is the only state that shows the button (`R5Phone320`, second frame).
- **Production sizes** come from the final ASK ISHAN headline array and the union measurement (MOTION §2, Geometry), not from the reference wording on the boards.

### About
- The 148 × 180 portrait beside the title at ≥ 360. **Under 360: 128 × 156**, so the title (120 px at 32 px) and portrait fit 272 px with a 12 px gap.

### Experience
- A **sticky bar** replaces the sticky title: a 34 px pill, `--rule-ink` fill, "EXPERIENCE" (lab, `--paper`) left and "01 / 02" (lab, orange, tabular) right, 12 px from the top. It is `aria-hidden`; the h2 stays in the flow above it.
  - Why: EXPERIENCE at 40 px is 305 of 342 px, so the counter can't sit beside the title at any phone width.
- The list sits 10 px in, with a 24 px left padding; text starts 34 px right of the line.
- **Tags** are 44 × 24 (radius 7, label 10 / 900) on a 14 px cord, centred on the line.

### Projects
- Each inline preview (16:10, 3 px ink border, radius 12) gets a hard shadow `0 6px 0 rgb(31 22 18 / .16)`, so it hangs slightly off the page.
- **Darkroom** shows its poster with a real "▶ Play clip" button (44 px tall, ink pill, 10 px from the bottom left of the image). It plays the animated WebP in place. Nothing autoplays (MOTION §17.3).
- The press feedback is transform-only (MOTION §17.3).

### Skills
- The Skills header carries the sound switch (same state as the menu's): "Sound off" pill, 36 px, right-aligned with the title. It fits at 320 (title 146 px + pill 104 px).

### Field notes: the compact calendar
Replaces §5's phone layout (year headings and the hanging lesson card); that layout stays as the no-JS fallback.
- **The strip**, at the content width (342 at 390, 272 at 320, at most 560 on tablets, centred). Sticky 12 px from the top within the notes list.
  - An orange board, radius 12 12 0 0, padding 0 10 px.
  - **Binding** (32 px): two rings (10 × 16, radius 5, 2 px ink, paper fill, 44 px in from each side, 6 px above the top); the year on the left (Archivo 900 / 112%, 20 px, ink, in a roll window); the counter "03 / 07" on the right (lab, ink, tabular).
  - **Sheet** (58 px, paper, radius 4): the month alone, Archivo 900 / 112%, 32 px, 14 px from the left. JUN–JUL is the widest at 174 px. The counter is on the binding, so the sheet has no label.
  - Two paper edges below the sheet (3 px each, `#E6E0D7` then `#D9D2C8`, inset 2 and 4 px).
  - Total 99 px, `aria-hidden`.
- **Notes:** the same seven, the same text as desktop.
  - A 9 px marker and an orange lab line on the active note; milestone 20 / 1.3 800, detail 14 / 1.6.
  - Each note at least **46svh** tall, 32 px below the strip.
  - No year headings (the year is on the binding).
- **The lesson card** follows the list directly, so the strip docks onto it.
  - An orange frame (10 px; 6 px under 360), radius 0 0 18 18, around a paper page (radius 4 4 10 10, padding 18; 14 under 360);
  - "07 · Lesson · Darkroom" (lab), the title (22 / 1.2 800), then both paragraphs (15 / 1.6, ink on paper; "Learned:" in bold).
  - The text column is 286 px at 390, 256 at 360 and **232 px at 320** (272 − 2 × 6 − 2 × 14). Both paragraphs stay real text.

### Credentials: Activity on a phone
- **Counters:** two columns, flaps 26 × 38 / 23 px. Difficulty: the bar and its text legend.
- **Calendars:** a legend above (a 10 px colour key, the provider name 15 / 800, then "daily contributions · **70** active days, 7 Dec 2025 – 8 Dec 2026") for each provider.
  - Below the legend, **one horizontal scroller** holds both grids on one date axis: 12 px cells, 3 px gaps, month labels on top, the whole year.
  - It keeps **every intersecting week** (53 for the snapshot) and opens at the latest week (≈ 22 visible at 390, 18 at 320). Under it: "‹ Swipe for the whole year · Latest week →" (12 px, `--muted-paper`).
  - Earlier weeks: touch, or ArrowLeft / ArrowRight (Home / End) once the scroller has focus. Vertical drags still scroll the page (default `touch-action`).
  - The scroller is a focusable group (`tabindex="0"`, `role="group"`, `aria-label="Activity calendars, scroll sideways for the whole year"`); the grids are `aria-hidden`.
  - Captions always give the full-window totals, computed from the data.
- The sizing rule for every width is in §5b, "Activity sizing".

### Contact
- **Fields:** Name and Email stack, one column.
- **Message:** the notepad sheet is 164 px tall under 768.
- **Pills** (GitHub, LinkedIn, LeetCode, Email) wrap to two rows at 320.
- **The IK tag** (56 px) hangs 18 px from the right edge on a 92 px cord.
- **Bottom corners:** 28 px.

### Footer: the chime at phone size
- **The wordmark fits itself from the rendered letters** (corrected after Codex's mobile review): `fontSize = min(58, floor(178 × W ÷ need))`, where W is the footer's live content width and `need` is measured once fonts are ready: the seven KESHARI glyph advances at 178 px (Archivo 900 / 112%, `letter-spacing: 0`) + six 8 px gaps + two 14 px rod overhangs. With the shipped font, need = **1057 px** (letters 981.0), so the wordmark is **57 px at 390, 52 at 360 and 45 at 320**. Every chime length scales with it (MOTION §16.6). Board `R6FooterFit` renders all three inside the 24 px gutters and checks the rods and glyph boxes against the content box.
- The earlier 937 px figure was an estimate; it now survives only as the chime **collision fixture** (MOTION §16.6), which tests physics, not fit.
- **The link row** is in 44 px-tall items that wrap (GitHub, LinkedIn, LeetCode, Email / Back to top), then "© 2026 Ishan Keshari".

### Menu
- **Order:** the seven sections (Archivo 900, 30 px; 26 px under 360), then a row of three: **Sound off/on** (44 px outline pill with the speaker mark), **CV ↓** (orange), **Email ↗** (outline). ✕ Close stays fixed at the top right.
- **The drop** is unchanged: max(0.6·h, min(h − 120, 560)). At 320 × 568 that is 448 px, and the panel scrolls.

## 6. Not in this round

- The Ask Ishan AI (deferred). "Ask Ishan" in the hero (Revision 2) is a line of copy, not the AI.
- New sections.
- Project case-study pages.
- V1 content that the sections above don't use (journal component, Easter eggs, fun facts). Keep the data; remove V1 components that become unused. Revision 2 brings back `story` and `lessons` (Field notes) and the profile rail.
