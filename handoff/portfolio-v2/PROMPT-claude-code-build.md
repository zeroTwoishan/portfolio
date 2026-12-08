# Prompt for Claude Code: build Portfolio V2

Copy everything below the line into Claude Code, with the `portfolio-kit` repo open. The handoff has been revised after Codex's design review (README, "Decisions after review"), so it is ready to use.

---

Build Portfolio V2, the approved redesign of my portfolio, from the handoff in `handoff/portfolio-v2/`. Follow `CLAUDE.md` and `AGENTS.md`.

**Get the handoff into your branch first (it is not in git yet):**
- `handoff/portfolio-v2/` and my updated `public/resume.pdf` exist only as uncommitted files in my main checkout: `C:\Users\ivank\OneDrive\Desktop\Programming\portfolio-kit`. A fresh worktree or clone from `main` won't have them.
- If your working copy lacks either, copy them from that checkout. Treat it as read-only: don't change anything there.
- Make the **first commit on your branch** add `handoff/portfolio-v2/` exactly as it is, plus `public/resume.pdf` if `git diff main -- public/resume.pdf` shows it differs. Skip either one if I've already committed it to `main`.
- Don't commit `.agent/` or the screen recording. The frames in `reference/frames/` are enough.

**Read first, fully:**
1. `handoff/portfolio-v2/README.md`, especially **Decisions after review**: it overrides everything else, including the older boards.
2. `SPEC.md`: layout, colour, type, content.
3. `MOTION.md`: every effect, with exact numbers. **Its rules in §0 apply to everything.**
4. `ACCEPTANCE.md`: your definition of done.
5. `REVIEW-codex.md`: the design review the revisions answer. Read it for context; the README says how each finding was resolved.
6. `reference/design-boards/`: the working prototypes.
   - Their `<script type="text/x-dc">` blocks are plain JS and are the source of truth for behaviour, except where MOTION.md lists a disagreement. Port the logic; don't copy the template syntax.
   - Start with `FixesAccess.dc.html` and `FixesHero.dc.html` (the review resolutions). Then `Effects.dc.html` (intro C, drop, pile, edges, footer, menu, small touches), `MotionExtras.dc.html` (portrait, timeline, preview, tag) and `TextMotion.dc.html`.
   - `Main.dc.html` and `Mobile.dc.html` are the static layouts at 1440 and 390.
7. `reference/tools/hero-geometry.mjs` and `reference/tools/pile.mjs`: reference implementations to port into tested modules. `reference/data/` holds the fixtures your tests compare against.
8. `reference/frames/`: the visual reference.

**Constraints:**
- **Branch:** work on a feature branch from `main` (`feat/portfolio-v2`). Open a **draft PR** into `main` early and push as you go. Never merge; I approve and merge.
- **Stack:** keep the current one (React 19, Vite, Tailwind 4, GSAP, the SSR prerender in `scripts/prerender.mjs`, the `html.js` safety net in `index.html`, `src/data/*`, the stats scripts, the CI workflow).
  - The only new dependency allowed is `@fontsource-variable/archivo`, imported as `@fontsource-variable/archivo/wdth.css` (the default import has no width axis). Ask in the PR before adding anything else.
- **No workflow, permission or credential changes.**
- **Data:**
  - Content comes from `src/data/projects.js` and `stats.json`. Add the `experience`, `education` and `credentials` data, and a `decision` line per project, as SPEC.md describes.
  - Update the XCEED wording in `projects.js` to the résumé's "260+ GitHub contributions to the team's repositories in 2026" (it still says 170+).
  - "NITJ Data Science Club" and the Languages list stay in the data, flagged, and are **not rendered** unless the README records my confirmation.
  - Never type stats by hand. Each counter reads only its own provider's saved data; zero is a real value; missing means the tile is left out.
  - **Write the final hero headlines yourself** (SPEC.md §5, Hero, and my decision 5).
    - Draw them from my bio, projects and technical work in the repo; you have freedom over the wording.
    - Keep them true, readable mid-swing, with no chatbot hint, within the em limits in SPEC.md. Run them through the geometry module and report the fit at every test size.
    - Put them in one exported array with the line breaks in the data. The reference wording on the boards is demo only; don't ship it.
- **Server rendering:** everything renders complete on the server. No browser globals in render.
- **Physics:** pure modules in `src/motion/physics/` (pendulum, rope, geometry, wipe, spring, pile, flap), with `node --test` tests as listed in ACCEPTANCE.md. One shared rAF scheduler with a fixed 1/240 s step that pauses off-screen and when the tab is hidden. Seeded randomness (mulberry32).
- **Reduced motion and access:** every effect has the still state and the accessibility behaviour MOTION.md lists. Test keyboard-only use, 320 × 568, 390 touch and 820 × 1180.
- **Cleanup:** remove V1 components, styles and fonts that V2 doesn't use (Cursor, Backdrop, the liquid-glass filter, Journal, the exposures Easter egg and so on). Do it in its own commit, and list what you removed in the PR.

**Work in phases, one or more commits each:**
1. **Handoff and baseline:** the first commit above. Then `npm ci`, `npm test`, `npm --ignore-scripts run build` on the branch. Note anything already failing.
2. **Fonts and tokens:** Archivo `wdth.css`; replace the three V1 preload patterns in `scripts/prerender.mjs` with the Archivo Latin width file and keep its missing-file check; show in the PR which file the built HTML preloads and that the headline uses it. Colour tokens (including `--field-ink`) and focus rings.
3. **Static layout** of all nine sections, matching the Main and Mobile boards, server-rendered: the compact header with the fixed Menu button and the no-JS link row, the project decision lines, the inline previews under 1024 (Darkroom's last-frame poster: change `scripts/images.mjs` from the first frame to the last, and say so), the LitGit diagram, the wrapped skills list, the content flags. Screenshots at 1440, 820, 390 and 320.
4. **Motion infrastructure:** the scheduler, the physics and geometry modules, and their tests against the fixtures.
5. **Hero:** the geometry fit and static fallback, the pendulum wipe with the union-box swap, the loader drop tuned to the computed amplitude, the swing control (pause, play, swing again), touch hold and tap, and the reduced-motion pose.
6. **Intro C:** every full load, no skip control or shortcut; `html.intro` and the intro clock at first paint; the 3.2 s hard release in the head script; release on error; no replay after release; `motion-ready` moved after hydration; the focus window and the nav forced visible on focus. Never touch the scroll position. Profile it on the throttled profile and apply MOTION.md §1's fallbacks only if needed.
7. **Sections:** About portrait, Experience timeline (entries always legible), Projects preview (keyboard placement, Escape, poster), Contact tag and magnetic send.
8. **The rest:** skills (pile at ≥ 1024, drop into place below), section edges, footer reveal, the page-drop menu under 1024 (fixed Close, inert page and footer, scrolling panel, heading focus, resize clean-up), text reveals, text roll, arrow shift, split-flap with its accessible sentence.
9. **Stats refresh guard**, its own commit, unless the README says I've declined it: `scripts/fetch-stats.mjs` validates each provider's payload and keeps the last valid saved entry when a field is missing or invalid, with the fixtures in ACCEPTANCE.md.
10. **Finish:** V1 cleanup, an accessibility pass (the focus, menu and contrast checks in ACCEPTANCE.md), Lighthouse, the throttled long-task checks for scroll and the intro, final screenshots (desktop, tablet, mobile, 320, reduced motion), and the ticked ACCEPTANCE.md in the PR description.

If something in the handoff is ambiguous or clashes with the repo, choose the option that keeps the rules in MOTION.md §0. Note it under **Deviations** in the PR, and keep going. My five decisions ("Ishan's decisions, 8 Dec 2026") and the review resolutions ("Decisions after review") are in README.md. Follow them as written.

When CI passes, tell me the PR link so I can send it to Codex for code review.
