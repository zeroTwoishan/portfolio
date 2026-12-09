# Prompt for Codex: re-check the mobile correction pass

Paste everything below the line into Codex with the `portfolio-kit` repo open, in the `feat/portfolio-v2` worktree. Ishan will go through the review with you. Claude Code builds only after this re-check is settled.

---

You're re-checking the **mobile correction pass** of the Portfolio V2 design handoff. It answers your review `REVIEW-codex-mobile.md` (verdict: not ready, with blockers on the hero → About hand-off and the phone footer fit). This is a design and handoff review:
- Don't change code.
- Don't edit files in `handoff/portfolio-v2/` other than the one you write.
- Follow `CLAUDE.md` and `AGENTS.md`.

The desktop wall calendar, the ASK ISHAN hero and the responsive Activity layout were approved earlier. Re-open them only where this pass changed them or where they still conflict with a finding.

**Read:**
1. `handoff/portfolio-v2/README.md`, the last section, **“Mobile correction pass”**. Its table maps each row of `REVIEW-codex-mobile.md` to a resolution.
2. The changed text:
   - MOTION.md: §2 (Reduced motion), the §13 amendments (DOM and tab order, focus wins), §16.1 (Next note, Credentials ↓, the live reduced-motion change), §16.5 (Scaling), §16.6 (Size from the rendered letters), and §17.1, §17.4, §17.5, §17.6;
   - SPEC.md §5b (Field notes: Next note and Credentials ↓; Footer) and §5c (Hero, Field notes, Credentials, Footer);
   - ACCEPTANCE.md: Revision 2 (Profile rail tab order, the calendar layout test), Revision 3 (Next note, mid-flip reduced motion, the scaled sheet fixture) and **“Mobile pass”** (Pages, Moments, Tests).
3. The boards in `reference/design-boards/` (read the scripts as plain JS; `NOTES.md` explains the format):
   - `R6FooterFit` (new): the measured footer fit, with a script that checks the rendered rods and letters against the content box;
   - `R5Walkthrough` frames 03–09 (slow scroll and fast swipe);
   - `R5Phone320` (the hero without “Swing it”, the 390 reduced-motion frame, lesson 232 px, footer 45 px);
   - `R5FieldNotesPhone` (`settleNow()` on the reduced-motion toggle);
   - `R3Ideas` A (`nextNote`, `announce()` and the Credentials section);
   - `R5Fixes` (rail mount and Tab order; the NOTE row).
4. The code the corrections touch: `src/sections/Hero.jsx`, `About.jsx`, `src/App.jsx`, `src/components/Header.jsx`, `Footer.jsx`, `src/motion/` (the scheduler) and `public/fonts/` (or wherever `archivo-latin-wdth-normal.woff2` lives).

**Check:**
1. **The hand-off (your blocker).** Can the portrait still wait on a hero that has stopped receiving frames? Walk each case against MOTION §17.1: a slow stop between the 30% and 40% thresholds, a one-frame fling, a hash jump or restored scroll to `#about`, the 320 static hero, a paused hero, reduced motion, and the tab hidden mid-glide. Is the 0.6 s deadline owned by something that keeps running? Does the visitor's Pause survive? Are the ACCEPTANCE tests enough to catch a regression?
2. **The footer fit (your blocker).** Re-measure in Chromium with the repo's Archivo Latin width font at 900 / 112%, zero tracking: the seven KESHARI advances at 178 px, the 1057 px row, and the sizes 45 / 52 / 57 px at 320 / 360 / 390 and 144 / 181 / 200 px at 1024 / 1280 / 1440. Do the rods and glyph boxes stay inside the live content box? Is the new rendered-fit acceptance check specific enough to run in the build? Is the 937 px fixture now clearly limited to the collision test?
3. **The other rows.**
   - “Swing it” appears only under reduced motion when the geometry passes, and nowhere on a failed-geometry hero (board, SPEC, MOTION §2, ACCEPTANCE Access and safety).
   - The rail's page-level mount after `</main>` gives ordinary Tab / Shift+Tab order with the current DOM, and nothing promises a jump.
   - After “Credentials ↓”, focus lands on the Credentials heading once scrolling settles; notes 1–6 keep focus on the button; the live region speaks once per settled note; NOTE is a no-op.
   - A live reduced-motion change cancels the leaf, year roll, tug and pending sound on both desktop and phone, and sets the page to the reading-line note.
   - The narrow-width calendar test retains every intersecting week; keyboard and touch reach history; vertical drags scroll the page; panning during the entrance reveals weeks at once.
   - The sheet scaling: replay your fixture at s = 0.57 with all the listed conversions and compare normalised sag and the first level crossing.
   - The lesson text width: 232 px at 320.
4. **Anything this pass broke.** Contradictions between the corrected sections and older text (for example §0, §2, §9, §14, §15, SPEC §5 Footer, or older ACCEPTANCE boxes), and any board that still shows an old figure (51 / 58 px, 216 px, 937 px as a fit).
5. **The recommended treatments** (the compact lesson dock, Darkroom tap-to-play): confirm they still don't block the build.

**Write `handoff/portfolio-v2/REVIEW-codex-mobile-2.md`:**
- The first line is the verdict: **ready for Claude Code** or **not ready**, with the blockers named.
- Then a table rechecking each row of `REVIEW-codex-mobile.md`: resolved / partly / not resolved, with evidence.
- Then any new findings in a table with these columns: severity (blocker / should fix / nit); area; file and section; what goes wrong; evidence; smallest fix.
- Then a short list of anything Ishan needs to decide.
