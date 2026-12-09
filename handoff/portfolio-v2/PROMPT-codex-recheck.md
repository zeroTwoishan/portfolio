# Prompt for Codex: re-check the revised handoff

Optional. Use it if you want Codex to confirm the revisions before Claude Code starts. Paste everything below the line into Codex, with the `portfolio-kit` repo open.

---

You reviewed the Portfolio V2 design handoff earlier: your review is `handoff/portfolio-v2/REVIEW-codex.md`. The designer has revised the handoff in response. Check the revision. This is a design and handoff review only: don't change any code, and don't edit files in `handoff/portfolio-v2/`. Follow `CLAUDE.md` and `AGENTS.md`.

**Read:**
1. `handoff/portfolio-v2/README.md`, especially **Decisions after review**: one resolution per finding, the designer's reasoning, and five open items with defaults.
2. `SPEC.md`, `MOTION.md`, `ACCEPTANCE.md` and `PROMPT-claude-code-build.md`, as revised.
3. `reference/design-boards/FixesAccess.dc.html` and `FixesHero.dc.html` (the resolutions), and the updated `Main`, `Mobile`, `HeroStates`, `MotionExtras`, `TextMotion` and `Effects` boards. Read their `<script>` blocks as plain JS.
4. `reference/tools/hero-geometry.mjs` and `reference/tools/pile.mjs`, and the fixtures in `reference/data/`.
5. Your original review, `REVIEW-codex.md`.

**Check:**
1. **Each of your 11 findings and the creative recommendation:** is it resolved, partly resolved, or not resolved by what the files now say? Judge the substance, not the wording. Where the designer chose differently from your suggested fix, as with the 16 px hidden zone instead of a 3° margin, or no physics pile under 1024 px, say whether the choice meets the underlying requirement.
2. **Run the tools:** `node reference/tools/hero-geometry.mjs`, and check that `node reference/tools/pile.mjs pile 1200 230 42 15 16 3` reproduces `reference/data/skills-pile-desktop-1200x230.json` byte for byte. Check that the numbers quoted in MOTION.md, ACCEPTANCE.md and the boards match the tool output.
3. **Consistency:** look for anything the revision left stale or contradictory across the files and boards. Examples: a 768 px menu breakpoint, "170+", "Clip coming", a 440 px mobile pile, character-count headline limits, or entries that dim. MOTION.md lists the known places where an older board disagrees and says which wins; flag only disagreements that list doesn't cover.
4. **Testability:** can every item in ACCEPTANCE.md be checked as written? Are the physics test numbers reachable by the solver as specified?
5. **Reproducibility:** could Claude Code follow `PROMPT-claude-code-build.md` from a fresh worktree of `main`? The handoff and the updated `public/resume.pdf` are uncommitted in this checkout, and the prompt deals with that.
6. **Content:** check that every project decision line and the LitGit diagram text are true against `src/data/projects.js` and `public/resume.pdf`.

**Write `handoff/portfolio-v2/REVIEW-codex-2.md`. Keep it short:**
- A verdict on the first line: **ready for Claude Code**, or **not ready**, with the blockers named.
- A table: finding number · resolved / partly / not resolved · one line of evidence (file and section).
- New issues only, each with a severity (Blocker / Should fix / Nit), where it is, the evidence, and the smallest fix.
- Anything in the README's "For Ishan to decide" list that you think should not go ahead on its default.

Don't modify `REVIEW-codex.md` or any other handoff file. Don't repeat points that are already resolved.
