# Portfolio V2: acceptance criteria

The PR is ready for Ishan when every box is true. Claude Code ticks these in the draft PR description. Codex checks them in review. Revised after Codex's design review (8 Dec 2026); the finding each item answers is in brackets. **Revision 2 (9 Dec 2026)** adds the section at the end and changes the items marked [R2]; for the Revision 2 PR work, every box here must stay true and the Revision 2 boxes must be ticked too.

## Build and repo
- [ ] Work is on a feature branch from `main` (suggested: `feat/portfolio-v2`), in a draft PR into `main`.
- [ ] The branch's first commit adds `handoff/portfolio-v2/` exactly as handed over (and the updated `public/resume.pdf`, if Ishan has not already committed it), so the build is reproducible from the branch alone. The screen recording is not committed. [10]
- [ ] `npm ci`, `npm test` and `npm --ignore-scripts run build` pass on Node 24, the same commands as `Portfolio CI`.
- [ ] Prerendered `dist/index.html` contains every section's real text (hero h1, all titles, the about paragraph, every experience, project, skill and credential, the contact form) without JavaScript.
- [ ] No browser globals are read during server rendering (`window`, `document`, `localStorage`, `matchMedia`, `IntersectionObserver`, `performance`).
- [ ] No workflow, permission or credential changes. No new runtime dependencies except `@fontsource-variable/archivo`. Anything else is asked about in the PR first.
- [ ] Fonts: Archivo is loaded from `@fontsource-variable/archivo/wdth.css`. `scripts/prerender.mjs` preloads exactly one font, the Latin `archivo-latin-wdth-normal-*.woff2`, and still throws if it is missing. The PR shows that this file is the one the browser uses for the 900 / 112% headline. [10]
- [ ] `stats.json` is never edited by hand, and each counter reads only its own provider's saved data. [9, 11]
- [ ] Unless Ishan has said otherwise in the README: `scripts/fetch-stats.mjs` validates each provider's payload, treats a missing or non-numeric field as a failed fetch, and keeps that provider's last valid saved entry. This is its own commit, listed in the PR. [9]
- [ ] Unused V1 components, fonts and styles are removed; data and scripts are kept.

## Content
- [ ] Experience shows the IIT Bhubaneswar entry exactly as in SPEC.md, and the opening Field note shows "CGPA 8.44" with the NIT Jalandhar detail. [R2]
- [ ] XCEED reads "…with 260+ GitHub contributions to the team's repositories in 2026", from the shared data in `src/data/projects.js`. No "170+" remains anywhere in the site. [11]
- [ ] Each project card shows its one-line engineering decision from the `decision` field, and each line is true from the repo or the résumé. [creative]
- [ ] "NITJ Data Science Club" and the Languages list are not rendered unless the README records Ishan's confirmation; the data keeps them flagged. [questions]
- [ ] The boards' reference headline wording does not ship. The headlines live in one exported array in `src/data/projects.js`; Layer A is "Ask Ishan" (no period) [R2]; the questions are true from the repo and none hints at a chatbot. The PR lists every line.

## Design fidelity (against SPEC.md and the boards)
- [ ] Section order and colours: Hero (orange), About (paper), Experience (ink), Projects + Skills (paper), Field notes (ink) [R2], Credentials (paper), Contact (ink), footer (orange).
- [ ] Archivo is the only typeface, using the sizes and settings in SPEC.md §3. Section titles never wrap on their own: one line at 320, 390 and 1440, except the intentional break in "MEET / ISHAN."
- [ ] Desktop at 1440 and mobile at 390 match the Main and Mobile boards. Screenshots of both are in the PR, plus 820 (tablet) and 320.
- [ ] Hero headlines: the geometry fit result for each test size (320, 360, 390, 430, 820, 1024, 1440) is in the PR: the chosen font size, or "static composition". Screenshots of each question at 390 and 1440, and of the static composition at 320 when the final copy falls back there (or with the reference wording, which does). [3]
- [ ] Under 1024 every project card shows its preview inline; Darkroom's is the last-frame poster; LitGit's is the "Two ways into one repo" diagram. [7, creative]
- [ ] No glows, gradients or blur effects anywhere.

## Motion (against MOTION.md)
- [ ] Intro C plays on every full page load, including every refresh (nothing in `localStorage` or `sessionStorage`). It paints dark on the very first frame (no content flash) and hands off into the hero with no visible cut.
- [ ] There is no skip button and no key, click or tap shortcut; the stage never takes focus or blocks pointer input to the page.
- [ ] The intro never changes the scroll position. A load or refresh at `/#projects`, or mid-page, ends on that position. Anchor links and scrolling within the page never replay it. If the hero isn't in view when the intro ends, its drop plays the first time the hero is scrolled into view.
- [ ] Under reduced motion there is no intro at all.
- [ ] The loader drop is simulated: the slack rope hangs and waves, and the swing reaches the computed amplitude (±28° at 1440 × 900, ±7° at 390 × 780).
- [ ] The question changes only inside the hidden zone, so neither the outgoing nor the incoming question is ever visible during a swap. [3]
- [ ] The swing control pauses and resumes the swing and swaps together; paused, Layer A is fully readable and stays still until the button is pressed again. [4]
- [ ] The portrait drops, swings, rests at −5°, straightens to 0° after 140 px of scroll in either direction, and never re-drops on scrolling back up. Cursor hits swing it in proportion to pointer speed.
- [ ] The timeline line follows the reading position, markers pop with a pulse ring, and scrolling up rewinds them. Entry text is always fully legible. [6]
- [ ] Project preview: hangs, trails and tilts on desktop hover; a still card on keyboard focus that never covers the focused link and closes on Escape; inline previews under 1024. [7]
- [ ] Skills: at ≥ 1024 the pile falls once, settles at most 6 rows high, never forms towers or overlaps, and the cursor shoves chips. Under 1024 the chips drop into their wrapped-list slots and end exactly upright. [5]
- [ ] Section edges bend with scroll speed and are perfectly straight at rest.
- [ ] The footer is revealed from under Contact, with a parallax wordmark.
- [ ] Menu under 1024: the page drops on cords, sways, and springs back.
- [ ] Text reveals, text roll, arrow shift, split-flap and the magnetic send button with its tag swing all match MOTION.md.

## Access and safety
- [ ] With `prefers-reduced-motion: reduce`: no intro, no physics, no parallax or sag. Every effect shows its still state, and the hero shows the static pose, with a "Swing it" button only where a swing fits (none where the geometry fails).
- [ ] **Focus during the intro** [1]:
  - pressing Tab during the first second shows the focused nav link and its ring through the focus window, at full opacity;
  - a refresh at `/#projects` followed by Tab shows the focused Projects link through the window, and the page has not moved;
  - with hydration deliberately stalled or throwing **after** the head script ran (test both), the stage is gone by 3.2 s after first paint, all content is visible, and a late hydration does not start the intro again.
- [ ] `motion-ready` is set only after hydration succeeds. [1]
- [ ] **Menu** [2], at 320 × 568, 640 × 360, 820 × 1180, and resizing 1023 → 1024 while open:
  - keyboard-only: open, Tab to the last link and the email (the panel scrolls), Close is reachable, Esc returns focus to Menu;
  - choosing a section closes the menu, scrolls there and focuses its heading;
  - the page and footer are inert while open; nothing stays inert or scroll-locked after closing or after the resize;
  - with JavaScript disabled, the header shows the row of section links.
- [ ] **Contrast** [6]: unfocused form fields have a ≥ 3:1 border (`#857870`, 4.2:1); placeholders and typed text pass 4.5:1; every focus ring passes 3:1 against its background (SPEC.md §2). Checked with an automated tool and listed in the PR.
- [ ] **Swing control** [4]: reachable by keyboard, has a visible focus ring, and moving focus away or scrolling does not resume a paused swing.
- [ ] **Stats** [9]: a screen reader hears one sentence with the real numbers, never the flipping digits.
- [ ] Keyboard only: every link and control is reachable in a logical order, with visible focus. Nothing is covered by decorative layers, the project preview or the sticky footer.
- [ ] Touch: scrolling over the hero, portrait, skills and edges always works, and taps behave as specified.
- [ ] No content is hidden unless `html.js` is set, and the 2.5 s safety net still reveals everything.
- [ ] Decorative layers are `aria-hidden` with `pointer-events: none`. The real headings stay readable.

## Performance
- [ ] One shared animation loop. Effects pause off-screen and when the tab is hidden, and nothing reads layout inside the loop.
- [ ] Lighthouse on the preview: Accessibility, Best Practices and SEO 100; Performance at least 90 desktop and 80 mobile. Report the numbers in the PR.
- [ ] No long tasks over 50 ms during scroll **or during the intro** on a mid-range phone profile (Chrome DevTools, 4× CPU throttle). Report both in the PR, with any intro fallback from MOTION.md §1 that was needed. [8]

## Tests (`node --test`)
- [ ] `src/motion/physics/pendulum.test.js` [8]:
  - from the reference drop (640 × 400 frame, 1/240 s step), the catch angle is 19.8° ± 1° and the first right peak is 28.6° ± 1° (a point-mass check here gave 20.0° and 28.6°, and an energy drift of 0.1% over 60 s after the first peak);
  - after the catch transient (from the first right peak), the swing energy per unit mass (kinetic + gravitational about the pivot + the bungee's stored ½·k·(d − L)²) stays within 3% of its value at that peak over 60 s.
- [ ] `src/motion/physics/geometry.test.js` [3], porting `reference/tools/hero-geometry.mjs`:
  - for each test viewport and the real headline array, either a size passes or the result is "static";
  - when a size passes: at the swap angle the cord is ≥ 8 px right of the union's top-right corner, the amplitude is ≥ 16 px beyond that, and the 76 px tap target is inside the viewport at both extremes;
  - a question taller or wider than the previous one is still fully hidden at the swap (union test);
  - the reference wording reproduces the board table (1440: 96 px, ±28°; 390: 30 px, ±7°; 360 and 320: static).
- [ ] `src/motion/physics/wipe.test.js`: clip x at the top and bottom for known angles; the swap fires on entering the hidden zone only, and never fires while paused.
- [ ] `src/motion/physics/rope.test.js` [8]:
  - with the endpoints fixed 588 px apart on a 600 px, 24-segment rope, the constraints converge: no segment more than 2% longer than rest after 30 iterations;
  - separately, during the reference catch the end-to-end distance peaks between 615 and 640 px and returns below 612 px within 0.5 s.
- [ ] `src/motion/physics/pile.test.js` [5]:
  - desktop (1200 × 230, chips 42, seed 3, 1/240 s): after sleep, every chip is inside the container, no two boxes overlap by more than 0.5 px, the pile is at most 6 rows, and it sleeps by 6 s of simulated time; the positions match `reference/data/skills-pile-desktop-1200x230.json` within 0.5 px when given the same widths;
  - also at 860 px wide: at most 6 rows, no overlaps;
  - a resize narrower after sleep keeps every chip inside and re-settles without overlaps;
  - compact: `wrapSlots` reproduces `skills-slots-mobile-342.json` (8 rows) and `-272.json` (10 rows).
- [ ] `src/motion/physics/spring.test.js`: the drop-menu and sag springs settle within tolerance (|x − target| < 0.5 and |v| < 0.5, `SETTLE` in spring.js), the overshoot matches their damping ratio, and the menu drop distance matches the formula at 568, 360 and 1180 px high.
- [ ] `src/motion/physics/flap.test.js`: every split-flap sequence ends on the target digit, including 0.
- [ ] `src/data/stats.test.js` (or the existing data tests) [9], with fixtures:
  - a true zero (e.g. 0 PRs merged) renders 0 and appears in the sentence;
  - a missing PR count omits that tile and its clause;
  - an incomplete provider response (HTTP 200, empty LeetCode counts) leaves the saved LeetCode entry unchanged (if the fetch-stats commit is in).

## Revision 2 (9 Dec 2026)

Boards `R2Rail`, `R2FieldNotes`, `R2Activity`, `R2PortraitHero`; SPEC.md §5; MOTION.md §3, §13–15.

### Profile rail
- [ ] At ≥ 1024 the rail shows GitHub, LinkedIn, LeetCode, Email (that order) and the line, centred in the left gutter, 28 px above the bottom. It is absent under 1024 and without JS.
- [ ] Each link is a 44 × 44 target that never moves; hover and `:focus-visible` tilt only the mark and show its label; the focus ring passes 3 : 1 on every background.
- [ ] Screenshots at 1440: over the hero, About, Experience, and with a section boundary crossing the rail (one between marks, one through a mark). Every pixel of the rail is ink on light or paper on dark.
- [ ] It gives way only when the footer's link row is uncovered: a screenshot just before (rail visible, links partly covered) and just after (rail gone). While gone it is `inert` and out of the tab order; scrolling back restores it.
- [ ] **Tab order** (corrected): the rail `<nav>` is a page-level sibling right after `</main>`, outside the hero. Tabbing from the last control in Contact reaches GitHub, LinkedIn, LeetCode, Email, then the footer's first focusable element; Shift+Tab walks back the same way. With a rail link focused and the footer link row uncovered, the rail stays; after the next Tab it gives way. Focus is never moved by script.
- [ ] Contact's pills and the footer row read GitHub, LinkedIn, LeetCode, Email at every width.
- [ ] Reduced motion: no tilt or slide; the split still follows the page.

### Field notes
- [ ] The nav, menu and no-JS link row say "Field notes" and go to `#field-notes`; `#education` still lands on the section.
- [ ] Seven notes: the six `story` milestones, then "Free hosting goes to sleep" with both paragraphs. The prerendered HTML contains all of them.
- [ ] Desktop: the calendar follows the note whose text crosses 55% of the viewport, in both scroll directions (kept). **Superseded on desktop by Revision 3 (wall calendar, confirmed by Ishan 9 Dec):** ~~Only changed year digits roll; 2025 → 2026 moves one digit. The last note turns the card to LESSON / NOTE, and no frame shows an empty card (check by recording the transition, or by sampling frames during it).~~ The Revision 3 checks below replace it: the whole year label rolls, and NOTE / LESSON arrive by a page turn.
- [ ] **Superseded on desktop by Revision 3 (wall calendar, confirmed by Ishan 9 Dec):** ~~The card swings level on its two cords after each change and comes to rest; the kick sizes follow MOTION.md §14.~~ The calendar's swing is tested in Revision 3 (L 210).
- [ ] Under 1024: **replaced by the compact calendar** (Mobile pass, below). Without JS: no sticky element, year headings, dated notes, and the lesson card with its own binding.
- [ ] Reduced motion: the card follows instantly, with no roll or swing. No JS: no card, phone layout.

### Activity board
- [ ] Credentials shows Achievements, then the Activity board: five counters (LeetCode solved, GitHub contributions last year, PRs authored, **PRs merged**, Public repos), the difficulty bar and legend, and both calendars on one date axis, all from `stats.json`. "Merged into main" appears nowhere.
- [ ] Settled screenshots at **1440, 1280, 1024, 820, 390 and 320** follow SPEC §5b “Activity sizing” and `R5Activity`. Nothing overflows at 1024, and phones get the shared scroller opening at the latest week.
- [ ] The entrance plays once: flaps settle, then the bar fills at its real proportions, then one line sweeps both calendars together. Reduced motion, SSR and no JS show the settled board.
- [ ] Missing data closes the layout up and zero is shown (fixtures below).
- [ ] The screen-reader sentence has five clauses with the snapshot numbers; flaps and calendars are hidden from assistive tech; legend and captions are text.
- [ ] The `stats-guard` fixes from Codex's build review are in (merged ≤ authored, PR pair kept together, calendar levels 0–4 with valid unique dates).

### Portrait and hero
- [ ] The portrait's border and shadow follow the rounded frame at rest and at both extremes of a cursor-hit swing; no square or pale corner shows at any of the three sizes. The ring and cord stay above it.
- [ ] The hero answer reads ASK ISHAN (no period) in the swing, the paused hold, the static composition and the screen-reader text. The PR includes the re-run fit table.

### Tests (`node --test`)
- [ ] `src/data/stats.test.js`: `counters()` returns five tiles in order from the snapshot; a missing PR pair returns three; a missing LeetCode provider returns four and no difficulty data; `prsMerged: 0` and `hard: 0` are kept; fractional or negative values are dropped; the sentence matches each case.
- [ ] `src/data/derive.test.js` (or a new file): the calendar layout puts 2025-12-07 (a Sunday) in row 0 of column 0, yields 53 columns for the snapshot, ~~keeps the latest N whole weeks for narrow widths~~ **retains every intersecting week at every width** (53 at 390 and 320 too; narrow widths pan, they never drop history), intersects two ranges that differ, and counts active days (70 and 147 for the snapshot).
- [ ] A Field notes helper (pure): from the cached note tops and `scrollY`, the active index (kept). ~~Which windows roll… 2025 → 2026 rolls digit 3 only~~ (superseded: the year rolls as a word).
- [ ] A rail helper (pure): from cached section bands and the rail's box, the clip insets for the light and dark layers, including an edge through a mark; and the give-way condition from main's bottom and the link row's top.
- [ ] ~~The bifilar swing with L 64: kicks of 0.41, 0.69 and 0.96 rad/s…~~ (superseded: the calendar's bifilar swing, L 210, is tested in Revision 3).

## Revision 3 (9 Dec 2026)

Boards `R3Ideas`, `R4More`; SPEC.md §5b; MOTION.md §16. Every Revision 2 box and every earlier box stays true.

### Sound
- [ ] **Superseded by Ishan's sound decision on PR #3:** ~~Nothing plays until the visitor turns sound on. The switch is in the header (≥ 1024), the menu (under 1024) and the Skills header, with one shared state, `aria-pressed`, and the visible labels "Sound off" / "Sound on".~~ Interaction sounds are on for every visit; there is no Sound switch, activation prompt or required tap on the hero. Audio is prepared at load and plays at once where the browser allows it (a scroll-only visit hears the first eligible cue); otherwise the first ordinary tap, click or key press anywhere starts it, and that interaction's own cue plays as soon as audio runs. Cues whose animation has passed are dropped (PR #4). After an interruption (suspended, or iOS Safari's `interrupted`) it resumes on return when allowed, otherwise on the next ordinary interaction.
- [ ] **Superseded by Ishan's sound decision on PR #3:** ~~The setting lasts for the visit (`sessionStorage`), not across visits. No audio files and no new dependency. The `AudioContext` is created on the first switch-on.~~ Nothing is saved (no `sessionStorage` or `localStorage`). No audio files and no new dependency. One `AudioContext`, prepared at load and reused.
- [ ] **Superseded by Ishan's sound decision on PR #3:** ~~No switch and no sound under reduced motion or without JS.~~ No sound under reduced motion or without JS.

### Field notes calendar (desktop)
- [ ] The calendar drops in once per page load when the notes reach the top 10% of the viewport. It bounces on its cords and comes to rest, and loading past the trigger shows it already hanging.
- [ ] **One note, one page:** scrolling past several notes at once plays one complete flip per note, in order (300 ms each while more remain). No page is skipped, no flip is cut short, and scrolling is never locked. Record a fast scroll from note 1 to note 5 and list the pages seen (expected: 2, 3, 4, 5, with flips of 300, 300, 300 and 680 ms).
- [ ] **Next note:** Tab reaches the button; Enter turns one page and scrolls that note to the reading line; pressing twice quickly lands on note n + 2 (the destination is reserved); a click on the calendar does the same; the live region announces each settled note once (never pages passed on the way); on note 7 the button reads “Credentials ↓”, and activating it scrolls to Credentials and then focuses the Credentials heading (`document.activeElement` is that `h2`; the next Tab lands on the first control inside Credentials). Activating the NOTE page does nothing. Reversing the scroll mid-flip finishes that flip, then walks back. Opening at `#field-notes` scrolled to note 5 shows page 5 with no flips. NOTE never wraps.
- [ ] Each flip bends (two hinged halves), casts a shadow, and goes over the binding; backward flips land with the small settle. The year on the board rolls only when it changes (2025 → 2026, then LESSON).
- [ ] Snapping is proximity only, only while Field notes is in view at ≥ 1024; the rest of the page never snaps.
- [ ] Reduced motion: hanging still, instant page changes. No JS: no calendar (phone layout).
- [ ] **Reduced motion switched on mid-flip** (emulate the media query change while a leaf is turning, and again during a queued fast scroll): in the same frame there is no leaf, no running year roll, swing or settle, no pending paper sound, and the page on top is the note on the reading line. Nothing animates afterwards.

### Corner peek
- [ ] With a fine pointer, hovering lifts the bottom-left corner on a spring (30 px; up to 114 px near the corner), showing the start of the next month. Leaving drops it back.
- [ ] A click continues the fold (it levels and folds the page in half), then lifts it over the binding, in one motion with no reset or flicker. The page then matches the next note, and no second flip plays. Show it as frames.
- [ ] No peek on the last page, on touch, under reduced motion or without JS.

### Skills sound
- [ ] **Superseded by Ishan's sound decision on PR #3:** ~~With sound on, hits clack, louder for harder hits and lower for wider chips. Never more than one clack per 24 ms.~~ Hits clack, louder for harder hits and lower for wider chips, once audio is unlocked. Never more than one clack per 24 ms.

### Depth
- [ ] The portrait and Contact's IK tag show an ink edge when they turn, and twist a little as they swing; the hero tag stays flat.
- [ ] Project cards tilt toward a fine pointer (±7° / ±8°) with content at depth, and spring back on leave. No tilt on touch or under reduced motion.

### Tear-off send
- [ ] The Message field is a notepad sheet, and its focus ring is ink.
- [ ] On a **confirmed** send: tug, a left-to-right tear in which the freed left side sags, the sheet springs level, the right edge dips, and the sheet glides out to the right over the footer. The form is cleared, the stub fades, the IK tag swings and "Sent ✓" shows. Record it as frames.
- [ ] On an error: no tear, no swing, the message stays, and the inline error shows.
- [ ] The falling sheet is `aria-hidden` in a fixed overlay that never blocks input. Reduced motion: no tear.

### Chime footer
- [ ] At rest the letters line up exactly. A cursor swipe swings them about 12° at most, neighbours knock and never overlap, and they settle.
- [ ] Reaching the footer (reveal ≥ 0.5) blows one gust, left to right. Scrolling away (below 0.15) and back blows another. Small scrolls at the footer don't, and gusts are ≥ 1.5 s apart.
- [ ] The links and Back to top stay reachable and uncovered. The name is real text for screen readers. Reduced motion: still letters, no gust.

### Experience tags
- [ ] Each marker is a nail with a tag: NEXT (IIT Bhubaneswar), NOW (XCEED), from the data. Dates sit 56 px from the line.
- [ ] A tag swings as its marker fills and swings back, smaller, as it unfills. Reduced motion: still.

### Tests (`node --test`)
- [ ] **Bungee drop** (pure, 1/240 s): from y = −560 the extremes are 49.6, −120.4, 21.3, −20.2 px (± 1) and it rests by 3.0 s.
- [ ] **Swings:** the calendar (L 210, ζ 0.2) kicked 0.3 / 0.5 / 0.35 rad/s peaks at 4.0° / 6.6° / 4.6° (± 0.2°). The Experience tag (L 30, ζ 0.1) kicked 2.3 / 1.5 peaks at 13.2° / 8.6° (± 0.3°).
- [ ] **Flip queue:** from shown 0, target 4 yields flips 0→1, 1→2, 2→3 (fast) and 3→4 (normal), one at a time. A target change mid-flip never interrupts it, and reversing the target walks back the same way.
- [ ] **Page fold:** for the hover line (45°, s = 60) and a level line at mid-page, the visible polygon and the mirrored flap match hand-computed corners (± 0.5 px), and the flap stays inside the page for s ≤ 214.
- [ ] **Homography:** the unit square maps exactly onto any convex quad's four corners (± 0.01 px), and a rectangle maps to an affine matrix.
- [ ] **Paper sheet** (deterministic, all in simulation time; reference frame: a 600 px sheet, top edge at y = 300 from x = 560, in a 1280 × 760 frame; “centre” = the centroid of the 15 top-edge points; tilt = the chord from the first to the last point):
  - at release (0.64 s: tug 0.14 + tear 0.5), the left end is 150–200 px below the right (≈ 170);
  - the **first crossing** of |tilt| ≤ 3° after release happens within 0.45 s;
  - the centre passes x = 1280 while it is still above y = 760, with the right side lower (tilt > 10°) at that moment.
- [ ] **Paper sheet, scaled** (after Codex's mobile review): run the same fixture at s = 0.57 (a 342 px sheet, every length × s, g, the draft and the 45 / 150 px/s snap impulses × s, kn, kt and the 0.04 turning coefficient ÷ s). The release sag ÷ s matches the s = 1 sag within 3% (reference runs: 169.7 and 96.7 ÷ 0.57 = 169.7; Codex's replay 167.9 and 95.7), and the first level crossing matches within 0.01 s (0.333 s here, 0.338 s in Codex's replay).
- [ ] **Chimes** (the MOTION §16.6 fixture: those widths, heights and the timed swipe from rest): no neighbour gap below −1 px after any constraint pass, |φ| ≤ 0.45 throughout, and sleep (|ω| < 0.003, |φ| < 0.0008) within 40 s (ζ 0.045 rings long by design). The gust's delayed kicks count in simulation time. The gust helper fires at reveal 0.5, not again until the reveal has dropped below 0.15, and never within 1.5 s.
- [ ] **Sound throttle:** a burst of 50 clack requests within 100 ms schedules at most 5.

## Mobile pass (after Codex's Revision 3 review, 9 Dec 2026)

Boards `R5Phone390`, `R5Phone320`, `R5Walkthrough`, `R5FieldNotesPhone`, `R5Activity`, `R5Fixes`, `R6FooterFit`; SPEC.md §5c; MOTION.md §17 and the amendments in §13, §15 and §16.

### Pages
- [ ] Whole-page screenshots at 390 and 320 match `R5Phone390` / `R5Phone320` (settled), plus reduced motion at 390.
- [ ] 320: the hero shows the static composition (with the reference wording) and **no “Swing it”**; the About portrait is 128 × 156; the Experience bar carries the counter; the lesson text column is 232 px; the footer wordmark is 45 px and inside the gutters; nothing scrolls sideways except the calendar scroller.
- [ ] Reduced motion at 390 (geometry passes): the still hero shows “Swing it”, and it plays exactly one swing. Under reduced motion at 320 (geometry fails) there is no button.
- [ ] **Footer fit, rendered** (Chromium, Safari and Firefox, after `document.fonts.ready`, at 320, 360 and 390): for both rods and every letter element, `getBoundingClientRect()` lies within the footer's content box (between the 24 px gutters), at rest. Expected sizes 45 / 52 / 57 px. Repeat at 1024 and 1440 against the desktop content box (144 / 200 px). `R6FooterFit` runs the same check live.

### Moments (record them as frame strips, like `R5Walkthrough`)
- [ ] **The hand-off** (MOTION §17.1; record each as a strip with timestamps, like `R5Walkthrough` 03–09):
  - **Slow scroll that stops between the thresholds** (About ≥ 30% in view while the hero is still ≥ 40% in view): the swaps stop, the tag glides to ASK ISHAN, and the portrait drops no later than 0.6 s after the request.
  - **One-frame fling** past the hero while it swings: the portrait drops in the first frame About is eligible (the hero is off-screen, so there is no wait).
  - **Direct entry** at `#about`, scroll restoration and reload below the hero: the portrait drops at once (or is already hanging), with no wait on the hero.
  - **320 static hero**, **paused** hero, **reduced motion**: immediate release.
  - A visitor's Pause survives the hand-off (the button still reads Play afterwards). The two never swing together.
- [ ] **Experience:** the sticky bar and counter; a tag swings as its marker fills, and swings back smaller on the way up.
- [ ] **Previews:** the press moves the preview 4 px onto its shadow and never blocks a scroll; Darkroom plays only after “▶ Play clip”, pauses off-screen and when the tab is hidden, and has no play button under reduced motion.
- [ ] **The compact calendar:** it sticks, turns one sheet per note (queue as desktop), the year rolls 2025 → 2026 → LESSON, the sheet turns to NOTE, and the lesson docks under it. Both lesson paragraphs are readable at 390 and 320. Reduced motion is instant; no JS gives the year-heading list.
- [ ] **Reduced motion switched on mid-turn** and during a queued fast scroll: the leaf is gone in the same frame, the year shows the current year, no tug or paper sound follows, and the strip shows the note on the reading line.
- [ ] **Activity:** flaps, bar, then the sweep across the visible weeks; the scroller opens at the latest week and holds all 53 weeks. Focus it and press ArrowLeft: it pans into earlier weeks (Home reaches the first week). A horizontal swipe pans it; a vertical drag that starts on it scrolls the page. Panning during the entrance shows newly visible weeks at once.
- [ ] **The tear on a phone** (success) and the **error** with the typed message kept, focus in the form.
- [ ] **The footer:** reveal, the gust at half revealed, the links reachable in 44 px rows.
- [ ] **Superseded by Ishan's sound decision on PR #3:** ~~**The menu:** sections, then Sound, CV, Email; the focus order is sections → Sound → CV → Email → Close.~~ The menu lists the sections, then CV and Email; the focus order is sections → CV → Email → Close.

### Tests (`node --test`)
- [ ] Compact calendar: the same queue helper as desktop (shared module); the dock is layout only (no test needed); entry sets the sheet without turns.
- [ ] ~~Footer fit: `min(58, floor(178 × W ÷ 937))` gives 58 at 342, 58 at 312 and 51 at 272.~~ (superseded: the 937 px row was an estimate.)
- [ ] Footer fit (pure): `fitSize(W, need, cap)` with need = 1057 gives 57 at 342, 52 at 312 and 45 at 272 (cap 58), and 144 at 860, 181 at 1075, 200 at 1200 (cap 200). The `need` helper sums measured advances + 6 × 8 + 2 × 14. The rendered check above is the one that proves the fit.
- [ ] Hero → About hand-off (pure): the helper returns `release-now` for off-screen, static, paused, holding, absent and reduced-motion heroes; for a moving visible hero it returns `settle` with a deadline 0.6 s after the request; either trigger (About 30% or hero 40%) issues the request, and a second trigger is ignored.
- [ ] Live reduced-motion change (pure queue helper, shared by desktop and phone): `cancelAll()` clears the running turn and the queue and returns `shown = target =` the active index.
- [ ] Activity sizing: the rule picks left/16 at W 1210, above/16 at 1075, above/13 at 860, above/10 at 689 and scroll/12 at 342 and 272.
- [ ] **Superseded by Ishan's sound decision on PR #3:** ~~Sound: a saved “on” doesn't create a running context before a gesture; muting cancels a pending flap thump and pending gust kicks.~~ Sound: blocked autoplay stays silent on a scroll-only pass and a click, key press or tap starts it; allowed autoplay plays from load; the unlocking interaction's own cue plays; a second gesture after suspension recovers it, and a return to the page resumes an `interrupted` context when allowed; a hidden tab or reduced motion cancels a pending flap thump and pending gust kicks.
