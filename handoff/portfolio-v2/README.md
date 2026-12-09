# Portfolio V2 handoff

Approved design and motion for Ishan's portfolio redesign, 8 Dec 2026. **Revision 2, 9 Dec 2026:** five changes to the built V2 on `feat/portfolio-v2`. See **Revision 2** at the end; it overrides everything above it where they differ. **Revision 3, 9 Dec 2026:** weight, paper and sound (a wall calendar, a corner peek, sound, depth, a tear-off message, a wind-chime footer and Experience tags). See **Revision 3**; it overrides everything above it, Revision 2 included. **Mobile pass, 9 Dec 2026 (after Codex's Revision 3 review):** see the last section; it resolves that review and designs the phone experience, and it overrides everything above it.

## How to use this folder

1. **Codex reviews the design** (no code yet). Paste [PROMPT-codex-review.md](PROMPT-codex-review.md) into Codex. It writes `REVIEW-codex.md` in this folder.
2. **Ishan takes the review back to Claude (the designer).** Claude updates the files here and records what changed under **Decisions after review** below. _Done, 8 Dec 2026._
3. _Optional:_ **Codex re-checks the revision** with [PROMPT-codex-recheck.md](PROMPT-codex-recheck.md). It writes `REVIEW-codex-2.md`.
4. **Claude Code builds it.** Paste [PROMPT-claude-code-build.md](PROMPT-claude-code-build.md) into Claude Code. It works on a branch and opens a draft PR.
5. **Codex reviews the PR** as usual (`.github/AGENT-HANDOFF.md`), and Ishan merges.

**Revision 2:**
6. **Codex reviews the Revision 2 design with Ishan** using [PROMPT-codex-review-rev2.md](PROMPT-codex-review-rev2.md). It writes `REVIEW-codex-rev2.md`. Fixes go back to Claude (the designer).
7. **Claude Code implements it** on `feat/portfolio-v2` with [PROMPT-claude-code-rev2.md](PROMPT-claude-code-rev2.md).

**Revisions 2 and 3 together** (neither has been reviewed or built yet, so steps 8–9 replace 6–7):
8. **Codex reviews both with Ishan** using [PROMPT-codex-review-rev3.md](PROMPT-codex-review-rev3.md). It writes `REVIEW-codex-rev3.md`. Fixes go back to Claude (the designer).
9. **Claude Code implements both** on `feat/portfolio-v2` with [PROMPT-claude-code-rev3.md](PROMPT-claude-code-rev3.md): build-review fixes first, then Revision 2, then Revision 3.

**Mobile pass** (Codex reviewed Revisions 2 + 3 in `REVIEW-codex-rev3.md`: “not ready”; this pass resolves it):
10. **Codex reviews the mobile pass with Ishan** using [PROMPT-codex-review-mobile.md](PROMPT-codex-review-mobile.md). It writes `REVIEW-codex-mobile.md`. _Done: “not ready”, two blockers._
11. **Mobile correction pass** (Claude, the designer): resolves `REVIEW-codex-mobile.md`. See **Mobile correction pass** below. _Done, 9 Dec 2026._
12. **Codex re-checks the correction pass with Ishan** using [PROMPT-codex-review-mobile-2.md](PROMPT-codex-review-mobile-2.md). It writes `REVIEW-codex-mobile-2.md`.
13. Then step 9, with the updated [PROMPT-claude-code-rev3.md](PROMPT-claude-code-rev3.md), which includes the mobile pass and its corrections.

## What's here

| File | What it is |
|---|---|
| `SPEC.md` | Layout, colour, type, spacing and content for all nine sections |
| `MOTION.md` | Every effect with exact numbers, triggers, touch, reduced motion and accessibility |
| `ACCEPTANCE.md` | Definition of done, including the required tests |
| `PROMPT-codex-review.md` | Prompt for Codex's design review |
| `PROMPT-claude-code-build.md` | Prompt for Claude Code's build |
| `PROMPT-codex-recheck.md` | Optional: prompt for Codex to confirm the revisions before the build |
| `PROMPT-codex-review-rev2.md` | Revision 2: prompt for Codex's design review |
| `PROMPT-claude-code-rev2.md` | Revision 2: prompt for Claude Code's implementation |
| `PROMPT-codex-review-rev3.md` | Revisions 2 + 3: prompt for Codex's design review (replaces the Revision 2 one) |
| `PROMPT-claude-code-rev3.md` | Revisions 2 + 3 and the mobile pass: prompt for Claude Code's implementation (replaces the Revision 2 one) |
| `PROMPT-codex-review-mobile.md` | The mobile pass: prompt for Codex's review with Ishan |
| `REVIEW-codex-mobile.md` | Codex's mobile-pass review, kept as written |
| `PROMPT-codex-review-mobile-2.md` | The mobile correction pass: prompt for Codex's re-check with Ishan |
| `REVIEW-codex-rev3.md` | Codex's Revision 2 + 3 review and Ishan's follow-up, kept as written |
| `PROMPT-claude-design-after-rev3.md` | The brief for the mobile pass, kept as written |
| `REVIEW-codex.md` | Codex's design review, kept as written |
| `reference/design-boards/*.dc.html` | The design-canvas boards, including working motion prototypes. Read the `<script>` blocks as plain JS. `FixesAccess` and `FixesHero` hold the review resolutions; `R2Rail`, `R2FieldNotes`, `R2Activity` and `R2PortraitHero` hold Revision 2; `R3Ideas` and `R4More` hold Revision 3 (live prototypes); `R5…` hold the mobile pass and the review resolutions; `R6FooterFit` holds the measured footer fit. |
| `reference/frames/*.png` | Frames from the reference recording (the recording itself stays on Ishan's machine) |
| `reference/data/` | Skills fixtures: the desktop pile, and the wrapped slots at 390 and 320. `superseded/` keeps the old mobile pile. |
| `reference/tools/pile.mjs` | The pile simulation (fixed 1/240 s step, seed 3) and the wrapped-slot layout |
| `reference/tools/hero-geometry.mjs` | The hero swap and amplitude geometry, with the headline fit loop |

Design canvas (private to Ishan): https://claude.ai/artifact/8KDY4MAX3yYxqTJFm8HWos. The boards there are the same as in `reference/design-boards/`.

## Decisions already made (don't re-open)

- Direction: 90% the reference recording, 10% ours, with the "things that hang, swing and have weight" motion system.
- Section order: Hero → About → Experience → Projects → Skills → Field notes (Revision 2; was Education) → Credentials → Contact → Footer.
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

## Revision 2 (9 Dec 2026)

Ishan asked for five changes after seeing the build on `feat/portfolio-v2`. Everything else stays: Archivo, the orange / ink / paper palette, the hanging-object motion, the section order (with Field notes in Education's place), and every decision above.

| # | Change | What it is | Where |
|---|---|---|---|
| 1 | **Profile rail** | V1's `SocialRail`, redrawn for V2: GitHub, LinkedIn, LeetCode, Email and a fine line, bottom-left of the desktop gutter. The active mark tilts and a short label slides out on hover or keyboard focus; the 44 px targets never move. The rail takes the colour of what is behind it and is split exactly where a section boundary crosses it, the way the hero's cord splits the words. It gives way only when the footer's links are actually uncovered (the sticky footer is "in view" long before that). Under 1024, Contact (now with an Email pill) and the footer carry the four links, in the same order. | SPEC §5 Profile rail, Contact, Footer; MOTION §13; `R2Rail` |
| 2 | **Field notes** replaces Education | From the recording: a date stays in view while the milestones pass, and the last date becomes NOTE. Here it is an orange card on two short cords, sticky beside the notes on desktop. The month rolls when the milestone changes; only the year digits that change move; the lesson turns the card to LESSON / NOTE in one roll with no blank frame. Each change gives the card a small level swing on its cords. Seven notes: the six `story` milestones and the Darkroom lesson "Free hosting goes to sleep". The opening milestone keeps the NIT Jalandhar detail and CGPA 8.44. Phones read it with ordinary scrolling: year headings, dated notes, and the lesson as the hanging card. Nav label "Field notes". | SPEC §1, §5 Field notes; MOTION §14; `R2FieldNotes` (live prototype) |
| 3 | **Activity board** in Credentials | V1's stats layout in V2's style: LeetCode solved, GitHub contributions (last year), PRs authored, **PRs merged**, public repos; the difficulty bar; both calendars on one date axis. One entrance: flaps settle → the bar fills at its real proportions → one sweep reveals both calendars across the same dates. Missing data closes the layout up; zeros stay. | SPEC §5 Credentials; MOTION §12, §15; `R2Activity` (playable) |
| 4 | **Portrait silhouette** | The swing's shadow moves from the square `<figure>` to the rounded frame only, so the border and shadow follow the 64 px radius at every angle and no pale square corner shows. Ring and cord stay above. | SPEC §5 About; MOTION §3; `R2PortraitHero` |
| 5 | **ASK ISHAN** | Layer A becomes "Ask Ishan" (no period). The engineering questions and the pendulum stay. Copy only, not a chatbot; the AI stays deferred. Narrower than "Hire Ishan", so the fit can only improve. | SPEC §5 Hero; `R2PortraitHero` |

`Main` and `Mobile` show all five in place. Where an older board disagrees, the four `R2…` boards and this folder win.

### Design choices worth knowing

- **Field notes is an ink section.** An orange card can't read on Education's orange band, and three paper sections in a row (Projects + Skills, Field notes, Credentials) would flatten the page. Ink keeps the light / dark alternation (paper, ink, paper, ink) and puts the orange in the card itself. The page loses its mid-page orange band; the hero, the card and the footer keep the orange.
- **Field notes and Experience don't look alike:** Experience is a ruled timeline that follows reading; Field notes has no line, one note at a time beside a hanging date.
- **The rail split, not a colour fade.** Each pixel of a mark is ink over light or paper over dark, so it is legible at every scroll position, even when a boundary cuts a mark in half.
- **No brand colours on the rail.** V1 lit each mark in its brand colour on hover; V2 keeps to its palette, and the tilt and label do the work.
- **Calendars on one axis, one sweep.** Stacking them (instead of side by side, as in V1) gives each 16 px cells on desktop and lets one line reveal the same week in both at once.
- **Phones show the latest 26 weeks**; tablets and desktop show the whole year. The yearly active-day totals stay in the captions.
- **The 55% line.** A note becomes active when the top of its text crosses 55% of the viewport, so the note beside the card is the one being read, not the one leaving.
- **The card swing** is a bifilar pendulum: two parallel cords keep it level, so it reads as a hanging sign, not a second pendulum competing with the hero.

### Open items for Ishan

1. **Field notes on ink.** Approve, or keep Education's orange band and make the date card ink instead (everything else stays the same).
2. **The 2025 milestone has no month** in `story` ("2025"). Which month did you join NIT Jalandhar (for example "Aug 2025")? Until then the card's month window shows "—". Joining month only; the JEE result needs no month.
3. **Order of work.** Codex's build review (`REVIEW-codex-build.md`, in your main checkout, not on the branch) lists blockers in the intro focus window, the menu and the stats guard. Recommended: Claude Code fixes those first, then implements Revision 2 on the same branch. The Activity board depends on the stats-guard fixes either way.
4. Still open from before: the **NITJ Data Science Club** and the **Languages** list stay flagged and hidden.

## Revision 3 (9 Dec 2026)

After Revision 2, Ishan and the designer explored "3D throughout", sound, and a wall calendar that drops in and flips. Everything below was tried live on the canvas and approved. It adds weight, paper and sound to the existing "things that hang, swing and have weight" system. There are no new sections, no new colours, no glows, and no new dependencies.

| # | What | In short | Where |
|---|---|---|---|
| A | **Field notes becomes a wall calendar** (desktop) | **Drop:** when the notes reach the top of the viewport, the calendar drops from above on two springy cords and bounces to rest. **Pages:** each note turns one page over the binding. The sheet bends as it turns and casts a shadow, and backward turns land with a small settle. **One note, one page:** a queue flips every page in order (faster when several are due), never skips and never cuts a flip short, with gentle proximity snapping and no scroll lock. The year is printed on the board and rolls only when it changes. The phone layout is unchanged. | SPEC §5b; MOTION §16.1; `R3Ideas` A |
| 3 | **The calendar corner peeks** | Hovering lifts the bottom-left corner on a spring, further near the corner, to peek at the next month. Clicking carries on from there in one motion: the fold levels into a half fold, which lifts over the binding. | MOTION §16.2; `R4More` 3 |
| B | **Skills collision sound** | A woody clack per hit, scaled by impact and chip width, at most one every 24 ms. | MOTION §16.3; `R3Ideas` B |
| — | **Sound, site-wide** | Off by default and synthesized in the browser (no files). One switch, in the header, the menu and the Skills header, remembered for the visit. It covers the paper flip, the peek, the clacks, the tear and the chimes. | SPEC §5b; MOTION §16.0 |
| C | **Depth** | The portrait and Contact's IK tag get an 8 px ink edge and twist a little as they swing. Project cards tilt toward the cursor with their content at depth. Text, the hero wipe and backgrounds stay flat. | MOTION §16.4; `R3Ideas` C |
| 4 | **The message tears off the pad** | The Message field is a notepad sheet. After a confirmed send it is tugged and torn left to right, and the freed side sags. The paper springs level, the right edge dips, and it glides out over the footer. It is simulated as a flexible sheet, with a rip sound. Errors never tear. | SPEC §5b; MOTION §16.5; `R4More` 4 |
| 5 | **The footer wordmark is a wind chime** | The letters hang on V-shaped threads from two rods. The cursor swings them, neighbours knock and ring pentatonic bells, and a gust blows through each time you reach the footer. | SPEC §5b; MOTION §16.6; `R4More` 5 |
| 6 | **Experience tags** | Each timeline marker becomes a nail with a small tag (NOW / NEXT). It swings when the reading line reaches it, and swings back on the way up. | SPEC §5b; MOTION §16.7; `R4More` 6 |

Where `R3Ideas` / `R4More` and the files here differ, **the files here win** (as with every board). Revision 3 sits on top of Revision 2. Neither is built yet, so both go to Codex and then Claude Code together (steps 8–9).

### Design choices worth knowing

- **The calendar replaces the Revision 2 date card on desktop.** It keeps the active-note rule, the sticky column, the seven pages and LESSON / NOTE. It drops the per-digit year roll (the year now rolls as a word on the board) and the 64 px nail cords (it now hangs from the top of the viewport).
- **One page per note without locking the scroll.** Mandatory snapping or wheel hijacking would fight trackpads, keyboards and screen readers. The guarantee comes from the queue, and the snapping is only a gentle help.
- **The peek click continues the hover.** The first version reset the corner and started a separate flip, which flickered. Now the 2D fold hands over to the 3D leaf at the same position.
- **The paper is simulated, not keyframed.** Keyframes read as scripted. A flexible sheet with gravity, air drag (strong across the sheet, weak along it) and the air's turning moment gives the sag, the springback and the exit Ishan described. The draft to the right makes sure it always leaves that way.
- **The chimes hang from V-bridles.** H, N and K have no solid point at the top centre, so a single thread would end in empty space.
- **Sound is opt-in and per visit.** A portfolio that makes noise on its own is a reason to close the tab.

### Open items for Ishan

1. **Sound switch placement:** header + menu + Skills header (recommended, as specified). Or only in the Skills header, where the first sounds happen.
2. **The 2025 joining month** (from Revision 2) now also names the first calendar page; it shows "—" until you give it.
3. Still open from Revision 2: Field notes on ink, the order of work (build-review fixes first), the Data Science Club, and Languages.

## Mobile pass and the Revision 3 review (9 Dec 2026)

Codex's review (`REVIEW-codex-rev3.md`) said **not ready**: three blockers and ten further findings. Ishan then confirmed the desktop wall calendar and asked for the whole phone experience to get the same care. This pass does both. **Codex and Ishan review it before Claude Code builds** (step 10).

### Where to look

| Board | What it is |
|---|---|
| `R5Phone390` | **The whole page at 390**, in two halves (hero → Skills, Field notes → footer), settled, with a design note beside each section |
| `R5Phone320` | **The tightest layouts at 320**: hero fallback, menu with the sound switch, About, Experience title and counter, a project card, the compact calendar, Activity, Contact, the fitted footer |
| `R5Walkthrough` | **A thumb's walk** in 19 frames (the hand-off twice since the correction pass: slow scroll and fast swipe): ASK ISHAN swinging → menu → the pendulum hands off to the portrait → Experience tags → a preview under the thumb and playing → skills → a sheet turning → NOTE docked → Activity → the tear and the error → the footer gust |
| `R5FieldNotesPhone` | **The compact calendar, live** (scroll inside the phone; reduced-motion and sound toggles), the NOTE hand-off frame by frame, reduced motion, no JS, 320 |
| `R5Activity` | **Activity that fits its container** at 1440, 1024, 820, 390 and 320, with LeetCode missing at 1024 and 390, and the sizing rule |
| `R5Fixes` | Desktop: the rail's focus as the footer appears, the calendar's navigation rules, and the paint rules |
| `R3Ideas` A (updated) | The desktop calendar now has the real **Next note** button and **Open at note 5** (deep link) |
| `R4More` (updated) | The peek's last page is final; hard shadows; the tear runs on one simulation clock |

Text: SPEC §5b (Next note, Activity sizing) and **§5c (mobile)**; MOTION amendments in §13, §15 and §16, plus **§17 (mobile)**; ACCEPTANCE, superseded lines marked, plus **“Mobile pass”**.

### How each finding was resolved

| Codex finding | Resolution |
|---|---|
| **Blocker:** calendar acceptance (R2 digit roll vs R3) | The R2 desktop checks are **struck through and marked superseded** (digit roll, 64 px swing, phone card). Kept: the 55% line, the list, the hash alias, SSR. The queue test is canonical: 0 → 4 is 300, 300, 300, 680 ms, and §16.1's prose now says so. |
| **Blocker:** corner navigation has no accessible control | A real **Next note** `<button>` outside the `aria-hidden` calendar, with a polite live region. A click on the calendar routes to the same action. A **reserved destination** owns the queue until scrolling settles (150 ms), then reconciles with the note on the line. Covered: reverse mid-flip, deep link, the final page (no wrap; the button becomes “Credentials ↓”), reduced motion (instant). Live in `R3Ideas`, rules in `R5Fixes` and MOTION §16.1. |
| **Blocker:** heatmap width at 1024 | **Sizing from the board's own width**: labels left only when they fit; then 16/4, 13/3, 10/3 above; phones get a shared horizontal scroller (12/3) of the whole year that opens at the latest week. Shown at 1440, 1024, 820, 390 and 320 (`R5Activity`), with LeetCode missing. |
| Rail focus and give-way | Focus wins: the rail stays while focused and leaves after Tab moves on. The ring is drawn in both clipped layers, so it splits with the mark. One nav after the header, `inert` until intro release. Cached give-way geometry. (`R5Fixes`, MOTION §13) |
| Boundary while an edge sags | Sample §8's quadratic at the rail's x from the cached edge state. |
| Data integrity | Guard fixes first; heat validated before layout (0–4, contiguous days); full-window captions; incomplete difficulty → no bar; the board caption fixed (70). |
| Entrance cost | Week groups built once; one translated sweep line; missing data completes its stage at once (MOTION §15). |
| Restored scroll and the peek | Entry sets `shown = target`; NOTE is final; snapping is optional, off under reduced motion, released at the section boundaries. |
| Paint and gradients | A declared **paper-shading exception**; the flap shading is prepainted and moved by transform; the cast band uses `scaleY`; hard silhouettes with no blur, and no filter on a viewport layer; cached geometry; profile at 4×. |
| Send lifecycle and the sheet test | One confirmed-success event (snapshot, announce, reset once, tag kicked at release); errors and mailto never tear; one simulation clock; the tear-front rule; centre = the top-edge centroid; the level test is the first crossing; collapsed strips are hidden. |
| Sound | Hydrate after mount, resume on the first gesture, one master gain, cancel pending sounds on mute / hide / reduced motion, disconnect on end, the compact-landing clack, the menu switch before CV. |
| Chimes fixture | Published widths, heights, gap, T, the timed swipe and the sleep thresholds; delays in simulation time; the gust is independent of the rail. |
| Interaction ownership | Tilt an inner layer, never the article or its links; reset on keyboard focus. Tags kick on §4's marker transition; labels come from the data. |
| Nit: header layering, draft PR | The “fixed header” sentence is removed (the header scrolls away with the hero). The build prompt: “use the draft PR if one exists, otherwise open one at the normal handoff.” |

### The phone, in short

- **Hero → About:** the pendulum gets at most 0.6 s to settle at ASK ISHAN before the portrait drops from the seam, so only one thing swings at a time; if the hero is off-screen, static, paused or reduced, the portrait drops at once (correction pass).
- **Experience:** a slim sticky bar carries “EXPERIENCE · 01 / 02” (the title and counter can't share a line under 1024), and the tags swing at the nails.
- **Projects:** previews hang on a hard shadow and press 4 px under the thumb; Darkroom plays only when you tap “▶ Play clip”.
- **Field notes:** Codex's compact calendar. An orange binding with the year sticks at the top; one month sheet turns per note at the reading line; at the lesson it turns to NOTE, the year becomes LESSON, and the lesson card docks under it to become the rest of the calendar. Both paragraphs read in full.
- **Activity:** readable 12 px cells in one shared scroller, the whole year a swipe away.
- **Contact and footer:** the notepad tears on success and keeps your words on error; the chime wordmark fits itself to the width from the measured letters (57 / 52 / 45 px at 390 / 360 / 320) and blows once as you arrive.

### Confirmed by Ishan vs recommended

- **Confirmed (9 Dec):** the desktop wall calendar (one sheet per milestone, the whole year rolling, LESSON / NOTE last); retiring the digit-roll check; a year-only first page until the joining month is known; the mobile design pass, reviewed before the build.
- **Recommended, for your review:** everything in SPEC §5c and MOTION §17, the compact calendar, the hand-off rule, the Experience sticky bar, tap-to-play previews, the Activity scroller, Next note's placement and label, and the rail's focus-wins rule.

### Choices that genuinely need Ishan

1. **The compact calendar's dock:** the lesson becomes the bottom of the calendar (recommended), or the strip simply scrolls away and the lesson keeps its own small binding.
2. **The Darkroom preview on phones:** tap to play (recommended, no autoplay), or the poster only.
3. Still open: the joining month for the first page; the Data Science Club and Languages stay hidden until you say otherwise.

## Mobile correction pass (after `REVIEW-codex-mobile.md`, 9 Dec 2026)

Codex said **not ready** with two blockers: the portrait could wait forever on a hero that had stopped animating, and the phone footer sizes didn't fit the real Archivo lettering. Ishan asked for a targeted correction pass that keeps the approved desktop wall calendar, the ASK ISHAN hero and the responsive Activity layout. **Codex re-checks it with Ishan before Claude Code builds** (step 12).

### Where to look

| Board | What changed |
|---|---|
| `R6FooterFit` (new) | The chime wordmark at 320, 360 and 390, rendered in the repo's own Archivo (embedded), with the 24 px gutters drawn. The measured glyph advances, the fit table, and a live check of the rods and letter boxes against the content box (all three pass). |
| `R5Walkthrough` | Frames 03–06: a slow scroll (0 s → hold requested at 0.3 s → dropped by 0.6 s → at rest). Frames 07–09: a fast swipe (the hero is off-screen next frame, so the portrait drops at once). Timestamps on every frame. |
| `R5Phone320` | The failed-geometry hero has **no “Swing it”**; a new 390 reduced-motion frame (geometry passes) is the only one with it. Lesson text 232 px; footer 45 px. |
| `R5FieldNotesPhone` | Switching **Reduced motion** on mid-turn now cancels the leaf, year roll, tug and sound, and jumps to the reading-line note. Try it with a sheet in the air. |
| `R3Ideas` A | **Credentials ↓** scrolls to a real Credentials section and focuses its heading once scrolling settles. The live region speaks once per settled note. |
| `R5Fixes` | The rail's page-level mount and ordinary Tab order; the NOTE / Credentials rows. |
| `R5Phone390` | The footer note (57 px). All phone boards now render in the repo's Archivo. |

### How each finding was resolved

| Codex finding | Resolution |
|---|---|
| **Blocker:** hero → About hand-off can wait indefinitely | Either trigger requests the hold (About 30% **or** hero below 40%). An off-screen, static, paused, holding, absent or reduced-motion hero releases at once; a visible moving one gets one bounded glide to ASK ISHAN, with a **0.6 s wall-clock deadline** owned by the hand-off helper. Pause is preserved. MOTION §17.1 rewritten; four tests in ACCEPTANCE (slow stop between thresholds, one-frame fling, direct entry, 320 static) plus a pure helper test; slow and fast strips in `R5Walkthrough`. |
| **Blocker:** footer fit vs the real lettering | Measured the shipped `archivo-latin-wdth-normal.woff2` at 900 / 112%: KESHARI's glyphs are 981.0 px at 178 px; with six 8 px gaps and two 14 px rod overhangs the row needs **1057 px** (Codex: 1,057). Sizes are now **45 / 52 / 57 px** at 320 / 360 / 390, `letter-spacing: 0`, desktop `min(200, …)`. `R6FooterFit` renders all three inside the gutters and checks them live; ACCEPTANCE now asserts the rendered rod and glyph bounds against the content box. 937 stays only as the synthetic chime fixture. |
| Hero fallback offers “Swing it” | Removed from the failed-geometry hero (board, SPEC §5c, MOTION §2). “Swing it” appears only under reduced motion when the geometry passes (new 390 frame). Production sizes come from the final ASK ISHAN copy and the union measurement. |
| Rail Tab order | The rail `<nav>` mounts at page level after `</main>`, outside the transformed hero. Ordinary Tab / Shift+Tab order; give-way runs after focus leaves; no promised jump to the footer links. Split ring, inert intro state and cached sag geometry unchanged. (MOTION §13, `R5Fixes`, ACCEPTANCE) |
| Focus after “Credentials ↓” | Scrolls to the real section, then focuses its `<h2 tabindex="-1">` with `preventScroll` once scrolling settles (or at once). Notes 1–6 keep focus on Next note; the live region speaks once per settled note; activating NOTE does nothing. (MOTION §16.1, SPEC §5b, `R3Ideas`, ACCEPTANCE) |
| Reduced motion switched on mid-turn | On a live preference change, cancel the leaf, year roll, tug and pending sound, and set `shown = target =` the reading-line note, on desktop and phone. Tested mid-turn and with a queued fast scroll on the live board; ACCEPTANCE covers both. (MOTION §16.1, §17.4) |
| Activity narrow-width test | “Latest N whole weeks” is struck; every intersecting week is retained. Opens at the latest end; ArrowLeft / Home and touch reach history; vertical drags scroll the page; weeks panned into view during the entrance appear at once. (MOTION §17.5, SPEC §5c, ACCEPTANCE) |
| Sheet scaling | Added the missing conversions: the 0.04 turning coefficient ÷ s and the 45 / 150 px/s snap × s, alongside g, the draft and drag. Uses the actual sheet width. A scaled fixture compares normalised sag (169.7 vs 96.7 ÷ 0.57) and first crossing (0.333 s at both). (MOTION §16.5, §17.6, ACCEPTANCE) |
| Nit: lesson text width at 320 | 232 px (272 − 12 − 28), in SPEC §5c and both boards. |

### Kept as recommended, for review

- **The compact lesson dock** (the lesson becomes the bottom of the calendar through ordinary scrolling).
- **Darkroom tap-to-play** on phones, with the last-frame poster as the initial, stopped and reduced-motion state.

### Still open for Ishan

- The 2025 joining month for the first page; the Data Science Club and Languages stay hidden.
- On the build: production touch scrolling, frame cost, off-screen sleep and screen-reader announcements still need checking on real devices (Codex's note).
