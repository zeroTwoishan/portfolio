# Prompt for Codex: review Revision 2 of the design

Paste everything below the line into Codex with the `portfolio-kit` repo open (the `feat/portfolio-v2` worktree). Ishan will go through the review with you.

---

You're reviewing **Revision 2** of the Portfolio V2 design handoff before Claude Code implements it. This is a design and handoff review. Don't change code and don't edit files in `handoff/portfolio-v2/` other than the one you write. Follow `CLAUDE.md` and `AGENTS.md`.

**Context.** V2 is built on `feat/portfolio-v2`. Ishan asked the designer for five changes:
1. a profile rail;
2. Field notes, replacing Education;
3. an Activity board in Credentials;
4. a portrait silhouette fix;
5. "Ask Ishan" as the hero answer.

The README's **Revision 2** section summarises them, and SPEC.md, MOTION.md (§3, §13–15) and ACCEPTANCE.md ("Revision 2") hold the detail.

**Read:**
1. `handoff/portfolio-v2/README.md`, then SPEC.md §1 and §5 (Hero, About, Field notes, Credentials, Contact, Footer, Profile rail), MOTION.md §3 and §12–15, and ACCEPTANCE.md "Revision 2".
2. The boards `reference/design-boards/R2Rail.dc.html`, `R2FieldNotes.dc.html`, `R2Activity.dc.html` and `R2PortraitHero.dc.html`, plus the updated `Main` and `Mobile`.
   - Read their `<script type="text/x-dc">` blocks as plain JS.
   - `R2FieldNotes` has a live prototype of the date card.
   - `R2Activity` has a playable entrance.
3. The current code these changes touch:
   - `src/sections/About.jsx`, `Education.jsx` and `Credentials.jsx`;
   - `src/components/Footer.jsx`, `Header.jsx` and `Menu.jsx`;
   - `src/data/projects.js`, `stats.js` and `stats.json`;
   - `scripts/stats-guard.mjs`;
   - `src/styles/index.css`.
4. On `main`: V1's `SocialRail` in `src/components/Footer.jsx`, `src/sections/Journal.jsx` and the "Exposure data" panel in `src/sections/About.jsx`.
5. Your build review, `REVIEW-codex-build.md`. It is in Ishan's main checkout, not on the branch.

**Check:**
1. **Can Claude Code reproduce each interaction from the written spec alone?** Cover the rail's boundary split and its give-way condition, the active-note rule, the month and year rolls, the NOTE transition, the bifilar swing, and the three-step entrance. Name any number, trigger or state that is missing or contradictory.
2. **Data truth.**
   - Every label and figure on the boards must come from `projects.js` or `stats.json`, including "PRs merged", the active-day counts and the date range.
   - The calendar rules must handle the snapshot's 367 days, a mismatch between the two providers' ranges, and a missing `heat`.
   - Check what happens when the Activity board shows impossible stats before the `stats-guard` fixes land.
3. **Accessibility.**
   - The rail: a stationary target, focus visibility over every background and at a split, `inert` while away, and its place in the tab order.
   - Field notes: the decorative card, notes that are always legible, reduced motion and no-JS fallbacks, and the `#education` alias.
   - The Activity board: the sentence, the legend as text, and the hidden calendars.
4. **Performance against MOTION.md §0.**
   - The rail's clip updates on scroll without layout reads.
   - The card swing and rolls run on the shared scheduler.
   - The sweep animates per column, not per cell.
   - Nothing runs once settled.
5. **Conflicts.**
   - Does anything in Revision 2 collide with the open findings in `REVIEW-codex-build.md`, the intro focus window (a rail link focused during the intro), the menu, or the sticky footer?
   - Is the recommended order (build-review fixes first) right?
6. **The open items** in the README (Field notes on ink, the 2025 month): say whether either should block implementation.

**Write `handoff/portfolio-v2/REVIEW-codex-rev2.md`:**
- The first line is the verdict: **ready for Claude Code** or **not ready**, with the blockers named.
- Then findings in a table with these columns:
  - severity (blocker / should fix / nit);
  - change number (1–5);
  - file and section;
  - what goes wrong;
  - evidence;
  - smallest fix.
- Then a short list of anything Ishan needs to decide.
