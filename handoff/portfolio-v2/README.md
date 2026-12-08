# Portfolio V2 handoff

Approved design and motion for Ishan's portfolio redesign, 8 Dec 2026.

## How to use this folder

1. **Codex reviews the design** (no code yet). Paste [PROMPT-codex-review.md](PROMPT-codex-review.md) into Codex. It writes `REVIEW-codex.md` in this folder.
2. **Ishan takes the review back to Claude (the designer).** Claude updates the files here and records what changed under **Decisions after review** below. _Done, 8 Dec 2026._
3. _Optional:_ **Codex re-checks the revision** with [PROMPT-codex-recheck.md](PROMPT-codex-recheck.md). It writes `REVIEW-codex-2.md`.
4. **Claude Code builds it.** Paste [PROMPT-claude-code-build.md](PROMPT-claude-code-build.md) into Claude Code. It works on a branch and opens a draft PR.
5. **Codex reviews the PR** as usual (`.github/AGENT-HANDOFF.md`), and Ishan merges.

## What's here

| File | What it is |
|---|---|
| `SPEC.md` | Layout, colour, type, spacing and content for all nine sections |
| `MOTION.md` | Every effect with exact numbers, triggers, touch, reduced motion and accessibility |
| `ACCEPTANCE.md` | Definition of done, including the required tests |
| `PROMPT-codex-review.md` | Prompt for Codex's design review |
| `PROMPT-claude-code-build.md` | Prompt for Claude Code's build |
| `PROMPT-codex-recheck.md` | Optional: prompt for Codex to confirm the revisions before the build |
| `REVIEW-codex.md` | Codex's design review, kept as written |
| `reference/design-boards/*.dc.html` | The design-canvas boards, including working motion prototypes. Read the `<script>` blocks as plain JS. `FixesAccess` and `FixesHero` hold the review resolutions. |
| `reference/frames/*.png` | Frames from the reference recording (the recording itself stays on Ishan's machine) |
| `reference/data/` | Skills fixtures: the desktop pile, and the wrapped slots at 390 and 320. `superseded/` keeps the old mobile pile. |
| `reference/tools/pile.mjs` | The pile simulation (fixed 1/240 s step, seed 3) and the wrapped-slot layout |
| `reference/tools/hero-geometry.mjs` | The hero swap and amplitude geometry, with the headline fit loop |

Design canvas (private to Ishan): https://claude.ai/artifact/8KDY4MAX3yYxqTJFm8HWos. The boards there are the same as in `reference/design-boards/`.

## Decisions already made (don't re-open)

- Direction: 90% the reference recording, 10% ours, with the "things that hang, swing and have weight" motion system.
- Section order: Hero → About → Experience → Projects → Skills → Education → Credentials → Contact → Footer.
- **One typeface, Archivo** (display at 900 and 112% width). Small intro text matches the nav and hero styles.
- **No glows, gradients or blur.** Light and depth come from hard edges and hard shadows.
- **Intro C:**
  - a follow-spot pans across solid extruded "ISHAN KESHARI" wall letters, and their shadows move with the light;
  - the tag lowers into the beam and casts a shadow;
  - the camera zooms into the tag, the dust stretches into streaks, and the hero eases into place;
  - the tag drops on a slack rope.
  - The beam is a slow pan with no bounce; the first, swinging version was rejected.
- **No skip-intro button and no shortcut.** No button, and no invisible key, click or tap fast-forward. Reduced motion still skips the intro entirely.
- **The intro plays on every full page load**, refreshes included. There is no first-visit rule and nothing in `localStorage`.
- The hero headline wording on the design boards ("ASK DANIEL." / "NEED PRODUCT-LED GROWTH?" / "NEED SEO & CONTENT?") only demonstrates the wipe. **Claude Code writes the real headlines** from the repo (SPEC.md §5, Hero).
- Out of scope this round: the Ask Ishan AI and new sections.

## Ishan's decisions, 8 Dec 2026

These answer the earlier open questions and are already worked into SPEC.md, MOTION.md, ACCEPTANCE.md and both prompts.

1. **Internship:** confirmed. Dates, incoming status, role, lab, supervisor and project description are used exactly as written in SPEC.md.
2. **Education:** show the CGPA (8.44) publicly.
3. **Intro controls:** no skip button and no invisible key, click or tap shortcut. The reduced-motion experience (no intro) stays.
4. **Intro replay:** the intro plays on every full page load, including every refresh. There is no first-visit or `localStorage` rule. Scrolling, or jumping to a section within the page, keeps the visitor where they navigated: the intro never moves the scroll position and never replays for in-page navigation.
5. **Hero headlines:**
   - The reference wording stays on the design boards, to demonstrate the wipe.
   - On the real site, Claude Code writes the final headlines from Ishan's bio, projects and technical work in the repo, with freedom over the wording, within the limits in SPEC.md.
   - Ask Ishan AI stays deferred.

## Decisions after review

Codex's review (`REVIEW-codex.md`, 8 Dec 2026) was worked through by Claude, the designer, the same day. **Claude Code: anything written here overrides the other files.** The two new boards, `FixesAccess` and `FixesHero`, show the resolutions; where an older board disagrees, they and this folder win. Ishan's five decisions above are unchanged.

### How each finding was resolved

| # | Finding | Resolution | Changed |
|---|---|---|---|
| 1 | Intro could hide keyboard focus or stay dark | **Focus window:** the stage cuts a hard-edged hole 8 px around whatever has keyboard focus, so the real control and its ring show; the nav is forced visible while it holds focus. It works at a hash load too. Still no skip and no shortcut (decision 3). **Deadlines:** the intro clock starts at first paint; late JS joins mid-way; a head-script timer releases the stage at 3.2 s no matter what; errors release it at once; nothing replays after release; `motion-ready` moves after hydration. | MOTION §0, §1; ACCEPTANCE; `FixesAccess` |
| 2 | Tablet and keyboard users could lose the menu | **One breakpoint: the menu below 1024.** The Menu / Close button is fixed outside the page layer, so it is never inert. The page and footer are inert while open; the menu panel scrolls. Drop = max(0.6·h, min(h − 120, 560)). Esc returns focus to Menu; choosing a section focuses its heading; resizing past 1024 cleans up; no-JS gets a row of section links. | SPEC §4, §5; MOTION §10; `FixesAccess`, `Effects` |
| 3 | Hero copy could stop cycling or flash on narrow screens | **Measure the union box** of Layer A and every question after Archivo loads. Swap only when the cord is 8 px past the union's top-right corner; the swing must reach 16 px further, and the 76 px tap ring must stay on screen. Pivot −1.0·H when compact. Step the headline size down; if nothing fits, show the static composition. Limits for real copy are now in em. | SPEC §3, §5; MOTION §2; ACCEPTANCE; `hero-geometry.mjs`; `FixesHero`, `HeroStates`, `Mobile` |
| 4 | Visitors couldn't control the ongoing swing | **A swing control** at the hero's bottom right: Pause glides the tag to the right extreme (0.6 s) and stops the swaps; Play resumes; only the button resumes it. On touch it becomes "Swing again" after the two automatic swings. It replaces "Scroll ↓". The intro's no-shortcut rule is unaffected. | SPEC §5; MOTION §2; `FixesHero`, `Main`, `Mobile`, `HeroStates` |
| 5 | The mobile skills pile failed its own test | **Desktop keeps the physics pile** (≤ 6 rows). **Under 1024 the chips drop into their wrapped-list slots**, settle exactly upright and stay readable (8 rows at 390, 10 at 320). The simulation now uses a fixed 1/240 s step, seed 3, 0.5 px tolerance, unrotated physical boxes and a displacement-based sleep with a 6 s cap. | SPEC §5; MOTION §7; ACCEPTANCE; `pile.mjs`, `reference/data/`; `FixesHero`, `Mobile` |
| 6 | Contrast of entries and form fields | Experience entries are always fully legible; the reading animation lives on the line and markers only, and §4 owns Experience (no §11 entrance). Field borders `#857870` (4.2:1). Focus rings: ink on paper and orange, orange on ink, never orange on paper. | SPEC §2, Contact; MOTION §4, §11; `FixesAccess`, `MotionExtras`, `TextMotion`, `Main`, `Mobile` |
| 7 | Project footage under reduced motion and keyboard | Keyboard focus shows a still preview beside the card only if it fits without covering the focused link; Escape hides it. Reduced motion and keyboard use the Darkroom poster, now from the **last** frame. Under 1024, previews are inline. | SPEC §5; MOTION §5; `FixesHero`, `MotionExtras`, `Mobile` |
| 8 | Physics tests the solver can't pass | Rope test uses a reachable 588 px span; the catch stretch (≈ 627.6 px) is tested on its own. The energy test starts at the first right peak and includes the bungee energy. The intro is profiled too, with fallbacks for its repainting shadows. | MOTION §0, §1, §2; ACCEPTANCE |
| 9 | Stats when a field is missing | Zero is real; missing means the tile and its clause are left out; one screen-reader sentence carries the numbers; the glyphs are hidden. Fixtures for true zero, missing PR count and an incomplete provider. **The fetch-stats guard is in the PR as its own commit, unless you say no** (see below). | SPEC §5; MOTION §12; ACCEPTANCE; build prompt; `FixesHero` |
| 10 | Handoff not reproducible in a fresh checkout | The build prompt tells Claude Code to copy the handoff (and the updated résumé) from your checkout and commit them as the branch's first commit; the recording stays local. Fonts: `wdth.css`, one Archivo preload, verified in the built HTML. | SPEC §3; build prompt; ACCEPTANCE |
| 11 | XCEED figure out of date | Uses the résumé: "260+ GitHub contributions to the team's repositories in 2026", in the shared data, read by Experience. Credentials counters stay bound to `stats.json`. | SPEC §5; boards `Main`, `Mobile`, `MotionExtras`, `TextMotion` |
| — | Creative recommendation | **One engineering decision per project card**, in bold under the title, on every device. **LitGit gets a static "Two ways into one repo" diagram** (a new solution → one commit; bulk sync → background tab, rate-limited) as its desktop hover preview and its inline preview under 1024. Same grid, links and order. | SPEC §5; `FixesHero`, `Main`, `Mobile`, `MotionExtras` |

### Design choices worth knowing

- **R3, a 16 px hidden zone instead of 3°.** Codex suggested a 3° margin. On phones the swing is only ±7°, so 3° would rule out almost every headline. A fixed 16 px beyond the swap point is the same safety on every screen size. The physics is deterministic, and a test checks every right extreme of the first 10 swings.
- **R3, the static composition is a valid result.** With the reference wording, 360 and 320 px get the still hero. Claude Code's real headlines can be shorter (≤ 7.2 em per line swings from 360 up), but nothing forces the copy to be cramped just to swing.
- **R5, no pile on phones.** 24 chips need about 10 rows at 342 px whatever we do, and a random pile tilts and overlaps them. The drop into place keeps the weight and keeps every label readable.
- **Mobile titles** went from 48 to 40 px: "CREDENTIALS" at 48 px is ≈ 403 px and overflowed the 342 px column. Under 1024 the size is content width ÷ 8.5.
- **Mobile gutter** is 24 px under 768, as the Mobile board always showed (the old clamp gave 31 px at 390).
- **Hard-edged focus window**, not a dimmed or blurred spotlight: it keeps the "no glows" rule.

### For Ishan to decide

1. **NITJ Data Science Club**: show it under Education? It isn't on the new résumé. Until you confirm, it stays in the data, flagged, and is not shown.
2. **Languages (English, Hindi)**: show them in Credentials? Same default: not shown until you confirm, and the column is left out.
3. **Stats guard**: the fetch-stats validation goes into the V2 PR as its own commit (recommended, easy to drop in review). Say no here if you'd rather keep `scripts/fetch-stats.mjs` out of this PR.
4. **Committing the handoff**: the build adds `handoff/portfolio-v2/` and your updated `public/resume.pdf` as its first commit, so Codex can review against it. If you'd rather commit the résumé yourself first, or keep the handoff out of the repo, say so before starting Claude Code.
5. **Project decision lines**: the four lines are on the boards and in SPEC §5. Tell me or Claude Code if any should be worded differently.

Answers go here, under this list. Nothing else is open: the handoff is ready for Claude Code with these defaults.
