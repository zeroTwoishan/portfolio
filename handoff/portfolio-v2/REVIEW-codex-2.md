**Not ready as written. One blocker remains in the landscape menu.** The design direction is ready. Claude Code can proceed with the correction below included in its brief.

| Original finding | Status | Evidence from the revised handoff |
|---|---|---|
| 1. Intro and focus | Resolved in design | MOTION §1 specifies a focus window, an independent 3.2 s release, and late-hydration handling. Test Tab before hydration as well as after it. |
| 2. Tablet and keyboard menu | Partly resolved | MOTION §10 fixes the breakpoint, inert structure, scroll container, and focus return. Its reveal formula still hides the last link on a short screen. |
| 3. Headline wipe | Partly resolved | The union box and 16 px clearance meet the right-side swap requirement. The reference function uses the wrong corner for the left extreme on asymmetric boxes. |
| 4. Pause ongoing motion | Resolved in design | MOTION §2 gives the hero a stationary Pause/Play control and preserves the pause across focus and viewport changes. |
| 5. Skills on phones | Resolved in design | Wrapped slots reproduce eight rows at 342 px and ten at 272 px. Both keep all 24 labels. The desktop simulator reports four rows at 1200 px and five at 860 px, with zero overlaps above tolerance. |
| 6. Contrast and timeline | Resolved in design | SPEC §2 and MOTION §4 give fields a distinct outline and animate timeline markers while keeping entry text legible. |
| 7. Project previews | Resolved in design | MOTION §5 specifies a still poster for keyboard and reduced motion, Escape dismissal, and inline previews on touch. The fresh-checkout asset-generation issue is below. |
| 8. Physics acceptance | Resolved for the original contradiction | ACCEPTANCE separates a reachable 588 px rope fixture from transient stretch. At 240 Hz I obtained a 20.0° catch, 28.6° first right peak, 627.6 px maximum stretch, and under 0.2% energy drift over 60 s from that peak. |
| 9. Stats integrity | Resolved in design | SPEC Credentials and ACCEPTANCE distinguish a valid zero, an absent tile, and an invalid provider refresh. The guard and its fixtures are explicit build work. |
| 10. Fresh worktree | Partly resolved | The build prompt identifies the source checkout and excludes the recording. A fresh branch already contains an older résumé, the poster pipeline needs an untracked input, and the reference CLIs are silent on Windows. |
| 11. XCEED count | Resolved in design | SPEC Experience and the revised boards use the updated résumé’s scoped 260+ figure. The build prompt explicitly updates shared data. |
| Project decision lines and LitGit preview | Resolved | All four lines are grounded in the project data. LitGit’s accepted-solution and bulk-import paths, background tab, rate limiting, and supported domains match the repo and résumé. |

## Remaining issues

- **Blocker — landscape menu visibility.** MOTION §10 gives 640 × 360 a settled drop of 240 px. The seventh link starts revealing at `40 + 34 × 6 = 244` px. Scrolling the panel changes its scroll offset, while link opacity depends on the drop. The CV can receive focus while invisible. Once open, force every link and the email fully visible, and show any focused link immediately during the transition. Test Tab through CV, email and Close at 640 × 360. On the tablet board, correct the 560 px caption to the formula’s 708 px at 820 × 1180.
- **Should fix — portable reference commands.** Both documented Node commands exit successfully with zero output on this Windows checkout. Comparing `import.meta.url` with a hand-built file URL fails for drive-letter paths and paths containing spaces. Use Node’s `pathToFileURL` for the entry check and move the hero’s demo-only width sweep inside it. I invoked the exports independently. All three serialized skills results, including the final newline, match their fixtures byte for byte. The hero demo values match the board table, including 96 px at 1440 × 900, 30 px at 390 × 780, and static at 360 and 320.
- **Should fix — left wipe and static fallback.** In `heroGeometry`, at a negative angle the cord is furthest **right at the top** of the text. Use `union.top - pivotY` for the left clearance and test a left-heavy union. Centered demo boxes conceal the error because the right-side test already dominates. Align SPEC §5 and ACCEPTANCE with MOTION §2 on the button. A geometry failure has no “Swing it” control. A reduced-motion visitor may request one swing when it fits. Check the real copy against the measured hero height, including the 640 px minimum.
- **Should fix — fresh-worktree inputs.** Compare the résumé in the source checkout with the destination by content before staging. Both paths exist, and their Git blob IDs differ. For Darkroom, give the image script a poster-only invocation using the tracked animated WebP. Its current first step reads `source-media/ishan.png`, which exists locally but is absent from `main`. A fresh worktree cannot reach the Darkroom step by running the full pipeline as-is.
- **Nit — tighten the pass criteria.** ACCEPTANCE says all section titles fit on one line, while About explicitly uses “MEET / ISHAN.” Exempt intentional breaks. Scope the 320 px static screenshot to the reference fixture or to final copy that fails geometry. Name the spring settling tolerance and rope starting positions so two implementations can run the same tests. Update the “First visit only” caption in `Effects.dc.html` to match the confirmed full-load behavior.

## Decisions for Ishan

I recommend the README defaults for the project lines, the separate stats-validation commit, and including the handoff and updated résumé in the feature branch. Keep club membership and spoken languages omitted until confirmed. None of these needs another visual design round.

This recheck tested the reference math and fixtures and inspected the board source. Keyboard behavior, focus before hydration, final Archivo measurements, and device performance still need verification in the implemented site.
