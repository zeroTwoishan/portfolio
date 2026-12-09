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
| `R5Phone390.dc.html` | **Mobile pass:** the whole page at 390 in two halves, settled, with a note beside each section |
| `R5Phone320.dc.html` | **Mobile pass:** the tightest layouts at 320 (hero fallback without “Swing it”, the 390 reduced-motion hero with it, menu, About, Experience, a project, Field notes, Activity, Contact, footer) |
| `R5Walkthrough.dc.html` | **Mobile pass:** a thumb's walk in 19 frames, ASK ISHAN → footer, with the hand-off as a slow scroll (03–06) and a fast swipe (07–09) |
| `R5FieldNotesPhone.dc.html` | **Mobile pass:** the compact calendar, live (scroll inside the phone; the Reduced motion toggle cancels a turn in flight), the NOTE hand-off frames, still states |
| `R5Activity.dc.html` | **Review resolution:** Activity sizing at 1440, 1024, 820, 390, 320, and with LeetCode missing |
| `R5Fixes.dc.html` | **Review resolution:** rail focus as the footer appears and its page-level Tab order, calendar navigation (Credentials ↓ focus), paint rules (desktop) |
| `R6FooterFit.dc.html` | **Mobile correction:** the chime wordmark fitted from the measured Archivo letters at 320 / 360 / 390, with a live rendered-fit check. It embeds the repo's `archivo-latin-wdth-normal.woff2` as base64 so the measurement uses the shipped font (the phone boards do too). |
| `R3Ideas.dc.html` | **Revision 3:** A, the Field notes wall calendar (scroll inside the 1280 × 720 frame: drop, page flips, the one-note-one-page queue, paper sound; now with the Next note button and an “Open at note 5” deep link); B, the skills pile with collision sound; C, depth (the hanging portrait with an ink edge, the tilting project card). |
| `R4More.dc.html` | **Revision 3:** 3, the corner peek (hover, then click); 4, the tear-off send (toggle success / failure; the sheet simulation and strip homography are in `tear()`, `sheetStep()` and `sheetPaint()`); 5, the chime footer (scroll inside the frame to reach the footer for the gust); 6, the Experience tags (scroll inside the frame). Sound switch at the top. |
| `R2Rail.dc.html` | **Revision 2:** the profile rail over each background and across boundaries, hover and focus (with a live CSS pair), giving way to the footer, narrow screens |
| `R2FieldNotes.dc.html` | **Revision 2:** Field notes. A live desktop prototype (scroll inside the 1280 × 720 frame; reduced-motion toggle), the storyboard, card anatomy, the phone layout |
| `R2Activity.dc.html` | **Revision 2:** Credentials with the Activity board, settled at 1 : 1 with a “Play the entrance” button, the entrance storyboard, phone, missing and zero states |
| `R2PortraitHero.dc.html` | **Revision 2:** the portrait silhouette before / after through the swing, and ASK ISHAN in the hero (swing, paused, static, reduced motion) |
| `FixesAccess.dc.html` | **Review resolutions:** intro focus window and deadlines, the menu under 1024 (320 × 568, 640 × 360, 820 × 1180, no-JS), contrast and focus rings |
| `FixesHero.dc.html` | **Review resolutions:** hero swap geometry (1440, 390, 320 fallback), the swing control, skills on each size, project decision lines and the LitGit diagram, stats states |
| `Main.dc.html` | Desktop static layout (1440 px), revised after review and for Revision 2 (ASK ISHAN, rail, Field notes, Activity board) |
| `Mobile.dc.html` | Mobile static layout (390 px), revised after review (30 px hero at ±7°, 40 px titles, inline previews, wrapped skills) and for Revision 2 |
| `Spec.dc.html` | First-pass tokens. MOTION.md and SPEC.md are newer. |
| `Motion.dc.html`, `MotionLive.dc.html` | Pendulum wipe keyframes and a kinematic live swing. The approved swing is the physics one in `Effects.dc.html`; the swap geometry is now `FixesHero` and MOTION.md §2. |
| `HeroStates.dc.html` | Reduced-motion hero (also the static fallback) and the touch hero, updated to the new geometry |
| `MotionExtras.dc.html` | Portrait physics, scroll timeline, hover preview, tag on send |
| `TextMotion.dc.html` | Whole-page text reveals |
| `Effects.dc.html` | Intro A/B/C (**C approved**), loader drop, skills pile, rope edges, footer reveal, page-drop menu (Menu button now fixed outside the page), small touches. Its hero swap at φ > 20° and its 3-substep pile predate the review: follow MOTION.md. |
| `Reference.dc.html` | Notes on what was observed and inferred from the recording |
