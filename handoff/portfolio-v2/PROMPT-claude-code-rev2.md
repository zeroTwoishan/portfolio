# Prompt for Claude Code: implement Revision 2

Paste everything below the line into Claude Code in the `feat/portfolio-v2` worktree, after Codex's Revision 2 review has been settled with Ishan (README, steps 6–7).

---

Implement **Revision 2** of Portfolio V2 on the existing branch `feat/portfolio-v2`. Add commits to the existing draft PR. Follow `CLAUDE.md` and `AGENTS.md`. Never merge; Ishan approves and merges.

**Read first:**
1. `handoff/portfolio-v2/README.md`.
   - The **Revision 2** section, its open items, and any answers Ishan has written under them.
   - Also `REVIEW-codex-rev2.md`, if it exists, and how it was resolved.
2. SPEC.md §1 and §5:
   - Hero (Layer A);
   - About (portrait shadow);
   - Field notes, Credentials (the Activity board), Contact and Footer;
   - Profile rail.
3. MOTION.md:
   - §0, the rules for every effect;
   - §3, the portrait shadow;
   - §12–15, the split-flap, the rail, Field notes and the Activity entrance.
4. ACCEPTANCE.md, the **Revision 2** section. Every earlier box must stay true.
5. The boards, read as source (`reference/design-boards/NOTES.md` explains the format):
   - `R2Rail.dc.html`;
   - `R2FieldNotes.dc.html`, whose script is a working prototype of the card: rolls, NOTE and the swing;
   - `R2Activity.dc.html`, whose script plays the entrance;
   - `R2PortraitHero.dc.html`;
   - the updated `Main` and `Mobile`.
   - Where a board and the written spec disagree, the spec wins.
6. On `main`, for reference only:
   - `src/components/Footer.jsx` (`SocialRail`);
   - `src/components/TechIcon.jsx`, for the four marks: take the path data, not the `simple-icons` dependency;
   - `src/sections/Journal.jsx`;
   - the "Exposure data" panel in `src/sections/About.jsx`.

**Order of work:**
1. **The build-review fixes first**, if they aren't already on the branch. Codex's `REVIEW-codex-build.md` (in Ishan's main checkout, `C:\Users\ivank\OneDrive\Desktop\Programming\portfolio-kit\handoff\portfolio-v2\`) lists blockers in the intro focus window, the menu and `scripts/stats-guard.mjs`. Fix them in their own commits, unless the README says Ishan chose another order. The Activity board must not ship before the stats-guard fixes do.
2. **The small changes:**
   - portrait silhouette (MOTION §3);
   - "Ask Ishan" in `headlines.answer`, with the geometry fit table re-run and pasted in the PR;
   - Contact's Email pill;
   - the footer row order.
3. **Field notes:**
   - Data: a `fieldNotes` list derived from `story` and `lessons[0]`, with the opening milestone's NIT Jalandhar detail taken from `education[0]`. Leave "NITJ Data Science Club" flagged and unrendered.
   - The section, the nav label and the `#education` alias.
   - The card in pure modules: the active-note rule, which windows roll, and the bifilar swing in `src/motion/physics/`.
   - Then the phone layout.
   - Remove `Education.jsx` once nothing uses it.
4. **The Activity board:**
   - Extend `counters` and `statsSentence` to five metrics.
   - A pure calendar-layout helper with tests.
   - The board markup at each size.
   - The one entrance on the shared scheduler.
5. **The profile rail:**
   - Pure helpers for the clip insets and the give-way condition.
   - The component: two aria-hidden visual layers and one set of real links.
   - The tilt spring and the label.
   - Give-way.
6. **Finish:**
   - ACCEPTANCE "Revision 2", ticked in the PR description.
   - Screenshots for each item there:
     - the rail at a light / dark boundary;
     - the date-to-NOTE transition, as frames;
     - the Activity board settled at 1440, 820 and 390;
     - reduced motion;
     - 320.
   - `npm ci`, `npm test`, `npm --ignore-scripts run build` on Node 24.

**Constraints:**
- **No new runtime dependencies.** Inline the four mark paths.
- **No workflow, permission or credential changes.**
- **Data:**
  - Never type stats by hand.
  - Every number on the board comes from `stats.json`; the "Active days" counts are computed.
  - The label is "PRs merged".
- **Server rendering:** everything renders complete on the server: all seven notes, the settled board, and the rail's absence. No browser globals in render.
- **Animation:** only transform, opacity and clip-path, with no layout reads in the loop. Nothing runs once settled.
- **If something is ambiguous** or clashes with the repo, keep MOTION §0's rules, note it under **Deviations** in the PR, and keep going. Ask only about what the README lists as open.

When CI passes, tell Ishan the PR is ready for Codex's code review.
