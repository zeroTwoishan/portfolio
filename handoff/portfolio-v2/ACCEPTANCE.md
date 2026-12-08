# Portfolio V2: acceptance criteria

The PR is ready for Ishan when every box is true. Claude Code ticks these in the draft PR description. Codex checks them in review. Revised after Codex's design review (8 Dec 2026); the finding each item answers is in brackets.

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
- [ ] Experience shows the IIT Bhubaneswar entry exactly as in SPEC.md, and Education shows "CGPA 8.44".
- [ ] XCEED reads "…with 260+ GitHub contributions to the team's repositories in 2026", from the shared data in `src/data/projects.js`. No "170+" remains anywhere in the site. [11]
- [ ] Each project card shows its one-line engineering decision from the `decision` field, and each line is true from the repo or the résumé. [creative]
- [ ] "NITJ Data Science Club" and the Languages list are not rendered unless the README records Ishan's confirmation; the data keeps them flagged. [questions]
- [ ] The boards' reference headline wording does not ship. Claude Code's final headlines live in one exported array in `src/data/projects.js`, every line is true from the repo, and none hints at a chatbot. The PR lists every line.

## Design fidelity (against SPEC.md and the boards)
- [ ] Section order and colours: Hero (orange), About (paper), Experience (ink), Projects + Skills (paper), Education (orange), Credentials (paper), Contact (ink), footer (orange).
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
