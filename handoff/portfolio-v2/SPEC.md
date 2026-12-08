# Portfolio V2: design spec

Approved by Ishan on 8 Dec 2026, revised after Codex's review the same day. Motion is specified separately in [MOTION.md](MOTION.md). Where this file and an older board disagree, this file and the two **Review fixes** boards win (README, "Decisions after review").

- **Design canvas:** https://claude.ai/artifact/8KDY4MAX3yYxqTJFm8HWos (private to Ishan; the same boards are in `reference/design-boards/`).
- **Visual reference:** frames in `reference/frames/`. The source recording (`.agent/Screen Recording 2026-12-06 004623.mp4`) stays on Ishan's machine and is not committed; the frames are enough to build from.
- **Direction:** 90% the recording (burnt-orange hero, heavy uppercase type, generous spacing, light / dark / orange section rhythm), 10% ours (the hanging-object motion system).

## 1. Section order

Hero → About → Experience → Projects → Skills → Education → Credentials → Contact → Footer (revealed from underneath).

| # | Section | Background | Title |
|---|---|---|---|
| 1 | Hero | orange | (pendulum headline) |
| 2 | About | paper | MEET / ISHAN. |
| 3 | Experience | ink | EXPERIENCE |
| 4 | Projects | paper | PROJECTS |
| 5 | Skills | paper, same band as Projects | SKILLS |
| 6 | Education | orange | EDUCATION |
| 7 | Credentials | paper | CREDENTIALS |
| 8 | Contact | ink, rounded bottom corners, shadow | LET'S TALK. |
| 9 | Footer | orange, sits under Contact | ISHAN / KESHARI wordmark |

## 2. Colour

| Token | Hex | Use |
|---|---|---|
| `--orange` | `#E8693F` | hero, Education, footer, accents, primary button |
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
| Footer wordmark | 200 / 58 px | 900 | display, `line-height: 0.84` |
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
  - links: About, Experience, Projects, Skills, Education;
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
  - **No chatbot hint:** nothing that implies the deferred Ask Ishan AI, so no "Ask me anything"-style promise.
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
  - the hard shadow `0 34px 44px -22px rgba(31,22,18,.5)` is a shadow, not a glow.
- Mobile: the portrait is 148 × 180, beside the title.

### Experience (ink)
Vertical timeline: a 1.5 px `--rule-ink` line with 10 px orange square markers. Each entry has a date, a role (h3), the org in muted text, a description, and bullets with 6 px orange squares.
1. **Dec 2026 – Jan 2027 · Incoming.** Research Intern (Winter), NLP Lab · IIT Bhubaneswar. "LLM output annotation under Dr. Abhik Jana." **Confirmed by Ishan (decision 1): use exactly this wording, dates and status.**
2. **Aug 2026 – Present.** Full-Stack Developer, Team XCEED · NIT Jalandhar.
   - Description, from the updated résumé (`public/resume.pdf`): "Core contributor to the Learning module of XCEED, the institute's in-house platform for attendance, timetables and teaching (web, Android and iOS), with 260+ GitHub contributions to the team's repositories in 2026."
   - Four bullets as on the Main board, from the XCEED talking points in `projects.js`.
   - **Update the shared data too:** the XCEED `role` string in `src/data/projects.js` still says "170+ contributions to the team repos". Change it to the résumé's scoped, dated wording ("260+ GitHub contributions to the team's repositories in 2026") so every place that reads it agrees. Experience reads its text from that data.
   - This figure is résumé copy. It is not one of the Credentials counters and never feeds them.

Add an `experience` array to `src/data/projects.js`, not hard-coded JSX.

### Projects (paper)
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
- Title, then 24 ink chips (the orange "Learning ML" chip is the accent), from `skills` in `projects.js`. Always a `<ul>`.
- **≥ 1024: a resting physics pile** in a 230 px container, at most 6 rows (4 at 1200 px, 5 at 860 px).
- **Under 1024: the wrapped list is the final state.** The chips "drop into place" into their own slots (MOTION.md §7). Height follows the content: 8 rows at 390 px, 10 at 320 px. Chips 36 px tall, gap 10.
- SSR, no-JS and reduced motion show the wrapped list (gap 10) at every width.
- References in `reference/data/`: `skills-pile-desktop-1200x230.json` (the pile), `skills-slots-mobile-342.json` and `-272.json` (the wrapped slots at 390 and 320). For comparison only: production measures real chip widths.

### Education (orange)
Timeline with round ink markers. One entry: "2025 – Present", "B.Tech, Instrumentation and Control Engineering", "Dr B R Ambedkar National Institute of Technology Jalandhar", "CGPA 8.44 · NITJ Data Science Club". **The CGPA is public (Ishan's decision 2).**
- **"NITJ Data Science Club" is waiting for Ishan's confirmation** (it is not on the résumé). The boards mark it "Ishan to confirm". Until he confirms, keep it in the data with a `confirm: true` flag and do not render it; the line then reads "CGPA 8.44".

### Credentials (paper)
Three columns, each with an h3 and a 1.5 px rule:
- **Achievements:** Qualified JEE Advanced (2025); Smart India Hackathon 2026, selected after the NIT Jalandhar internal round.
- **Coding profiles:** split-flap tiles for LeetCode solved, GitHub contributions (last year) and PRs merged, then "LeetCode ↗ GitHub ↗".
  - Each counter reads only its own saved provider snapshot in `src/data/stats.json`: LeetCode solved from `leetcode`, contributions and PRs from `github`. Never type them by hand, and never mix in résumé figures such as XCEED's "260+".
  - **Zero is a real value** and shows as 0. A field that is missing, `null`, not a finite number or negative is **unavailable**: that tile is left out, and the sentence leaves out its clause.
  - The flipping glyphs are `aria-hidden`. One visually hidden sentence carries the numbers, e.g. "348 LeetCode problems solved, 434 GitHub contributions in the last year, 89 pull requests merged." The three states (valid, true zero, missing) are on the `FixesHero` board.
  - Tiles: 34 × 50 ink (28 × 42 mobile), radius 6, a hairline across the middle.
- **Languages: English, Hindi. Waiting for Ishan's confirmation** (not on the résumé). Same rule as the club: keep the data flagged, don't render it until he confirms, and leave the column out entirely if it would be empty.

### Contact (ink)
- Title "LET'S TALK.", then the label "LOCATION" and "Jalandhar, India".
- Outline pill links: GitHub ↗, LinkedIn ↗, LeetCode ↗.
- Form: Name and Email (2 columns), Message (full width), and an orange "Send message" button.
  - Keep the existing Formspree endpoint and the email fallback from `ContactForm.jsx`.
  - Inputs are 48 px tall with a 1.5 px `--field-ink` border (4.2:1), placeholder `--muted-ink`, typed text `--paper`, 16 px text on mobile. Focus: the orange ring.
- The IK tag hangs at the right edge of the section (MOTION.md §6).
- Bottom corners: 48 px (28 px on mobile), with shadow `0 40px 60px -30px rgba(0,0,0,.6)`. It sits above the footer.

### Footer (orange, revealed)
- "ISHAN / KESHARI" at 200 / 58 px in ink.
- A link row: Email ↗, GitHub ↗, LinkedIn ↗, LeetCode ↗, Back to top ↑.
- "© 2026 Ishan Keshari" right-aligned (below the links on mobile).

## 6. Not in this round

- The Ask Ishan AI (deferred; "Ask Daniel" is sample text on the boards only).
- New sections.
- Project case-study pages.
- V1 content that the sections above don't use (journal, Easter eggs, fun facts, lessons). Keep the data; remove V1 components that become unused.
