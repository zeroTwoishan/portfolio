# Prompt for Codex: review the Portfolio V2 design handoff

Copy everything below the line into Codex, with the `portfolio-kit` repo open.

---

You are reviewing a **design handoff** for Portfolio V2, a redesign of Ishan's portfolio, **before any code is written**. Claude (the designer) wrote it. Claude Code will build from it after your review. Do not write or change code, and do not edit any file except the review file named at the end.

**Read, in this order:**
1. `AGENTS.md` and `CLAUDE.md` (the repo's rules for agents).
2. `handoff/portfolio-v2/README.md`
3. `handoff/portfolio-v2/SPEC.md`: layout, colour, type, content.
4. `handoff/portfolio-v2/MOTION.md`: every effect, with numbers.
5. `handoff/portfolio-v2/ACCEPTANCE.md`
6. The prototypes in `handoff/portfolio-v2/reference/design-boards/`.
   - Each `.dc.html` file is a design-canvas board. Its `<script type="text/x-dc">` block is plain JS with the working motion.
   - Templates use `{{holes}}`, `<sc-for>` and `<sc-if>`. The files won't run outside the canvas, so read them as source.
7. The visual reference: `.agent/Screen Recording 2026-12-06 004623.mp4`, and the frames in `handoff/portfolio-v2/reference/frames/`. Notes on what was observed and what was inferred are in `reference/design-boards/Reference.dc.html`.
8. The current code, to judge feasibility: `src/` (React 19, Vite, Tailwind 4, GSAP), `src/entry-server.jsx` and `scripts/prerender.mjs` (SSR prerender), `index.html` (the `html.js` safety net), `src/data/projects.js`, `src/data/stats.json`.

**Review for:**
1. **Fidelity to the reference.** Section order, the light / dark / orange rhythm, heavy uppercase type, spacing, the pendulum wipe and the hanging portrait. Flag anything that drifts from "90% the recording, 10% ours".
2. **Internal consistency.**
   - Numbers that disagree between SPEC.md, MOTION.md, ACCEPTANCE.md and the prototype scripts.
   - Undefined states and missing breakpoints.
   - Effects that conflict with each other (for example the page-drop menu against the sticky footer, the intro against the hero settle, the sticky Experience title against the nav).
3. **Feasibility in this repo.**
   - SSR prerender, with no browser globals during render.
   - The `html.js` gating and the 2.5 s safety net.
   - One shared animation loop, and the cost of the physics on mid-range phones.
   - Fonts (Archivo with the `wdth` axis through Fontsource).
   - Anything that would need a dependency beyond a font package.
4. **The AGENTS.md review rules:**
   - builds or prerendering that would break;
   - motion that blocks navigation or content on touch, with a keyboard or under reduced motion;
   - stats changes that could fabricate numbers or overwrite saved stats.
5. **Accessibility:** focus order, `inert` and focus handling in the mobile menu, the intro (it plays on every full load with no skip control or shortcut, by Ishan's decision; check that it never blocks focus, pointer input or scroll position and that reduced motion skips it), contrast, `aria-hidden` on decorative layers, and the reduced-motion states.
6. **Content honesty:** every claim must come from `projects.js`, `stats.json` or Ishan's decisions in README.md. Check that the headline rules in SPEC.md §5 are tight enough for Claude Code to write honest, readable copy.
7. **Testability:** are the acceptance criteria and tests specific enough to pass or fail?

Do not re-argue Ishan's decisions or approved taste: the intro on every load with no skip control or shortcut, the effects list, Archivo only, no glows, the public CGPA, the internship wording, and Claude Code writing the headlines. Do flag them if they break a rule above, and say which rule.

**Write your review to `handoff/portfolio-v2/REVIEW-codex.md`:**
- Summary: 3–5 lines, with your verdict (ready for Claude Code / ready after fixes / needs redesign).
- Findings, highest severity first. Each one has:
  - **Severity:** Blocker (would break the build, a rule, or access), Should fix, or Nit.
  - **Where:** file and section, or prototype file and function.
  - **Problem:** one or two sentences.
  - **Evidence:** a quote, a number, or a line of code.
  - **Suggested fix:** concrete, with numbers where relevant.
- Questions for Ishan: decisions only he can make.

Keep it concise; skip praise. Don't commit or push. Ishan will take your findings back to the designer, and then on to Claude Code.
