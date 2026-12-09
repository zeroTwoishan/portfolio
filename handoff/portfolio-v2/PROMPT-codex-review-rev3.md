# Prompt for Codex: review Revisions 2 and 3 of the design

Paste everything below the line into Codex with the `portfolio-kit` repo open, in the `feat/portfolio-v2` worktree. Ishan will go through the review with you. This replaces `PROMPT-codex-review-rev2.md`: Revision 2 hasn't been reviewed yet, so both revisions are reviewed together.

---

You're reviewing **Revisions 2 and 3** of the Portfolio V2 design handoff before Claude Code implements them. This is a design and handoff review:
- Don't change code.
- Don't edit files in `handoff/portfolio-v2/` other than the one you write.
- Follow `CLAUDE.md` and `AGENTS.md`.

**Context.** V2 is built on `feat/portfolio-v2`.
- **Revision 2** (five changes): a profile rail, Field notes replacing Education, an Activity board in Credentials, a portrait silhouette fix, and "Ask Ishan" as the hero answer.
- **Revision 3** (on top of it):
  - Field notes becomes a wall calendar that drops in and turns one page per note, with a corner peek;
  - sound, off by default, behind one switch (paper flips, skills clacks, a paper rip, chimes);
  - depth on hanging objects and project cards;
  - a Message sheet that tears off and falls as simulated paper;
  - a wind-chime footer wordmark with a gust on arrival;
  - swinging tags on the Experience timeline.

The README's **Revision 2** and **Revision 3** sections summarise them. SPEC.md (§5 and §5b), MOTION.md (§3, §13–16) and ACCEPTANCE.md ("Revision 2", "Revision 3") hold the detail.

**Read:**
1. `handoff/portfolio-v2/README.md`, then:
   - SPEC.md §1, §5 (Hero, About, Experience, Projects, Field notes, Credentials, Contact, Footer, Profile rail) and §5b;
   - MOTION.md §0, §3, §4, §6, §7, §9 and §12–16;
   - ACCEPTANCE.md "Revision 2" and "Revision 3".
2. The boards in `reference/design-boards/`. Read their `<script type="text/x-dc">` blocks as plain JS; `NOTES.md` explains the format.
   - `R2Rail`, `R2FieldNotes`, `R2Activity`, `R2PortraitHero`;
   - `R3Ideas`: the calendar prototype with the flip queue, the skills pile with sound, and depth;
   - `R4More`: the corner peek, the tear-off sheet simulation, the chimes with the gust, and the Experience tags;
   - `Main` and `Mobile`.
3. The code these changes touch:
   - `src/sections/` (About, Experience, Projects, Skills, Education, Credentials, Contact);
   - `src/components/` (Header, Menu, Footer, ContactForm);
   - `src/motion/`;
   - `src/data/projects.js`, `stats.js` and `stats.json`;
   - `scripts/stats-guard.mjs`;
   - `src/styles/index.css`.
4. On `main`: V1's `SocialRail` in `src/components/Footer.jsx`, `src/sections/Journal.jsx` and the "Exposure data" panel in `src/sections/About.jsx`.
5. Your build review, `REVIEW-codex-build.md`. It is in Ishan's main checkout, not on the branch.

**Check:**
1. **Can Claude Code reproduce each interaction from the written spec alone?**
   - Revision 2: the rail split and give-way, the active-note rule, the Activity entrance.
   - Revision 3:
     - the bungee drop and its trigger;
     - the flip queue (one page per note, fast flips, never interrupted) and the proximity snapping;
     - the two-half flip;
     - the corner fold geometry and the click hand-off from the 2D fold to the 3D leaf;
     - the sheet simulation (constraints, drag, the turning moment, release, the strip homography);
     - the chime knocks and the gust hysteresis;
     - the tag swing;
     - each sound recipe and its throttle.
   - Name any number, trigger or state that is missing or contradictory, and any place where a board and the text disagree in a way that matters.
2. **Data truth.**
   - Every label and figure must come from `projects.js` or `stats.json`, including the tag labels (NOW / NEXT from `status` and dates), the calendar pages, and everything on the Activity board.
   - Check what happens before the `stats-guard` fixes land.
3. **Accessibility.**
   - The sound switch: off by default, `aria-pressed`, hidden without JS and under reduced motion.
   - Nothing decorative is focusable or announced: the calendar, the falling sheet, the chime letters, the tags.
   - Scrolling is never locked: snap is proximity only, and only in Field notes.
   - The notepad's focus ring and placeholder contrast.
   - The footer links stay reachable while the letters swing.
   - Reduced-motion and no-JS states for every effect.
4. **Performance against MOTION.md §0.**
   - Everything runs on the shared scheduler with no layout reads in the loop.
   - The 14-strip `matrix3d` sheet and its `drop-shadow` overlay.
   - Twelve chime pendulums with neighbour knocks.
   - The flip's shaded faces.
   - Audio nodes created per sound and released.
   - Nothing runs once settled.
5. **Conflicts.**
   - With the open findings in `REVIEW-codex-build.md`: the intro focus window, the menu, the stats guard.
   - With the sticky footer (§9): the gust uses the reveal progress, the rail gives way to the footer links, and the sheet falls over the footer.
   - With the Contact tag-on-send swing (§6).
   - With the Projects cursor preview (§5) and the card tilt.
   - With §4's reading line and the tags.
   - Is the recommended order right: build-review fixes, then Revision 2, then Revision 3?
6. **The open items** in the README (Revision 2 and Revision 3): say whether any should block implementation.

**Write `handoff/portfolio-v2/REVIEW-codex-rev3.md`:**
- The first line is the verdict: **ready for Claude Code** or **not ready**, with the blockers named.
- Then findings in a table with these columns:
  - severity (blocker / should fix / nit);
  - revision and item (for example R2-3 or R3-A);
  - file and section;
  - what goes wrong;
  - evidence;
  - smallest fix.
- Then a short list of anything Ishan needs to decide.
