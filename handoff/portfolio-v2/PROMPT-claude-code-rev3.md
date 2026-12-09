# Prompt for Claude Code: implement Revisions 2 and 3

Paste everything below the line into Claude Code in the `feat/portfolio-v2` worktree, after Codex's review (`REVIEW-codex-rev3.md`) has been settled with Ishan (README, steps 8–9). This replaces `PROMPT-claude-code-rev2.md`.

---

Implement **Revisions 2 and 3** of Portfolio V2 on the existing branch `feat/portfolio-v2`:
- Add commits to the draft PR if one exists; otherwise open one at the normal handoff.
- Follow `CLAUDE.md` and `AGENTS.md`.
- Never merge; Ishan approves and merges.

**Read first:**
1. `handoff/portfolio-v2/README.md`:
   - the **Revision 2** and **Revision 3** sections, their open items, and any answers Ishan has written under them;
   - `REVIEW-codex-rev3.md`, and how it was resolved.
2. SPEC.md §1, §5, **§5b** and **§5c (mobile)**.
3. MOTION.md:
   - §0, the rules for every effect;
   - §3, §4, §6, §7 and §9;
   - §12–15 (Revision 2);
   - **§16 (Revision 3)**: sound, the calendar, the peek, skills sound, depth, the tear-off, the chimes and the tags, with the amendments after Codex's review;
   - the amendments in §13 and §15;
   - **§17 (the mobile pass)**.
4. ACCEPTANCE.md: the **Revision 2**, **Revision 3** and **Mobile pass** sections. Lines marked superseded are replaced by the ones after them; every other earlier box must stay true.
   - Also read `REVIEW-codex-rev3.md`, `REVIEW-codex-mobile.md` and `REVIEW-codex-mobile-2.md` (if present), and how the README resolved them (its last section, **“Mobile correction pass”**).
5. The boards, read as source (`reference/design-boards/NOTES.md` explains the format). Where a board and the written spec disagree, **the spec wins**.
   - `R2Rail`, `R2FieldNotes`, `R2Activity`, `R2PortraitHero`;
   - `R3Ideas`, whose script is a working prototype of:
     - the calendar: drop, flip, queue and paper sound;
     - the skills clack;
     - the card tilt.
   - `R4More`, whose script is a working prototype of:
     - the peek and its click hand-off;
     - the sheet simulation and strip homography;
     - the chimes and gust;
     - the tags.
   - `R5Fixes`, `R5Phone390`, `R5Phone320`, `R5Walkthrough`, `R5FieldNotesPhone` (live compact calendar, including the live reduced-motion cancel) and `R5Activity`;
   - `R6FooterFit`: the footer wordmark fitted from the measured Archivo letters, with a rendered-fit check to reproduce in the build;
   - `Main` and `Mobile` (older; the R5 boards win on phones).
6. On `main`, for reference only:
   - `src/components/Footer.jsx` (`SocialRail`);
   - `src/components/TechIcon.jsx`, for the four marks: take the path data, not the dependency;
   - `src/sections/Journal.jsx`;
   - the "Exposure data" panel in `src/sections/About.jsx`.

**Order of work:**
1. **The build-review fixes first**, in their own commits, unless the README says Ishan chose another order. These are the intro focus window, the menu and `scripts/stats-guard.mjs`, from `REVIEW-codex-build.md` in Ishan's main checkout (`C:\Users\ivank\OneDrive\Desktop\Programming\portfolio-kit\handoff\portfolio-v2\`). The Activity board must not ship before the stats-guard fixes do.
2. **Revision 2**, as in `PROMPT-claude-code-rev2.md`'s order:
   - the small changes;
   - Field notes (data, section, phone layout);
   - the Activity board;
   - the profile rail.
   - On desktop, build Field notes' sticky column and the active-note rule, but **build the card as the Revision 3 calendar** (step 3c), not the Revision 2 date card.
3. **Revision 3:**
   a. **Sound:** `src/motion/sound.js` (one lazy `AudioContext`, one function per recipe, per-sound throttles) and the switch (header, menu, Skills header; `sessionStorage`; hidden without JS and under reduced motion).
   b. **Pure modules with tests** in `src/motion/physics/`:
      - the bungee drop;
      - the bifilar swing (reuse it for the calendar, L 210);
      - the flip queue;
      - the page fold (clip and flap polygons for a fold line);
      - the square-to-quad homography;
      - the paper sheet (Verlet, constraints, drag, the turning moment, release);
      - the chimes (pendulums, knocks, gust hysteresis);
      - the tag swing.
   c. **The calendar** (desktop Field notes): anatomy, drop, page flip with shading and cast shadow, queue, proximity snapping scoped to the section, year roll, paper sound.
   d. **The corner peek** and its click hand-off.
   e. **Skills sound** on the pile and the drop-into-place.
   f. **Depth:** the ink edge and twist on the portrait and Contact's IK tag; the project card tilt.
   g. **Experience tags**, tied to §4's marker fill.
   h. **The notepad sheet** and the tear-off (confirmed sends only), in a fixed `aria-hidden` overlay.
   i. **The chime footer** with the gust on the §9 reveal progress.
   j. **The mobile pass** (SPEC §5c, MOTION §17): the hero → About hand-off (either trigger requests it; immediate release for off-screen, static, paused or reduced heroes; a 0.6 s deadline otherwise), the Experience sticky bar, preview press and tap-to-play, the compact calendar sharing the desktop queue module, the Activity scroller, the phone footer fit from measured glyph advances (45 / 52 / 57 px), and the menu order.
4. **Finish:**
   - ACCEPTANCE "Revision 2" and "Revision 3", ticked in the PR description.
   - Recordings or frame strips for:
     - the calendar drop;
     - a fast scroll across four notes (one flip each);
     - the peek-to-flip click;
     - the tear-off (success and error);
     - the footer gust (arrive, leave, arrive);
     - the tags;
     - the mobile moments in ACCEPTANCE “Mobile pass”.
   - Screenshots at 1440, 1280, 1024, 820, 390 and 320, and in reduced motion.
   - `npm ci`, `npm test`, `npm --ignore-scripts run build` on Node 24.

**Constraints:**
- **No new runtime dependencies.** Sounds are Web Audio synthesis, marks are inlined, physics is hand-written.
- **No workflow, permission or credential changes.**
- **Data:**
  - Never type stats by hand.
  - Tag labels and calendar pages come from `projects.js` (NOW / NEXT from `status` and dates).
- **Server rendering:**
  - Everything renders complete on the server: all seven notes, the settled board, the static wordmark, the plain notepad and the still tags.
  - No browser globals in render, and no sound switch in the server HTML.
- **Animation:**
  - Only transform, opacity and clip-path, on the shared scheduler, with no layout reads in the loop. Nothing runs once settled.
  - Scrolling is never locked.
  - Nothing plays a sound unless the visitor turned sound on.
- **If something is ambiguous** or clashes with the repo:
  - keep MOTION §0's rules;
  - note it under **Deviations** in the PR, and keep going.
  - Ask only about what the README lists as open.

When CI passes, tell Ishan the PR is ready for Codex's code review.
