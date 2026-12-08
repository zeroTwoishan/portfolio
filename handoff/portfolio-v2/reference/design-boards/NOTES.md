# About these boards

- They are design-canvas files (`.dc.html`). They run only inside the canvas, so read them as source.
- Each has a `<script type="text/x-dc">` with a `Component` class. Its `renderVals()`, `step()` and helpers are plain JS: port the logic, not the template syntax.
- `{{name}}` in markup is a value from `renderVals()`. `<sc-for>` is a loop and `<sc-if>` a condition.
- `/_blob/<id>` image URLs are canvas uploads of files that already exist in the repo:

  | Canvas URL | Repo file |
  |---|---|
  | `/_blob/62470888d823321b4008b0a16459b988` | `public/media/portrait/ishan-crop-480.webp` |
  | `/_blob/e044595a08a6e26c3957e0c7a18f3938` | `public/media/darkroom.webp` (animated) |
  | `/_blob/6c3bfb8060bea3da042684ba4f8e70ca` | `public/media/cinescope-800.webp` |
  | `/_blob/7d1bc11c3701ef7004cc973e21ce191a` | `public/media/xceed-learning-800.webp` |
  | `/_blob/b37482a45994747f881a15e95185de36` | the Darkroom poster from the **last** frame (not in the repo yet: `scripts/images.mjs` should make it, SPEC.md §5) |
  | other `/_blob/` URLs (Reference board) | the frames in `../frames/` |

## Board guide

| Board | What it shows |
|---|---|
| `FixesAccess.dc.html` | **Review resolutions:** intro focus window and deadlines, the menu under 1024 (320 × 568, 640 × 360, 820 × 1180, no-JS), contrast and focus rings |
| `FixesHero.dc.html` | **Review resolutions:** hero swap geometry (1440, 390, 320 fallback), the swing control, skills on each size, project decision lines and the LitGit diagram, stats states |
| `Main.dc.html` | Desktop static layout (1440 px), revised after review |
| `Mobile.dc.html` | Mobile static layout (390 px), revised after review (30 px hero at ±7°, 40 px titles, inline previews, wrapped skills) |
| `Spec.dc.html` | First-pass tokens. MOTION.md and SPEC.md are newer. |
| `Motion.dc.html`, `MotionLive.dc.html` | Pendulum wipe keyframes and a kinematic live swing. The approved swing is the physics one in `Effects.dc.html`; the swap geometry is now `FixesHero` and MOTION.md §2. |
| `HeroStates.dc.html` | Reduced-motion hero (also the static fallback) and the touch hero, updated to the new geometry |
| `MotionExtras.dc.html` | Portrait physics, scroll timeline, hover preview, tag on send |
| `TextMotion.dc.html` | Whole-page text reveals |
| `Effects.dc.html` | Intro A/B/C (**C approved**), loader drop, skills pile, rope edges, footer reveal, page-drop menu (Menu button now fixed outside the page), small touches. Its hero swap at φ > 20° and its 3-substep pile predate the review: follow MOTION.md. |
| `Reference.dc.html` | Notes on what was observed and inferred from the recording |
