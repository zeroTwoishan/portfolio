# Prompt for Codex: review the mobile pass and the Revision 3 resolutions

Paste everything below the line into Codex with the `portfolio-kit` repo open, in the `feat/portfolio-v2` worktree. Ishan will go through the review with you. Claude Code builds only after this review is settled.

---

You're reviewing the **mobile pass** of the Portfolio V2 design handoff. It also covers the designer's resolutions to your Revision 2 + 3 review (`REVIEW-codex-rev3.md`). This is a design and handoff review:
- Don't change code.
- Don't edit files in `handoff/portfolio-v2/` other than the one you write.
- Follow `CLAUDE.md` and `AGENTS.md`.

**Read:**
1. `handoff/portfolio-v2/README.md`, the last section, **“Mobile pass and the Revision 3 review”**. Its table maps each of your findings to a resolution, and it separates what Ishan confirmed from what is only recommended.
2. Then:
   - SPEC.md §5b (Next note, Activity sizing) and **§5c**;
   - MOTION.md: the amendments in §13, §15 and §16, and **§17**;
   - ACCEPTANCE.md: the superseded lines (struck through) and **“Mobile pass”**.
3. The boards in `reference/design-boards/` (read the scripts as plain JS; `NOTES.md` explains the format):
   - `R5Phone390`, `R5Phone320`, `R5Walkthrough`;
   - `R5FieldNotesPhone` (a live compact calendar);
   - `R5Activity`, `R5Fixes`;
   - the updated `R3Ideas` A (Next note, Open at note 5) and `R4More`.
4. The code that the phone layouts touch: `src/sections/*`, `src/components/Header.jsx`, `Menu.jsx`, `Footer.jsx`, `ContactForm.jsx`, `src/motion/` and `src/styles/index.css`.

**Check:**
1. **Your findings.** For each row of `REVIEW-codex-rev3.md`, is the resolution complete and testable from the text alone? In particular:
   - the Next note contract (the reserved destination, the 150 ms settle, focus, the live region, the final page);
   - the Activity sizing rule at 1024, 1280, 820, 390 and 320;
   - the rail's focus-wins rule and its DOM position;
   - the single send-success event and the sheet test's clock and definitions;
   - the chimes fixture.
2. **Phone layouts against the content.**
   - Use real widths at 390, 360 and 320: the About title and portrait under 360, the Experience bar, the compact calendar with JUN–JUL, the lesson text column, Contact's pills and the footer fit (937 px at the reference).
   - Everything must come from `projects.js` and `stats.json`.
3. **Touch and native scrolling.**
   - Nothing pins content or captures touch: the compact calendar is sticky, the Activity scroller scrolls only sideways, and the preview press uses no `touch-action`.
   - Previews never autoplay, and they pause off-screen.
   - The hero → About hand-off (one swing at a time) can't stall either effect.
4. **Accessibility on phones.**
   - The menu focus order with Sound before CV.
   - The decorative layers (strip, tags, chime letters, the falling sheet) are hidden, and their text is real elsewhere.
   - The scroller's keyboard access.
   - Reduced-motion and no-JS states for the compact calendar, the dock and the tear.
5. **Performance.**
   - The compact calendar's turn and tug.
   - The phone tear at s = 0.57.
   - The chimes at 51–58 px.
   - The Activity sweep limited to the visible weeks.
   - All on the shared scheduler, and asleep when settled.
6. **The open choices** in the README (the dock, tap-to-play): say whether either should block the build.

**Write `handoff/portfolio-v2/REVIEW-codex-mobile.md`:**
- The first line is the verdict: **ready for Claude Code** or **not ready**, with the blockers named.
- Then findings in a table with these columns:
  - severity (blocker / should fix / nit);
  - area (for example M-Field notes, M-Activity, R3-Next note);
  - file and section;
  - what goes wrong;
  - evidence;
  - smallest fix.
- Then a short list of anything Ishan needs to decide.
