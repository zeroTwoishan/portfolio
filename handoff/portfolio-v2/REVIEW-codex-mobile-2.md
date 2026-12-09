**ready for Claude Code** — both mobile design blockers are resolved. Use the corrections below when translating the handoff into the build.

## Recheck of REVIEW-codex-mobile.md

| Previous finding | Result | Evidence |
|---|---|---|
| Hero → About can wait indefinitely | Resolved in the design | MOTION §17.1 gives either visibility observer permission to request the hold. The first request owns a 600 ms wall-clock deadline independent of the hero’s subscription. The state-by-state check is below. R5Walkthrough frames 03–09 illustrate both paths. |
| Footer overflows with the shipped font | Resolved at all six requested widths | The seven glyphs total 981.00 px. With gaps and overhangs the reference row is 1057.00 px. Both rods and all twelve resting letter boxes fit in Chromium at every width below. The remaining 820 px discrepancy concerns the chosen size. |
| “Swing it” on failed geometry | Resolved | R5Phone320 has two distinct examples. The failed-fit 320 frame has no button. The 390 reduced-motion frame with valid geometry offers one requested swing. SPEC §5c, MOTION §2 and ACCEPTANCE “Access and safety” agree. Production geometry must use the final ASK ISHAN text and the union of both layers. |
| Rail focus and Tab order | Resolved for layout and navigation | App.jsx already places Footer immediately after main, and Header lives inside Hero. Mounting the nav between main and Footer gives ordinary document order in both directions. The four-link sequence and an ambiguity in the test wording are covered below. |
| Next note and final Credentials focus | Resolved in the contract | MOTION §16.1 keeps focus on the button for notes 1–6, reserves rapid activations, and announces the reconciled reading-line note once. Clicking the final decorative NOTE does nothing. The separate “Credentials ↓” button focuses the real heading when scrolling settles, immediately if already there. Running the R3Ideas callbacks in Chromium put focus on the heading and left “Field note 7 of 7” in the polite region. Actual speech still needs a screen-reader check on the build. |
| Live reduced motion during a turn | Resolved in the contract and phone reference | MOTION §§16.1/17.4 and ACCEPTANCE cover the leaf, year, tug, swing and pending sound on both layouts. In Chromium I queued a phone scroll to NOTE, observed a live leaf with the queue busy, and toggled reduced motion. The leaf disappeared, shown and target both became 6 (LESSON), with zero remaining animations and no later tug. Source inspection confirms that the stored audio source is stopped. The desktop prototype limitation is below. |
| Activity loses historical weeks | Resolved | ACCEPTANCE R2 explicitly retires the narrow latest-N test. SPEC §5b/5c and MOTION §17.5 retain every intersecting week (53 in this snapshot), open at the latest end, support horizontal touch and focused keyboard navigation, preserve vertical page scrolling and immediately reveal newly visible weeks during the sweep. §5b explicitly replaces §5’s older sizes. Verify native gestures on the build. |
| Sheet scaling | Resolved | I replayed the R4More sheet constraints at 1/240 s, with lengths, gravity, draft and release impulses multiplied by scale and both drag coefficients and turning coefficient divided by scale. Release sag was **169.73 px** at 1 and **96.75 px** at 0.57. Normalized sag was **169.73 px** for both. The first post-release crossing of absolute tilt ≤3° was **0.3333 s** in both runs. This passes the 3% and 0.01 s tolerances. |
| 320 px lesson text width | Resolved | SPEC §5c and R5Phone320 now agree on **232 px**. The 272 px content box loses two 6 px frames and two 14 px paddings. Both lesson paragraphs remain real text. |

## Hero → About hand-off cases

These are design and test-contract checks against the existing scheduler. The branch still has independent Hero and About effects. The walkthrough is a timestamped storyboard.

| Case | Required outcome and test coverage |
|---|---|
| Slow scroll stops with About ≥30% and hero ≥40% | About requests the hold itself. Stop swaps and release once when the visible glide completes or the deadline expires. A second observer callback cannot extend it. Covered by the moment and pure test. |
| One-frame fling from a moving hero | If the hero is already off-screen when About qualifies, release on that frame. Use actual viewport visibility for this decision. The current scheduler’s 100 px observer margin also includes off-screen elements. Covered by the fling test. |
| Hash jump to #about, restored scroll, or reload below the hero | Initialize from the current visibility. An absent or off-screen hero releases immediately. A portrait already at rest stays there. Covered by the direct-entry test. |
| 320 static geometry or compact hero already holding | Both release immediately. A static hero has no simulation to signal completion. An automatic hold stays held on return. Covered by the pure cases and the 320 moment. |
| Visitor paused the hero | Release immediately. Preserve Play as the next action. Scrolling back or restoring visibility cannot restart the swing. Covered by the Pause moment and §2. |
| Reduced motion | Release the dependency immediately and paint the portrait at rest under §0. No drop or glide plays. Covered by the reduced-motion moment and global rule. |
| Hero unregisters, or tab hides during a visible glide | The helper keeps the original absolute deadline. On visibility restoration it checks elapsed time, commits the hero hold and releases an eligible portrait once. A background timer can run late. Current acceptance checks the deadline value but does not exercise this sequence. Add the integration case below. |

## Footer measurements

I loaded the local Archivo Latin width WOFF2 in headless Chromium 158. The font embedded in R6FooterFit matches the repo file byte for byte. At 178 px, weight 900, stretch 112%, with zero tracking, the advances in CSS pixels were **K 161.453, E 140.266, S 142.234, H 163.234, A 153.438, R 152.547, I 67.828**. The six gaps add 48 px and the two overhangs add 28 px.

| Viewport | Content width | Font size | Rendered KESHARI rod | Space to right gutter |
|---:|---:|---:|---:|---:|
| 320 | 272 | 45 | 267.22 | 4.78 |
| 360 | 312 | 52 | 308.75 | 3.25 |
| 390 | 342 | 57 | 338.39 | 3.61 |
| 1024 | 860.16 | 144 | 855.09 | 5.06 |
| 1280 | 1075.20 | 181 | 1074.77 | 0.42 |
| 1440 | 1200 | 200 | 1187.59 | 12.41 |

For each row I rendered both names as individual auto-width glyphs with scaled gaps and rod overhangs, then compared 14 DOM rectangles against the content box. Separately, the three actual R6 board frames spanned **24–291.19**, **24–332.80**, and **24–362.50** within boundaries ending at 296, 336, and 366 px. R5Phone320 uses 45 px, R5Phone390 and the walkthrough use 57 px. The old 937 px estimate survives as a synthetic collision fixture and a struck-through historical test. The rendered acceptance check specifies browsers, font readiness, both rods, every letter and the resting state. Safari, Firefox and the implemented site still need that check.

## Findings for implementation

| Severity | Area | File and section | What goes wrong | Evidence | Smallest fix |
|---|---|---|---|---|---|
| should fix | Hand-off regression coverage | ACCEPTANCE, Mobile pass, Moments and Tests · MOTION §17.1 | A helper can return the correct deadline while its integration still waits forever for an unsubscribed frame or restarts on tab return. | The pure test checks the deadline at request time. The fling test starts with the hero already off-screen. Neither starts a settle and then suppresses all hero frames. | Start a visible settle, unregister the hero immediately, and advance a controllable wall clock 600 ms without frames. Assert one release. Repeat with the tab hidden past the deadline, then restore and deliver a stale completion. Assert the final Layer A hold, one release, no replay, and a preserved visitor Pause. |
| should fix | Tablet footer size | MOTION §16.6 “Size” · SPEC §5b Footer | Two different sizes are given for the same tablet. | At 820, W ≈689. The uncapped calculation is 116, but both documents cap widths below 1024 at 58. Applying that rule gave 58 in Chromium. | Use **58 at 820** under the stated rule and correct the 116 example. Add 820 to the pure test. Include **1280** in the rendered browser test too, since it has only 0.42 px of spare width. |
| should fix | Desktop calendar reference | R3Ideas A, flip/end and paperSound · MOTION §16.1 | Copying the desktop prototype’s normal completion path on a live reduced-motion change can start another turn or play the delayed flap. | The board’s end callback schedules pump and can start a backward settle. paperSound schedules a second source in advance. The desktop demo has no preference-change cancellation path. The corrected phone board and written desktop rules do. | Give the build a cancellation path separate from normal flip completion. Invalidate pending callbacks, stop scheduled sources, clear the queue, and paint the reading-line note. Exercise the desktop mid-flip and queued cases in ACCEPTANCE. |
| nit | Rail link count and give-way | MOTION §13 amendments · R5Fixes · ACCEPTANCE R2 Profile rail | “Three rail links” drops one of the four approved profiles. “After the next Tab” could also hide the rail while focus is moving between its links. | ACCEPTANCE names GitHub, LinkedIn, LeetCode, Email. From GitHub, the next Tab ordinarily lands on LinkedIn inside the same nav. An already inert rail is skipped on reverse navigation. | Specify four links. Test the ordinary sequence with the rail visible. With the footer uncovered, Tab within the rail keeps it visible, leaving the nav releases it, and subsequent traversal skips it while inert. |

## Decisions for Ishan

- **No decision is required before implementation.** Keep the compact lesson dock and Darkroom tap-to-play with its last-frame poster. Both have still states and preserve native scrolling.
- The first calendar page can show “—” until you confirm your 2025 joining month. The Data Science Club and Languages entries can stay hidden pending confirmation.

This verdict covers the design handoff. The earlier build-review findings on intro focus, menu focus and saved stats still apply. Verify those on the feature branch along with real-device touch scrolling, off-screen sleep, frame cost, assistive-technology announcements and cross-browser footer fit.
