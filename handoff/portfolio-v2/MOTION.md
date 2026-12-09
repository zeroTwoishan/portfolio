# Portfolio V2: motion spec

Every effect below is approved. The working prototypes are in `reference/design-boards/`:
- `Effects.dc.html`: intro, loader drop, skills pile, rope edges, footer reveal, mobile menu, small touches.
- `MotionExtras.dc.html`: portrait, timeline, hover preview, tag on send.
- `TextMotion.dc.html`: text reveals.
- `MotionLive.dc.html`, `Motion.dc.html`, `HeroStates.dc.html`: wipe keyframes and hero states.
- `FixesAccess.dc.html`, `FixesHero.dc.html`: the resolutions to Codex's review (intro focus, menu, contrast, hero geometry, swing control, skills, projects, stats).
- **Revision 2 (9 Dec 2026):** `R2Rail.dc.html` (profile rail, §13), `R2FieldNotes.dc.html` (Field notes, §14, with a live desktop prototype), `R2Activity.dc.html` (Activity board, §15, with a playable entrance), `R2PortraitHero.dc.html` (portrait silhouette, §3; ASK ISHAN, §2).
- **Revision 3 (9 Dec 2026):** `R3Ideas.dc.html` (the wall calendar, skills sound, depth) and `R4More.dc.html` (the corner peek, the tear-off sheet, the chime footer, Experience tags), all in §16.
- **After Codex's Revision 3 review (9 Dec 2026):** `R5Fixes.dc.html` (rail focus, calendar navigation, paint rules) and the mobile pass in §17: `R5Phone390`, `R5Phone320`, `R5Walkthrough`, `R5FieldNotesPhone` and `R5Activity`.

The prototypes' `<script>` blocks are plain JS and are the source of truth for behaviour. **Where this file and a prototype disagree, this file wins.** Known cases: no glow on the timeline tip; the mobile hero geometry (the `Effects` and `Motion` boards predate it; `FixesHero` and §2 below are current); the menu breakpoint (1024, not 768); the skills pile under 1024 (wrapped slots, not a pile); the physics step (the boards use 3 substeps per 60 Hz frame; production uses a fixed 1/240 s).

**The theme:** things that hang, swing and have weight. Motion is physical (gravity, springs, ropes), never floaty. Light and depth come from hard edges, never glows.

## 0. Rules for every effect

1. **SSR first.** Every section renders complete, readable, final-state HTML on the server (`entry-server.jsx` → `scripts/prerender.mjs`).
   - No `window`, `document`, `matchMedia`, `localStorage` or measuring during render. Read them only in effects.
   - Content is hidden for an entrance only under `html.js`, and the existing 2.5 s safety net in `index.html` must keep working.
   - Move the `motion-ready` flag in `src/main.jsx` so it is set **after** hydration succeeds (in the root's first effect), not before `hydrateRoot`. The safety net then also covers a hydration that throws or stalls (review finding 1).
2. **Reduced motion** (`prefers-reduced-motion: reduce`): no intro, no drop, no swing, no physics, no parallax, no sag.
   - Everything shows in its final state.
   - Every effect below lists its still state.
   - Use the existing `MOTION` media query in `src/motion/gsap.js`.
3. **Input.** Nothing may block scrolling, links, keyboard navigation or touch.
   - Decorative layers get `pointer-events: none` and `aria-hidden`.
   - Effects that react to the pointer have a keyboard or tap equivalent, or are purely decorative.
4. **One animation loop.**
   - Physics runs in a single shared `requestAnimationFrame` scheduler with a fixed 1/240 s step, capped at 0.05 s per frame.
   - Each effect registers while its section is in view (IntersectionObserver) and unregisters when not.
   - Pause everything when `document.hidden`.
5. **Cheap frames.**
   - Animate only `transform`, `opacity`, `clip-path` and SVG path `d`.
   - No layout reads inside the loop: measure on resize with ResizeObserver and cache.
   - One known exception is the intro's moving extrusion shadows (§1), which repaint. Profile the intro too, not only scrolling; if it drops frames, use the fallbacks listed in §1.
6. **Pure, tested code.** Keep physics and geometry in pure modules under `src/motion/physics/`, with `node --test` tests (see ACCEPTANCE.md). Components only render state.
7. **GSAP is optional.** You may use it for simple tweens (text reveals, rules), via the existing wrapper. Springs and physics are hand-written as below.
8. **Determinism.** Anything random in a simulation uses a seeded generator (mulberry32), so tests and fixtures are repeatable. Positions in tests compare with a 0.5 px tolerance.
9. **Units.**
   - The prototypes run at reduced scale. Each section below says its reference frame and how to scale it.
   - Rule: scale lengths, and accelerations in px/s², by `s`. Spring stiffness (1/s²), damping (1/s), angles and times stay unchanged.

## 1. Intro: follow-spot, wall name, zoom into the tag ("Intro C")

- **When:** on **every full page load, refreshes included**, whenever motion is allowed (Ishan's decision 4). There is no first-visit rule, and nothing is stored in `localStorage` or `sessionStorage`. Under reduced motion there is never an intro: the page loads straight into the still hero (§2).
- **Not for in-page navigation.** Scrolling, anchor links (`#projects`) and Back/Forward within the page never replay the intro.
- **Scroll position stays where the visitor navigated.** The intro never calls `scrollTo`, never sets `history.scrollRestoration = 'manual'`, never locks scrolling, and never jumps to the top.
  - A load with a hash, or a refresh the browser restores mid-page, plays the intro over that position and dissolves onto it.
  - If the visitor scrolls during the intro, the page underneath moves and stays there.
  - The hero settle and the loader drop (§2) run only if the hero is in view when the intro ends. Otherwise the hero waits at its pre-drop state, and the drop plays the first time the hero comes into view.
- **First paint:** an inline `<head>` script, beside the existing `html.js` one, adds `html.intro` whenever `matchMedia('(prefers-reduced-motion: reduce)')` does not match, and records `performance.now()` as the intro's time zero. Head scripts run in the browser only, so this is SSR-safe. CSS then paints the dark stage on the very first frame, so the content never flashes.
- **Deadlines (review finding 1, `FixesAccess` board):**
  - **The intro clock starts at first paint**, not when React mounts. If JavaScript arrives late, the intro joins at the current time (for example at 1.4 s) and never restarts from 0. If it arrives after the zoom has begun, it skips straight to the hand-off.
  - **Hard release at 3.2 s:** the same head script sets its own `setTimeout(3200)` that removes `html.intro` and the stage no matter what. It does not depend on React or on `motion-ready`.
  - **Once released, never again:** a hydration that finishes after the release never starts the intro (the head script sets a `released` flag the app reads).
  - **On any error:** if the intro's setup throws, or hydration fails, release the stage at once (an error boundary and a `try/catch` around the intro's start).
  - The existing 2.5 s `html.js` net keeps working for content entrances, and now runs after hydration because of §0.1.
- **Focus during the intro: the focus window.** There is still no skip and no shortcut, but keyboard focus is never hidden:
  - While the stage is up, whenever an element has `:focus-visible`, the stage's `clip-path` gets a **hard-edged rectangular hole** 8 px larger than the focused element's box on every side (radius matching the element plus 8), using an `evenodd` path. The real control and its focus ring show through; the intro plays around it.
  - It follows every Tab (`focusin`), and closes when focus leaves or is not visible (mouse focus).
  - **Nav during the intro:** the nav is forced to full opacity while anything in it holds focus, even though it normally fades in at the catch (§2).
  - **Load at a hash:** the browser has already scrolled to the target under the stage. The first Tab starts there and the window shows that control (`FixesAccess` board, second frame).
  - The window is cut from the stage only. It never moves the page, never scrolls, and never takes focus.
  - Under reduced motion there is no stage, so nothing to cut.
- **Stage:** a fixed layer over the page, `aria-hidden`, `pointer-events: none`, background `--ink`. The page underneath is fully rendered and readable by screen readers.
- **Paint cost:** the extruded wall name repaints as the light moves. Profile it on the 4× throttled profile. If it drops frames, in this order: (1) pre-paint the extrusion as a few stacked layers at fixed offsets and move them with `transform` instead of rewriting `text-shadow`; (2) halve the dust (32 specks); (3) drop the per-layer extrusion skew and keep only the moving cast shadow.
- **Reference frame:** 640 × 400. Scale the whole stage uniformly with `s = max(vw/640, vh/400)` and centre it (cover).
- **No skip control of any kind** (Ishan's decision 3): no button, and no key, click or tap shortcut.
  - The stage is `aria-hidden` and `pointer-events: none` and never takes focus.
  - Keyboard and screen-reader users can reach the page content underneath at once.
  - Reduced motion remains the way to avoid the intro.

All times are in ms from the intro start. The variant offset `D = 600` is already added below.

| t (ms) | What happens |
|---|---|
| 150–240 | The follow-spot snaps on (opacity 0 → 1, linear). |
| 250–1500 | **The beam pans** from x = −70 to 320: `x = −70 + 390·(0.5 − 0.5·cos(π·p^0.85))`, `p = (t − 250)/1250`. It is a near-parallel beam with half-width `hw(y) = 0.1·(y + 700)` (≈ 70 at the top, 110 at the bottom), drawn as a `clip-path` polygon with `rgba(243,240,234,.06)` fill and hard edges. |
| 250–750 | 64 dust specks fade in, each after a random 0–500 delay, over 500 ms. |
| 850 → ~1150 | The orange tag (64 × 64, radius 18, "IK" in ink, Archivo 900, 30 px) lowers on a spring from y = −150 to a top of 118 (k = 230, ζ = 0.5). The rope runs from the top edge to the ring. |
| from ~1100 | The tag sways: `5·e^(−τ/0.7)·sin(2πτ/1.3)` degrees, τ in s from 1100, pivoting 40 px above the tag. |
| 950–1370 | The name "**Ishan** Keshari" (Archivo 22 px, 800 + 400, centred at y ≈ 214) rolls up letter by letter: each letter from translateY(110%), ease-out cubic, 420 ms, 35 ms stagger. |
| 1300–1600 / 1680–1800 | The label "FULL-STACK DEVELOPER · LEARNING ML" (Archivo 10 px, 600, +0.14em, `--muted-ink`) fades in, then out. |
| 1520–1720 | **Wind-up:** the tag's spring target lifts to 108, then returns to 118. |
| 1700–2400 | **Zoom:** see the formulas below this table. |
| 1900–2150 | The name fades out. |
| 2380–2480 | The stage fades out. Its orange matches the hero, so the cut is invisible. The stage unmounts at 2500 and removes `html.intro`. |
| 2400–3050 | **Hero settle:** the hero scales from 1.09 to 1, ease-out cubic, origin (50%, 43%). |
| 2450 | The loader drop starts (§2). |

The zoom, from 1700 to 2400:
- `q = (t − 1700)/700`, `zoom = 60^(q^2.2)`, origin (320, 172): the bottom band of the tag, below the letters, so the screen fills with orange.
- Camera roll: `rotate(−3.5·q²)` degrees.
- Layers zoom at different rates for depth: tag group ×`zoom`, name ×`zoom^1.35`, wall ×`zoom^0.45`.
- The beam's opacity × `(1 − 0.6·clamp((q − 0.6)/0.4))`.

**Wall name:**
- "ISHAN / KESHARI", Archivo 900, 112%, 150 px, line-height 0.86, centred, top 50, wider than the stage (cropped).
- Unlit copy: face `#2A201B` with a 14-layer extrusion `text-shadow: (0.45i)px (i)px 0 #130D0A` for i = 1…14.
- Lit copy: clipped to the beam polygon. Face `#5E4E44`, extrusion `#2B211C`.
- **The shadows move with the light:**
  - extrusion x per layer = `(0.45 − (beamX − 320)·0.004)·i`;
  - cast shadow `(6 − (beamX − 320)·0.09)px 34px 0 rgba(0,0,0,.42)`.
- At full scale, use ~1 px steps (about 30 layers) so the extrusion has no banding.

**Tag shadow on the wall:**
- Only inside the beam clip, and drawn above the lit letters.
- A 74 × 74 rounded square (radius 21), `rgba(19,13,10,.78)`, at x = `283 − (beamX − 320)·0.12`, y = tagTop + 34.
- Same sway as the tag, plus a 2 px rope shadow.

**Dust:**
- 64 specks. Each has a random direction and radius `24 + rand^0.8·370` from (320, 172), depth `d ∈ [0.7, 1.6]`, phase and speed.
- Drift: dx = `7·sin(t·sp + ph)`, dy = `6·cos(0.8·t·sp + ph) − 6·d·t`, with t in s.
- Drawn as round-capped SVG lines (a dot when still), width `0.7 + 0.9·d`.
- Opacity: `fade·(0.05 + inBeam·beamOn·(0.4 + 0.3·(d − 0.7)))`.
- **During the zoom each speck becomes a streak** from `p·zoom(t − 45 ms)^(0.6d)` to `p·zoom(t)^(0.6d)`. The streak layer fades over the last 15% of the zoom.

## 2. Hero loader drop and pendulum wipe

**Reference frame:** a 640 × 400 hero.
- Pivot P = (320, −320), i.e. (50%, −0.8·H), off-screen.
- Rope length L = 600 = 1.5·H to the ring.
- Scale with `s = H/400`: lengths ×s, g ×s.

**Drop (physics, not keyframes):**
- The tag starts at `P + L·sin 20°` horizontally (x = 525), y = −90, at rest.
- Gravity g = 2225 px/s².
- Bungee rope: when `|tag − P| > L`, add a radial force `−900·(d − L) − 15·v_radial`. There is no tangential damping, so the swing loops.
- The rope is a 24-segment verlet chain:
  - gravity 2225, damping 0.985, 24 constraint iterations;
  - both ends pinned, constraints only pull, so it hangs slack while the tag falls;
  - pre-warm 90 steps.
- With the reference start (20°) the fall catches at 19.8° and the first right peak is 28.6°, with a period of ~3.26 s, emerging from the physics (stepped at 1/240 s; Codex reproduced both numbers). Expect the same within ±1°. On a real screen the start angle is tuned to the computed amplitude (Geometry, below).
- **The rope stretches at the catch:** the bungee lets the ends reach about 627.6 px apart on the 600 px reference rope for a moment. The verlet chain cannot be that long (at +2% per segment it spans at most 612 px), so during the catch the chain is pulled straight and its last segment may stretch. That is expected; the constraint test uses a reachable distance (ACCEPTANCE.md).
- At the catch:
  - layer A ("Ask…") rises from behind a mask (translateY 110% → 0, ease-out cubic, 500 ms);
  - the nav and foot label fade in from catch + 150 ms over 500 ms;
  - **impact jolt:** the hero translates Y `3.5·e^(−s/0.1)·sin(2πs/0.09)` px for 0.45 s.
- The ink tag (40 × 40 in the reference frame, 88 px on a 900-high hero; radius 12 / 26; "IK" orange) is drawn at the rope's end, rotated to the last rope segment. Hard shadow `0 10px 14px −5px rgba(31,22,18,.45)`.

**Wipe:**
- φ = `atan2(tag.x − P.x, tag.y − P.y)`, k = tan φ.
- The cord line crosses the hero top at `x0 = cx + pivotDepth·k` and the bottom at `x1 = cx + (pivotDepth + H)·k`.
- Layer A clip: `polygon(0 0, x0 0, x1 100%, 0 100%)`. Layer B clip: `polygon(x0 0, 100% 0, 100% 100%, x1 100%)`.

**Geometry (review finding 3; reference implementation `reference/tools/hero-geometry.mjs`, board `FixesHero`):**
- **Measure the union box:** after `document.fonts.ready`, measure Layer A and **every** question at its final layout, and take one box around all of them. The union is what makes the swap safe: the outgoing and the incoming question both fit inside it, so a taller or wider next question can never peek out.
- **Pivot:** y = −0.8·H on desktop; **−1.0·H when "compact"** (under 1024 or `pointer: coarse`). The pivot is horizontally centred.
- **Tag:** centre at `union.bottom + 24 + tag/2`. Rope length L = tag centre − pivot y.
- **Swap point:** the cord angle at which the cord is 8 px right of the union's **top-right** corner. That corner is the last one the cord passes when it leans right, so at that angle the whole union is covered by Layer A.
- **Required amplitude** `Areq`: the angle at which the cord is a further 16 px past that corner (a 16 px hidden zone, not 3°: see README, decision R3). The left extreme mirrors this against the union's bottom-left corner.
- **Largest allowed amplitude** `Amax = asin((vw/2 − max(tag, 76)/2) / L)`, so the whole 76 px tap target stays on screen at the extreme.
- **Amplitude** A = min(28°, Amax). It passes when A ≥ Areq.
- **Fit loop:** try headline sizes from large to small (≥ 1024: 96 → 64 by 4; 768–1023: 64 → 40 by 4; under 768: 36 → 28 by 2) and use the first that passes. If none passes, use the **static composition** (the reduced-motion hero, below) on that screen: no swing, no swaps and no swing button. Recompute on resize (debounced) and when fonts finish loading.
- **Hitting A:** the swing amplitude emerges from the drop (the reference's 20° start gives a 19.8° catch and a 28.6° first peak). Choose the start angle so the first peak equals A: bisect on the start angle with the real simulator (a few hundred ms of simulated steps per try, done once per layout and cached), rather than assuming the 28.6 / 20 ratio. Test that the result stays within [Areq, Amax] at every right extreme of the first 10 swings. With the reference wording: 1440 × 900 swings ±28° at 96 px (needs 21°); 390 × 780 swings ±7° at 30 px (needs 6.9°); 360 and 320 fall back.

**Question swap:**
- Change the question **only inside the hidden zone**: on entering it (cord past the swap point), never on leaving it.
- Questions cycle through the exported headline array that Claude Code writes (SPEC.md §5). The boards' reference wording is demo only.

**Loop:**
- Desktop: runs while the hero is in view.
- When the hero leaves the viewport, the physics freezes; it resumes from the same state.

**Swing control (review finding 4):**
- A stationary pill at the hero's bottom right (SPEC.md §5, Hero), a real `<button>` with `aria-pressed`. It is separate from the intro, which still has no skip and no shortcut.
- **Pause** stops the swing and the swaps together. The tag glides to the right extreme over 0.6 s (critically damped spring on the angle), so Layer A is fully readable, and holds there. The question stops changing immediately.
- **Play** releases the tag from that extreme with zero velocity, so the natural swing resumes.
- Only the button resumes it. Moving focus away, scrolling the hero out and back, resizing or the tab becoming visible never resumes a paused swing. Nothing is stored: a new full load starts unpaused.
- Label and name: "❚❚ Pause swing" / "▶ Play swing" (visible text; the glyphs are `aria-hidden`).

**Touch / compact:**
- Two full swings after the catch, then hold at the next right extreme, where velocity is ~0 and "Ask…" is fully shown.
- During those swings the control reads "❚❚ Pause"; when holding, "↻ Swing again", which releases it for one more swing and hold. Tapping the tag (76 px hit area) does the same.
- The cord ignores touches; use `touch-action: pan-y`.
- The `HeroStates` touch panel shows the hold at 390 × 780: 30 px, ±7°.

**Reduced motion:**
- Static pose: the cord hangs straight down at 86% width, right of the headline.
- The whole headline is white; the first question becomes a small ink kicker above it.
- A "Swing it" button plays exactly one swing on request, **only when the geometry passes** (A ≥ Areq, above). See `HeroStates.dc.html` and `R5Phone320` (the 390 reduced-motion example).
- The same composition is the fallback on screens where the geometry fails (above). There "Swing it" is **omitted**: no swing fits, so there is nothing safe to start. The reduced-motion state and the failed-geometry state are separate; only the first can show the button.

## 3. About: portrait drop, rope, rest tilt, straighten, cursor hits

**Reference frame:**
- `MotionExtras.dc.html` panel 1: card 180 × 218, cord rest length 98.
- Scale `s = cardWidth/180` (desktop 280 → 1.56).

**Trigger:** About is 30% in view, once.

**Physics:**
- Drop: the card starts at y = −330 (above the section top, clipped by the section's `overflow: hidden`). g = 2200.
- Rope catch: spring when y > 0, with `k = 1050` and `c = 15`. The rope goes slack again on each rebound.
- Swing:
  - At the first catch, add an angular kick `0.85·kick·ω·clamp(vy/1200, 0.6, 1.2)`, with kick = 14°, ω = 6.61 rad/s.
  - Then `θ'' = −ω²(θ − target) − 2ζωθ'`, with ζ = 0.22. The restoring force applies only while the rope is taut.
  - **Rest tilt: −5°.** It settles in about 2 s.
- Hinge: the card wobbles on its ring with `φ'' = −16²φ − 2·0.22·16·φ' − 1.0·θ''`, plus an impulse −0.9×kick at the catch.
- Rope: a 14-segment verlet chain (gravity 1500, damping 0.982, 16 iterations) from the ceiling to the ring, rotating with θ. It sags and waves while slack.
- Shadow: `(−(θ+φ)·1.4)px (26 + clamp(y,−40,30)·0.25)px 30px −18px rgba(31,22,18,.55)`, alpha 0.25 while y < −120.
  - **Revision 2:** write it to a CSS variable on the card (`--card-shadow`), not to the card's own `box-shadow`. Only the rounded frame uses it (`box-shadow: var(--card-shadow, 0 34px 44px −22px rgb(31 22 18 / .5))`), so the shadow has the frame's radius at every angle. The `<figure>` (ring + frame) never has a shadow; the frame's background is ink. The shipped build put it on the square figure, whose box showed as pale square corners under the rounded photo (`R2PortraitHero`).

**Straighten:**
- Arm once it has rested: t > 1.3 s and |θ − rest| < 1.2° and |θ'| < 8°/s, or t > 2.8 s.
- After arming, the **next 140 px of scroll in either direction** springs the target to 0° (ζ = 0.45).
- After that it never drops, bounces or tilts again from scrolling, including when scrolling back up. Only cursor hits move it.

**Scroll bob:** before it straightens, scrolling down only adds `vy += min(160, Δscroll·4)`. Never add an upward throw.

**Cursor hits (desktop):**
- When the pointer enters the card's rotated bounds:
  - `θ' += clamp(−vx·0.06, ±90)` °/s;
  - hinge `−0.7×` that;
  - `vy += clamp(vy_cursor·0.12, ±180)` if taut.
- Pointer velocity is smoothed 50/50 between events. Enter only, not continuous.

**Touch:** tapping the card gives a small alternating swing of ±30 °/s.

**Text (synced to the card):**
- Title words rise out of a mask, translateY 112% → 0 with rotate 5° → 0, 550 ms ease-out cubic, starting 80 ms + 120 ms per word after the drop starts.
- Paragraph lines rise 14 px and fade in, 500 ms, starting at the catch + 50 ms + 90 ms per line. Split lines at runtime with GSAP SplitText; it already exists in the repo.
- At catch + 600 / 780 ms, 2 px orange underlines draw under "NIT Jalandhar" and "full-stack web apps" (background-size 0 → 100%, 450 ms ease-in-out).

**Reduced motion:** the card hangs straight, and all text is shown.

## 4. Experience: timeline follows your reading

> **Revision 3:** see §16.7 (tags swing when reached).

- The title sticks below the nav while the section scrolls, with a counter "0n / 0N" at the right.
- **Reading line:** 55% down the viewport. Line length target = `scrollY + 0.55·vh − lineTop`, clamped to the last entry's end.
- The drawn line (`--body-ink`) chases the target with exponential smoothing `1 − 0.86^(dt·60)` over the `--rule-ink` track.
- A 9 px orange diamond leads the tip. **No glow** (this differs from the prototype).
- **Markers:**
  - before the line reaches them: hollow, 10 px, 1.5 px `#6A5E55` border, scale 0.8;
  - when reached: filled orange, pop with back-out over 260 ms, plus a ring pulse (scale 1 → 2.8, opacity 0.7 → 0, 650 ms).
- **Entries are always fully legible** (review finding 6): no opacity change and no slide. The reading animation lives only on the line, the tip and the markers. §4 owns Experience; §11 adds no entrance to its entries.
- Scrolling up rewinds the line and the markers (markers unfill).
- **SSR / no-JS / reduced motion:** the line is fully drawn and every marker filled.

## 5. Projects: preview hangs from the cursor

- **Desktop, fine pointer only.** Hovering a project shows its image in a 320 × 200 card (radius 14, 3 px ink border) hanging 48 px below the cursor on a 1.5 px cord, with a ring on top.
- **Motion:**
  - the card trails the cursor with smoothing 0.16 per frame (dt-corrected);
  - tilt = `clamp((cursorX − cardX)·0.25, ±14°)` around its top;
  - appear and disappear by scale 0.7 ↔ 1 and opacity, smoothing 0.2.
- **Behaviour:** `pointer-events: none`, so links stay clickable.
- **Keyboard (review finding 7):** focusing a project link shows the card still, beside the project card, in the column gap or outside the grid, without following. If it cannot fit there without covering the focused link or the sticky header, don't show it. Escape hides it until focus moves to another project. Tabbing through "Live demo ↗" and "Repository ↗" never puts the preview over either.
- **Images:**
  - from `projects[].img`, using the existing responsive sizes;
  - Darkroom uses its animated `preview` (`/media/darkroom.webp`) only on hover with motion allowed. Keyboard focus and reduced motion use the still poster (the last frame, SPEC.md §5);
  - LitGit: the static "Two ways into one repo" diagram (SPEC.md §5), scaled to fit the 320 × 200 card on paper.
- **Under 1024 or touch:** no floating preview. Every card shows its preview inline instead (SPEC.md §5).

## 6. Contact: tag comes back, magnetic send

> **Revision 3:** see §16.5 (the message tears off the pad).

- The IK tag (orange) hangs from the top edge at the right of Contact on a `--muted-ink` cord.
- **Magnetic button (fine pointer):**
  - within 140 px of the button centre, the button moves `min(16, d·0.35)` px toward the pointer (smoothing 0.18 per frame);
  - the label moves 0.4× further;
  - it returns to 0 on leave.
- **Send states:**
  - "Sending…" with dots stepping every 250 ms;
  - on success, "Sent ✓", and the tag swings `θ = 16·e^(−t/0.9)·sin(2πt/1.1)` for 4 s;
  - errors never swing, and show an inline message.
  - Announce state changes with `role="status"`.
- Reduced motion: no magnet, no swing.

## 7. Skills: chips fall into a pile (≥ 1024) or drop into place (under 1024)

> **Revision 3:** see §16.3 (collision sound).

Review finding 5. Success looks different on each size, and the two are tested differently (ACCEPTANCE.md).

### Desktop ≥ 1024 with a fine pointer: the physics pile
- **Trigger:** Skills is 30% in view, once (Replay is not needed on the site).
- **Chips:** measure the real chip widths from the server-rendered list. Height 42. The container is 230 high.
- **Success:** every chip inside the container, no two physical boxes overlapping by more than 0.5 px, and the pile at most 6 rows high (4 rows at 1200 px, 5 at 860 px with the estimated widths).
- **Stepping:** the shared scheduler's fixed 1/240 s step (§0.4), 4 collision iterations per step. Air drag and floor friction are per-second rates (0.995^180 and 0.86^180 per second), so they don't depend on the step. Random spawn values come from mulberry32 seeded with 3.
- **Physical boxes are never rotated.** Collisions use the axis-aligned box; the tilt is drawn only.
- **Physics:**
  - Gravity 1900. Air drag `vx·0.995`.
  - Walls: bounce −0.3. Floor: bounce −0.22 if vy > 120, else stop, with friction `vx·0.86`.
  - Overlap resolution:
    - vertical when overlapY < overlapX. The upper chip moves up the full overlap if the lower one is on the floor, else half each;
    - on vertical contact, if the upper chip is moving down faster, both take the average vy and the upper one keeps `min(avg, 0)·0.2`;
    - friction transfer: the upper chip's vx moves 0.15 toward the lower chip's vx.
  - **Ledge rule:** if horizontal overlap < 50% of the upper chip's width, push it 40 px/s toward its outer side, so no towers form.
  - Horizontal overlap: separate half each and average vx × 0.5.
- **Spawn:**
  - chip i at x = `slot·(W − w) + rand·40` with `slot = ((i·7) mod 6)/6`;
  - y = −50 − i·34 (reference) → the chips fall in sequence;
  - a small random vx and a tilt of ±3°.
  - Visual rotation = `clamp(vx·0.03 + tilt, ±12°)`.
- **Cursor shove:** when pointer speed > 60 px/s, chips under the pointer get `vx = clamp(vx_p·0.7, ±900)` and `vy = min(vy, clamp(vy_p·0.7, ±900) − 160)`.
- **Touch:** tapping a chip makes it hop (vy −500).
- **Sleep:** judged by displacement, not instantaneous velocity (resting stacks carry a few px/s of contact jitter every step). Stop simulating when no chip has moved more than 1.5 px over the last 0.5 s, or at 6 s of simulated time, whichever is first. Wake on a cursor shove or tap, and sleep again by the same rule.
- **Resize:** if the container width changes by more than 1 px after it has settled, don't re-drop. Clamp every chip inside the new width, wake, and let it settle again. If the width crosses 1024, switch to the compact behaviour below in its final state.
- **Throttled CPU:** the 0.05 s per-frame cap means simulated time runs slower than real time on a slow phone, never faster; the 6 s sleep cap is simulated time.
- Reference: `node reference/tools/pile.mjs pile 1200 230 42 15 16 3` reproduces `reference/data/skills-pile-desktop-1200x230.json` exactly.

### Under 1024 (or a coarse pointer): drop into place
- The final state is the **wrapped list** (flex-wrap, gap 10, chips 36 high), which is also the SSR state. Nothing is simulated.
- **Entrance:** when Skills is 30% in view, chip i starts at `i × 45 ms`. It falls from 60 px above its own slot into the slot over 280 ms (back-out), with a tilt of −8° that settles to exactly 0. Total ≈ 1.4 s.
- Only `transform` and `opacity` change, so the list's layout never moves and every label ends exactly upright in its slot.
- Tap on a chip: a small hop (−10 px and back, 300 ms). It never leaves its slot.
- Reference slots: `reference/data/skills-slots-mobile-342.json` (390 px: 8 rows) and `-272.json` (320 px: 10 rows).

### Both
- **Accessibility:** it stays a `<ul>`; chips are not focusable.
- **Still state:** SSR, no-JS and reduced motion show the wrapped list.

## 8. Section edges sag like rope

- Every colour boundary gets a 120 px-tall SVG lip centred on the edge, holding two paths: the upper colour above the curve and the lower colour below it.
- Curve: `M0 60 … Q (W/2) (60 + 2·sag·f) 0 60`, with per-edge factor f ∈ {1, 0.85, 1.1, 0.95, …}.
- **Sag:**
  - target = `clamp(scrollVelocity·0.022, ±42)` px (±56 desktop, ±32 mobile at full scale);
  - spring k = 220, ζ = 0.28;
  - velocity: smoothed 50/50 per scroll event, decaying by `0.02^dt`.
- At rest every edge is perfectly straight.
- Only edges in view are simulated.
- Reduced motion: none.

## 9. Footer revealed from underneath

> **Revision 3:** see §16.6 (the wind-chime wordmark and the gust).

- The footer is `position: sticky; bottom: 0; z-index: 0`. `main` is `position: relative; z-index: 1`, and Contact is opaque with rounded bottom corners and a shadow. No JS is needed for the reveal.
- Reveal progress p = how far the footer is uncovered (0 → 1 over its height):
  - wordmark translateY `(1 − p)·40` px and scale `0.94 + 0.06p`;
  - Contact's bottom radius grows 0 → 48 (28 mobile).
- Reduced motion: no parallax.
- Make sure `Back to top` and the footer links are reachable by keyboard and not covered.

## 10. Page-drop menu (under 1024)

Review finding 2; board `FixesAccess`. One breakpoint: every width under 1024 uses this menu, tablets included.

- **Structure:**
  - The **Menu / Close button** is `position: fixed` at the top right, **outside** the layer that drops, so making the page inert never disables it. It is one button whose label and `aria-expanded` change.
  - The **page layer** is header (minus that button) + `main` + the **footer**. All of it becomes `inert` while the menu is open.
  - The **menu panel** sits behind the page layer. It is its own scroll container (`overflow-y: auto`, `overscroll-behavior: contain`), so on a short screen every link and the email can still be reached.
- **Drop distance:** `max(0.6·h, min(h − 120, 560))`, h = viewport height. 448 px at 320 × 568 (all seven links and the email fit), 240 px at 640 × 360 landscape (the panel scrolls), 708 px at 820 × 1180.
- The Menu button drops the page layer by that distance. The ink menu is revealed behind it.
- **Springs:**
  - drop: k = 170, ζ = 0.32;
  - tilt: k = 260, ζ = 0.25, with coupling `−ay·0.0025`;
  - kick: +34 °/s on open, −22 °/s on close.
- Two `--muted-ink` cords run from the top of the viewport to the page's top corners (x = 34 and W − 34), heights `y ∓ 115·sin(r)`.
- The page's corner radius = `min(30, 6 + 0.1·y)`.
- Menu links (Archivo 900, 30 px, About … Contact) fade up 14 px as the page passes them: link i shows when y > 40 + 34·i, over 120 px of drop. The email appears last.
- **Accessibility:**
  - while closed, the menu panel is `inert`;
  - while open: the page layer, footer included, is `inert`; body scroll is locked (the panel itself still scrolls); focus moves to the first link. Tab order is the menu links, the email, then the Close button;
  - **Esc or Close:** close, and return focus to the Menu button;
  - **choosing a section:** close, unlock scrolling, scroll to the section, and move focus to its heading (`tabindex="-1"` on each section h2);
  - **resize to 1024 or wider while open:** close instantly with no animation, remove every `inert` and the scroll lock, and if focus was in the menu, move it to the matching desktop nav link (or the wordmark);
  - **no JavaScript:** no Menu button; the header shows a sideways-scrolling row of section links (SPEC.md §5).
- Reduced motion: a plain 200 ms fade or slide, with no bounce or tilt.

## 11. Text reveals (whole page)

One-shot, using the existing `reveal()` IntersectionObserver helper (threshold 0.12, rootMargin −6% at the bottom). Never replayed on scrolling up.

| Element | Motion |
|---|---|
| Section titles (all) | words in `overflow: hidden` masks; translateY 115% + rotate 6° → 0, 800 ms `cubic-bezier(.2,.9,.25,1)`, 90 ms per word |
| Paragraphs | translateY 22 px + opacity 0 → 0/1, 700 ms `cubic-bezier(.2,.8,.2,1)`, 250 ms after the title |
| Project cards | top rule scaleX 0 → 1 (800 ms `cubic-bezier(.65,0,.35,1)`), content rises 150 ms later; the right column is 120 ms behind the left |
| Field notes | the title only; the notes are plain text, and the card's own motion is §14 |
| Credentials | Achievements: h3 rises, rule draws, items rise 200 ms later. The Activity board header does the same; everything below it is §15's one entrance |
| Contact | title words, then the left column (100 ms), then the form (250 ms) |

The hero and About have their own choreography (§1–3). Experience is owned by the timeline (§4): no text entrance there. Skills entrance = the pile or the drop into place (§7).

## 12. Small touches

- **Text roll** (desktop nav links and the CV pill, hover and `:focus-visible`):
  - each letter is a span with an absolutely positioned copy at `top: 100%`;
  - on hover all letters translateY −100%, 500 ms `cubic-bezier(.7,0,.2,1)`, 18 ms per letter;
  - the link has an `aria-label`, and the letter spans are `aria-hidden`.
- **Arrow shift** (every "↗" link): the arrow exits to the top-right (translate 110%, −110%) while a copy enters from the bottom-left, 400 ms, inside a 14 × 18 overflow box.
- **Split-flap** (Credentials; Revision 2: the first step of the Activity board's entrance, §15):
  - each digit flips through a short random sequence (6 + 2·counter + 2·digit flips, 70 ms each) and lands on the real value;
  - the top half rotates X 0 → −90° in the first half of a flip, and the bottom half 90° → 0 in the second;
  - `backface-visibility: hidden`, perspective 220 px;
  - plays once, as part of §15;
  - SSR renders the final digits.
  - The flipping glyphs (including the random mid-flip digits) are `aria-hidden`; one visually hidden sentence carries the real numbers (SPEC.md §5, Credentials). A true zero flips and lands on 0. An unavailable counter has no tile at all.
- **Cursor:** V1's `Cursor.jsx` / `Backdrop.jsx` / liquid-glass filter are not part of V2. Remove them.

## 13. Profile rail (desktop ≥ 1024) · Revision 2

Board: `R2Rail` (static frames at 1 : 1, plus a live CSS pair to hover or Tab through). Layout: SPEC.md §5, Profile rail.

**Tone and the boundary split**
- Each section declares its tone: `data-tone="light"` (Hero, About, Projects + Skills, Credentials, Footer) or `"dark"` (Experience, Field notes, Contact).
- On resize (ResizeObserver) cache each section's top and bottom in page coordinates. On scroll, with no layout reads, find the band edges that fall inside the rail's box (`railTop … railBottom` in viewport coordinates).
- The rail has two `aria-hidden` visual layers, ink and paper, each with the four marks and the line. Set `clip-path: inset(...)` (or a `polygon` for two bands) on each so the ink layer shows only over light bands and the paper layer only over dark ones. With sections taller than the rail there is at most one edge inside it.
- Use the edges' rest line (MOTION.md §8): the sag is pinned at the page edges, so at the rail's x it is effectively zero.
- Never a crossfade: the split is a hard edge that moves with the page, like the hero wipe.

**Hover and keyboard focus**
- Only the drawn mark moves; the 44 × 44 link never moves, so the target never shifts.
- On `pointerenter` or `:focus-visible`: the mark's rotation springs to −10° (k 260, ζ 0.25, the shared tilt spring; it overshoots by about 44% and settles in about 0.5 s), about its centre. On leave or blur: back to 0 on the same spring. One link at a time is active.
- The label pill: opacity 0 → 1 and x −6 → 0 over 160 ms (`cubic-bezier(.2,.8,.2,1)`); out over 120 ms. Its tone comes from the band at its own centre.
- The focus ring is on the hit area (SPEC.md); it never tilts.

**Giving way to the footer**
- The footer is `sticky` under the page, so "the footer intersects the viewport" is true long before it can be seen. Don't use that.
- The rail gives way when **main's bottom edge (Contact's bottom) is at or above the top of the footer's link row**, both in viewport coordinates. Compute from cached values: main's bottom in page coordinates minus `scrollY`, and the link row's viewport top while the footer is stuck: `innerHeight − footer.offsetHeight + linkRow.offsetTop`.
- Away: the line shrinks upward (scaleY 1 → 0, 120 ms), then each link lifts 10 px and fades, Email first, 30 ms apart, 220 ms each. Set `inert` on the rail at the start. Back: the reverse, `inert` removed at the start.
- Also hidden while the intro stage is up (it sits under the stage; the focus window still shows a focused rail link), and under 1024.

**Reduced motion:** no tilt; the label appears and disappears without sliding; giving way is a 120 ms fade. The colour split is position, not motion, so it stays.

**Amendments after Codex's Revision 3 review** (board `R5Fixes`):
- **DOM and tab order** (corrected after Codex's mobile review): one `<nav aria-label="Profiles">` mounted at **page level, outside the transformed hero**: a sibling of `<main>`, placed right after `</main>` and before `<footer>`. (The header lives inside Hero inside main, so "after the header, before main" cannot both hold.) Tab and Shift+Tab keep ordinary document order: the last control in main → the three rail links → the footer. It is `inert` until the intro stage releases (§1), so the intro's focus window never has to show it.
- **Focus wins over give-way:** while a rail link has focus, the rail stays even when the footer's link row is uncovered. Give-way runs once focus leaves the rail. Focus is never moved for the visitor, and nothing promises a jump to the footer's equivalent links: the next Tab is simply whatever follows in document order.
- **The focus ring splits with the mark:** draw it in both clipped visual layers (orange over ink, ink over light), so it never vanishes on one side of a boundary. The real link's outline is suppressed except in `forced-colors`, where the system outline is kept.
- **The exact boundary while an edge sags:** sample §8's quadratic at the rail's x from the cached edge state, settling frames included. No DOM measurement in the loop.
- **Give-way geometry** uses the cached link-row top and main's bottom (ResizeObserver), never a per-frame measure. Test an open-menu resize across 1024 and a keyboard crossing at 1024.

## 14. Field notes · Revision 2

> **Revision 3:** §16.1 replaces this section's desktop card, rolls and swing with the wall calendar. **Under 1024, §17.4 (the compact calendar) replaces the phone behaviour below; the year headings and hanging lesson card remain only as the no-JS fallback.** The active-note rule and the fallbacks still apply. The digit-by-digit year roll and the 64 px bifilar card are retired (Ishan confirmed this on 9 Dec).

Board: `R2FieldNotes`. Its live prototype (a 1280 × 720 viewport; scroll inside it) is the reference for timing; the numbers below win over it. Layout: SPEC.md §5, Field notes.

**Which note is active (desktop ≥ 1024)**
- Cache each note's text top (the first line of its block, not the tall `<li>`) in page coordinates on resize.
- On scroll: the active note is the **last note whose text top is at or above 55% of the viewport height**. Before the first crosses, it is note 1. Scrolling up walks back the same way.
- The active note's marker and lab line turn orange; text never dims.

**The card follows the active note**
- Counter: plain text change.
- **Month:** the month window rolls. The old month moves from 0 to −100% (Y) while the new one comes from +100% to 0, 420 ms `cubic-bezier(.2,.9,.25,1)`. Scrolling back reverses the direction (old to +100%, new from −100%). If another change arrives mid-roll, jump the running roll to its end and start the new one.
- **Year: only when the year changes,** and only the digits that differ roll (2025 → 2026 rolls the last digit; "202" never moves), 50 ms apart from left to right, with the same roll as the month. Digits are in fixed 60 px windows so nothing shifts.
- **Date → NOTE:** at the lesson the four digit windows roll out together as one strip (0 → −100%) and the word "NOTE" rolls into a single window spanning the row (+100% → 0), 460 ms; the month rolls to "LESSON" at the same moment. Back from the lesson reverses it. **There is never a blank card**: the recording showed an empty card for a frame at this point; the roll always has the outgoing and incoming text in the window.
- **The card swings on its two cords** (a bifilar hang: the cords stay parallel, so the card stays level and moves on an arc):
  - `φ'' = −(g/L)·sin φ − 2ζ·√(g/L)·φ'`, g = 2225 px/s², L = 64 px, ζ = 0.20, stepped on the shared 1/240 s scheduler; card translate `(L sin φ, L(1 − cos φ))`, each cord `rotate(−φ)` about its nail.
  - On a change, add an angular velocity kick, signed by the scroll direction (forward = +): month only 0.41 rad/s (peak 3.0°), a year change 0.69 (5.0°), date ↔ NOTE 0.96 (7.0°). It comes to rest in under 4 s.
  - Sleep when |φ| < 0.001 rad (0.06 px at the card) and |φ'| < 0.01 rad/s; wake on the next kick. Off-screen and hidden-tab pauses come from the scheduler.
- The card and its cords are one sticky unit: they scroll away with the end of the notes column. Changes happen only while the section is on screen.

**Under 1024:** nothing is sticky and nothing is driven by scroll position. The lesson card, when 30% in view, drops in once: it starts 40 px higher, falls onto its cords and takes the 0.69 rad/s kick, then hangs still. The year headings use the standard paragraph entrance (§11).

**Reduced motion:** the desktop card still sticks and still follows the active note, but every change is instant: no roll, no swing. The phone lesson card is simply in place.

**No JS:** no card (SPEC.md).

## 15. Activity board entrance · Revision 2

Board: `R2Activity` (press "Play the entrance"; the storyboard shows 0.35 s, 1.3 s, 2.3 s, 3.3 s). One entrance, once, when the board is 30% in view. Never replayed on scrolling.

1. **Split-flaps** (§12): every digit of the five counters flips through its seeded sequence and lands on the saved value. Missing counters have no tiles; a zero flips and lands on 0.
2. **Difficulty bar**, starting 120 ms after the last digit lands: the bar is uncovered from the left with `clip-path: inset(0 100% 0 0) → inset(0 0 0 0)`, 700 ms `cubic-bezier(.2,.8,.2,1)`. The segments are laid out at their real proportions from the start (flex-grow from the data), so the fill never shows wrong proportions. No bar (no LeetCode data): skip this step and its wait.
3. **One sweep**, 100 ms later: a 1.5 px ink vertical line spans from the month labels to the bottom of the lower calendar and moves from the first week column to the last over 1.4 s (`ease-in-out-sine`). As it passes a week column, that column's cells in **both** calendars appear together: opacity 0 → 1 and scale 0.6 → 1, 180 ms `cubic-bezier(.2,.8,.2,1)`. Animate per column group (transform and opacity only), not per cell. At the end the line fades out over 200 ms. With one calendar, the sweep crosses that one.

Total ≈ 3.2 s. Before it plays, under `html.js` with motion allowed, the bar is clipped and the calendar cells are hidden; the counters show their final digits until they start flipping.

**Reduced motion, no JS and SSR:** the settled board (final digits, the full bar, both calendars). That is also what the server renders.

**Amendments after Codex's Revision 3 review:**
- **Build week groups once**, when the board mounts: one element per week column per calendar (the cells inside are static). The sweep is a single line moved with `translateX`; each group is revealed once, as the line passes it.
  - Never loop over cells per frame, and never animate cells one by one (the snapshot has 734 daily values).
- **Missing data completes its stage at once:**
  - no counters means the flap stage is done;
  - no difficulty data (or an incomplete easy/medium/hard breakdown) means no bar, and its stage is done;
  - no calendars means no sweep.
- The SSR, no-JS and reduced-motion board starts settled.
- On phones the sweep crosses only the visible part of the scroller; the rest is revealed at the end (§17.5).

## 16. Revision 3: weight, paper and sound · 9 Dec 2026

Boards: `R3Ideas.dc.html` (A: the wall calendar, B: skills with sound, C: depth) and `R4More.dc.html` (3: the corner peek, 4: the tear-off send, 5: the wind-chime footer, 6: Experience tags). Every demo on both boards is approved. Their scripts are working prototypes. **The numbers here win** where they differ, as everywhere in this file.

All of it follows §0: SSR complete, the shared 1/240 s scheduler, transform / opacity / clip-path only, pure tested modules in `src/motion/physics/` (the bungee drop, the flip queue, the page fold, the sheet and the chimes), nothing running once settled, and pausing when off-screen or hidden. Every effect below lists its reduced-motion and no-JS state.

### 16.0 Sound (shared by 16.1, 16.2, 16.3, 16.5 and 16.6)

- **Off by default. One switch for the whole site.** Nothing ever plays until the visitor turns it on.
- **The switch** is a button with `aria-pressed`, labelled "Sound off" / "Sound on" (12 / 800, with a small speaker mark). It sits in the header at ≥ 1024, between the section links and the CV pill, and in the menu under 1024. The Skills header repeats the same switch (same state), because that is where the first sounds happen.
- **Remembered for the visit** in `sessionStorage` (`ik-sound` = `1`). Not `localStorage`: the next visit starts silent again.
- **Not shown** without JS or under reduced motion, because the motions that make sounds don't run there.
- **Web Audio synthesis only:** no audio files, no new dependency. Create one `AudioContext` lazily when the switch is first turned on (that is the user gesture). Call `resume()` if it is suspended. Close nothing; when the switch is off, schedule nothing.
- **After Codex's review:**
  - Read `sessionStorage` after mount (never during render). A saved "on" can't unlock audio on a reload, so the switch shows "Sound on" and the context resumes on the first `pointerdown` or `keydown` anywhere (a one-time listener). Nothing plays before that.
  - All sounds go through **one master gain**. Muting, a hidden tab and a live change to reduced motion ramp it to 0 over 30 ms and cancel pending timers (the flap thump, the gust's delayed kicks).
  - Short-lived sources `disconnect()` on `ended`. The context is reused, never closed.
  - The compact menu's switch goes before CV (§17.7).
- **Recipes** are listed with each effect below, as gains on a 0–1 scale into `destination`. Put them in one module (`src/motion/sound.js`) with one function per sound. Every sound has a per-sound throttle so nothing machine-guns.

### 16.1 Field notes: the wall calendar (desktop ≥ 1024)

Replaces §14's date card, rolls and swing on desktop. §14's active-note rule (the last note whose text top is at or above 55% of the viewport), the sticky column and the phone layout (under 1024) are unchanged. Anatomy: SPEC.md §5b.

**Drop in (once per page load).**
- Before the drop, the calendar waits above the viewport, at y = −560 px with cords of zero length.
- Trigger: the notes column's top comes within 10% of the viewport height from the top. If the page loads already past that point, the calendar is simply hanging (no drop).
- It falls on a **bungee**: the cords pull only when stretched. With y the card's offset from its resting place (down +), g = 2225 px/s², K = 520 /s², C = 10 /s:
  `stretch = y + g/K`; `a = stretch > 0 ? g − K·stretch − C·v : g`.
  The card overshoots 49.6 px, bounces up 120.4 px on the slack cords, then 21.3 / −20.2 / 7.6 / −3.7 …, and is at rest at 2.8 s. Rest when |y| < 0.15 px and |v| < 1.5 px/s after the first catch.
- At the first catch (y first reaches 0), add a sideways kick of +0.35 rad/s to the swing below (peak 4.6°).

**Swing.** The card hangs from the top of the viewport on two parallel cords, so it stays level and moves on an arc (bifilar):
- `φ'' = −(g/L)·sin φ − 2ζ·√(g/L)·φ'`, g = 2225, **L = 210 px**, ζ = 0.20;
- card translate `(L sin φ, L(1 − cos φ))`; each cord `rotate(−φ)` about its top end, with length `(cardTop + y + L(1 − cos φ)) / cos φ`;
- sleep when |φ| < 0.0008 rad and |φ'| < 0.008 rad/s.

**One note, one page.** The calendar shows one page per note, and a scroll can never skip a page.
- `target` = the active note's index; `shown` = the page on top.
- A **queue**: when no flip is running and `shown ≠ target`, flip one page toward `target`. When that flip ends, check again. A flip is never interrupted or cut short.
- Duration: 680 ms, or **300 ms when more than one page is still to go** at the moment the flip starts. A jump from note 1 to note 5 therefore plays three quick flips and a normal last one: **300, 300, 300 and 680 ms** (this is the canonical test).
- **Gentle snapping:** while Field notes is in view at ≥ 1024, add a class to `html` that sets `scroll-snap-type: y proximity`. Each note's `<li>` gets `scroll-snap-align: center`. Remove the class when the section leaves the viewport, so the rest of the page never snaps. Notes are at least **70vh** tall (the lesson 78vh), so one ordinary scroll moves one note.
  - Scrolling is never locked: no mandatory snap and no wheel hijacking (trackpads, keyboard and screen readers keep working).
  - If proximity snapping misbehaves in a browser, drop it: the queue alone still guarantees one page per note.
  - Snapping is optional, **off under reduced motion**, and released at the section's boundaries. Wheel and touch are never captured.

**Entry, navigation and ownership** (after Codex's review; boards `R3Ideas` A and `R5Fixes`):
- **On first measure** (hash, restored scroll, reload), set `shown = target =` the active note, with no flips. If the drop trigger is already passed, the calendar is hanging; otherwise it waits to drop.
- **Next note** is a real `<button>` in the sticky column, outside the `aria-hidden` calendar. It sits 34 px below the calendar, is 44 px tall, and has a `--muted-ink` outline and `--paper` text. It comes after the Field notes heading in the tab order, with a polite live region ("Field note 3 of 7"). The region speaks **once per settled note**: after the reservation ends and the note on the line is reconciled, and only if it differs from the last one announced. Pages passed on the way are never announced.
  - **Activation** (Enter, Space, or a click anywhere on the calendar, which routes to the same action): `dest = (reserved ?? target) + 1`. Reserve it, set `target = dest`, and turn one page now (the peek's fold if the corner is lifted, §16.2, otherwise the flip). Then scroll so that note's text top sits at 45% of the viewport (smooth; instant under reduced motion). Focus stays on the button.
  - **The reservation:** while it is held, scroll positions passed on the way don't retarget the queue. When scrolling has been still for 150 ms, it ends, and `target` becomes the note actually on the 55% line. If the visitor interrupted, the queue walks there.
  - **On the last note** the button reads "Credentials ↓". Activating it navigates to the real Credentials section (smooth scroll; instant under reduced motion). When scrolling has been still for 150 ms (or at once, if the section is already in place), focus moves to the section's heading, an `<h2 tabindex="-1">`, with `focus({ preventScroll: true })`. The next Tab continues inside Credentials. For notes 1–6 focus stays on the button. Live in `R3Ideas` A.
- **Reverse scroll mid-flip:** the running flip always finishes (≤ 680 ms); then the queue walks back one page at a time. After any transition, the active note, the page on top and the scroll position agree.
- **The last page is final:** NOTE never wraps, and activating the NOTE page (a click on the decorative calendar) does nothing.

**The page flip (forward, page i → i + 1).**
- The next page is put underneath first, and the stack beneath gets one sheet thinner.
- The turning page is a **leaf in two hinged halves**, each 107 px tall with a front face (the page's content) and a back face (blank `#E6E0D7`), `backface-visibility: hidden`:
  - the top half turns about the binding (the leaf's top edge): `A = 196·ease(p) + 7·sin(π·p/0.16)` for p < 0.16, otherwise just `196·ease(p)`. The small extra lift at the start is the corner rising first.
  - the lower half turns about the middle of the page and lags behind, so the sheet bends: `B = −46·sin(πp)·(1 − 0.35p)`.
  - `ease` is in-out cubic; p runs 0 → 1 over the flip's duration.
- Shading: a shade on each front face, opacity `0.2·sin(min(A, 180°))`.
- Cast shadow: a fixed 214 px ink band on the page beneath, scaled with `scaleY(cos A)` from the top (no height writes), opacity `0.14·sin A` while A < 90°.
- **Paper-shading exception:** the flip's face shades, the cast band and the peek's flap shading are the only gradients and translucent shades on the site, declared as paper shading (not glows). Everything else stays flat.
- Fade the faces (not the `preserve-3d` leaf, which would break backface hiding) from p = 0.84 to 0.96.
- **Backward** (scrolling up): the same leaf, played from p = 1 to 0, showing the page being returned. When it lands, it settles: the page rotates `0° → −6° (35%) → 2° (70%) → 0°` about its top edge, over 260 ms ease-out.
- **Each flip** also:
  - kicks the swing: ±0.3 rad/s (peak 4.0°), or ±0.5 rad/s (peak 6.6°) when the year changes. The sign follows the direction.
  - rolls the year printed on the board when it changes: the old text moves 0 → −100% while the new one comes from +100% to 0, 420 ms `cubic-bezier(.2,.9,.25,1)` (reversed backwards). This covers 2025 → 2026, and 2026 → LESSON at the last page.
  - plays the paper sound.

**Paper sound** (per flip):
- A crinkle: 0.32 s of noise whose amplitude is re-picked every 3 ms (0.45–1.0), through a band-pass at Q 0.7.
  - The band-pass sweeps 700 → 3200 Hz forward (2600 → 900 Hz backward) over 0.24 s.
  - Gain: 0.0001 → 0.16 at 0.07 s → 0.05 at 0.2 s → 0.0001 at 0.3 s.
- Then a flap: 50 ms of decaying noise, low-pass 520 Hz, gain 0.22, at 0.74·duration forward (0.91·duration backward).

**Reduced motion:** the calendar hangs in place (no drop and no swing), and pages change instantly with no flip and no sound. **No JS:** no calendar (phone layout), as in §14.

**Reduced motion switched on live** (the `change` event of the media query, mid-flip or with flips queued): in the same frame, cancel everything in flight. Remove the leaf, finish the year roll on the current year, cancel the swing, the settle and the tug, and stop or drop any pending paper sound. Then set `shown = target =` the note on the reading line and paint that page directly. Nothing new is scheduled. Switching back to full motion changes nothing until the next note change. The same applies on phones (§17.4).

### 16.2 The calendar corner peeks (fine pointer, ≥ 1024)

- **Hover** anywhere on the calendar: its bottom-left corner lifts on a spring, `s'' = 380·(target − s) − 16.4·s'` (ζ 0.42). `s` is how far, in px, the fold runs along each edge from the corner.
  - target = 30, or `30 + (1 − d/130)·84` (up to 114) when the pointer is within d < 130 px of that corner;
  - leaving the calendar sets target = 0, and the corner drops back with a small bounce.
- **The fold** runs along a straight line. Everything past it is cut from the top page (a `clip-path` polygon), and that cut piece, mirrored across the line, is the flap: the back of the page.
  - Flap fill: a gradient across the fold, `#C9C0B4` at the fold, `#E4DED5` 22 px in, `#EFEBE5` 80 px in. It is **prepainted** on a layer that is moved and rotated with `transform`; per frame, only `clip-path` and `transform` change, and no gradient strings are rewritten.
  - The flap's shadow is a hard silhouette: the same polygon offset (3 px, −2 px), ink at 22%, with no blur.
  - The page underneath gets a thin shade along the fold (ink, 0.32 at the fold, fading to 0 over 30 px).
  - While hovering, the line is at 45°. The page underneath shows the start of the next month's word, which is the peek.
- **Click (or tap)** continues the fold from wherever it is, in one motion, with no reset:
  1. **Fold, 280 ms:** the fold line turns from 45° to level while its midpoint moves from `(s/2, H − s/2)` to the page's centre. Easing: `e = u²·(1.6 − 0.6u)`, so it starts gently and ends moving. Over the last 45% the flap's shading evens out toward the plain back colour. The page ends folded in half, with its blank back toward you.
  2. **Lift, 560 ms:** hand over to the §16.1 leaf in the same position: top half `rotateX(0 → 196°)`, lower half `rotateX(179° → 145°)`, easing `1 − (1 − u)^2.4`. The lower half's printed face stays hidden throughout, faces fade over 80–95%, and the next page is already underneath. The 2D flap and the folded 3D half meet at the same place, so the hand-off doesn't show.
- **On the site, the click is the Next note action** (§16.1): it reserves the destination, plays this fold-and-lift as that page's turn, and scrolls the note to the reading line. The queue counts the page as turned, so no second flip plays.
- **Sound:** a soft lift (0.12 s of sparse noise, band-pass 2400 Hz Q 0.9, gain 0.07), once each time the pointer arrives. The click uses the paper sound.
- There is nothing to peek at on the last page, and no peek on touch (a tap just turns the page), under reduced motion or without JS. The calendar stays `aria-hidden`.

### 16.3 Skills: collision sound (adds to §7)

- **A woody clack per hit** on the desktop pile and the mobile drop-into-place:
  - a triangle oscillator at `f = 1500 − min(160, chipWidth)·4.2` Hz, falling to 0.62·f over 50 ms;
  - gain `min(1, impact/1100)^1.2 · 0.32`, 2 ms attack, decaying to 0.0001 by 75 ms;
  - plus 25 ms of decaying noise, band-pass 2600 Hz Q 1.1, at 0.7 × that gain.
- **Triggers:**
  - a floor hit with downward speed > 120 px/s (impact = that speed);
  - a chip landing on another with relative speed > 140 (first solver iteration only);
  - a side hit > 160 (impact × 0.8);
  - on desktop, a cursor shove.
- **Under 1024** (drop into place, which has no collision velocity): one clack per chip as it lands in its slot (the end of its drop), with impact fixed at 600 (gain ≈ 0.15), through the same 24 ms throttle.
- At most one clack every **24 ms** across the pile, and none below gain 0.01. The pile sounds like a handful of tiles, not a drum roll.

### 16.4 Depth that fits the style (C)

Objects get thickness and turn in space. Text, the hero wipe, section backgrounds and edges stay flat.

- **Hanging objects get an edge:** the About portrait and Contact's IK tag get 8 ink layers behind the face at `translateZ(−1px … −8px)`, with the same radius, so a turn shows their side. The parent has `perspective: 900px`.
  - The hero tag stays flat: the wipe depends on it.
- **Twist:** whenever one of these swings, it also twists about its cord:
  `θ'' = −ω²·θ − 2ζω·θ' + 0.6·φ''`, ω = 2.6 rad/s, ζ = 0.08, clamped to ±24°. φ is that object's swing angle, and the twist is drawn as `rotateY(θ)` after the swing's rotate. It sleeps with the swing.
- **Project cards tilt** toward a fine pointer, at ≥ 1024: `rotateX(−py·14°) rotateY(px·16°)`, where px and py are the pointer's position in the card from −0.5 to 0.5, with a 120 ms ease-out while moving.
  - Leaving springs the card back with 600 ms `cubic-bezier(.3,1.6,.45,1)`.
  - Content sits at depth: title `translateZ(22px)`, decision line 16, summary and links 8.
  - Hard offset shadow `14px 16px 0 −2px rgb(31 22 18 / .18)`; parent `perspective: 900px`.
  - It coexists with the cursor preview (§5). **The article and its links never move:** tilt an inner visual layer only, so the keyboard preview's placement (measured from the article and the focused link) is unaffected. Reset the tilt on keyboard focus; Escape still dismisses the preview.
- **Already 3D:** the split-flaps, the calendar flip (16.1) and the corner peek's lift (16.2).
- **Reduced motion:** no twist and no tilt; the edge layers stay (they don't show without a turn).

### 16.5 Contact: the message tears off the pad (adds to §6)

The Message field is a notepad sheet (SPEC.md §5b). **Only after Formspree confirms the send**, and alongside the approved "Sent ✓" and IK tag swing:

1. **Tug, 140 ms:** the sheet's top edge moves down 4 px (ease-out cubic).
2. **Tear, 500 ms:** the tear runs left to right along the perforation, freeing the sheet as it goes. The freed left side sags under its own weight while the right side is still held.
   - The rip sound starts at 90 ms.
   - A 6 px torn stub (zigzag lower edge) appears on the binding and fades out after 2 s.
3. **Release:** the paper springs back level and the air catches it. The last snap dips the right edge, the air's turning moment levels the sheet and carries it past level, and it glides out to the right, right edge first, over the footer.
   - The IK tag's swing starts at release.
   - The real form clears when the tear starts (Name, Email and Message), so only the decorative copy falls.

**Simulation** (reference sheet width 600 px; scale with s = sheetWidth / 600, using the **actual message-sheet width**, cached when the tear starts):
- **Scaling, all of it** (after Codex's mobile review). §0 rule 9 covers lengths and g; the air terms need their own conversions so that the motion is the same shape at every size:
  - lengths (segment, sheet height, tug 4 px, stub 6 px, shadow offset 10 px) × s; g × s; the draft speed (900 px/s) × s;
  - the quadratic drag coefficients kn (0.006 → 0.05) and kt (0.0016) ÷ s;
  - the turning-moment coefficient 0.04 ÷ s (its two velocity factors each scale by s);
  - the last-snap impulses 45 and 150 px/s × s;
  - times, stiffness ramps, iteration counts and retention unchanged.
  - With these, s = 0.57 gives the same normalised release sag (sag ÷ s) and the same first level crossing as s = 1 (fixture in ACCEPTANCE.md).
- **One confirmed-success event** (after Codex's review):
  1. snapshot the submitted Message text;
  2. announce "Sent ✓" (`role="status"`);
  3. reset the form once;
  4. start the tear overlay, which holds only that text;
  5. kick the IK tag once, at release (not at success).
  - Focus stays on the real form (the button). Errors and the mailto fallback never tear.
  - Teardown (navigation, unmount) cancels the overlay.
- **One clock:** the tug, the tear front and the fall all run on simulation time, which advances at 1.1× real time.
  - The tug is 0.14 s and the tear 0.5 s of simulation time.
  - Point k (0 = left) is freed when `progress·(N + 1) > k`, with N = 14 and progress the tear's 0–1.
- 15 points along the torn top edge (14 segments of length `L = width/14`), Verlet at the fixed 1/240 s step.
- Points to the left of the tear front are free; the others are pinned (with the tug's offset).
- **Forces per point:**
  - gravity g = 2000 px/s²;
  - air drag, quadratic, relative to the air: across the sheet `kn·(1 + 0.6·lead)`, along it kt = 0.0016.
    - `lead` is the point's position along the sheet's mean relative velocity ÷ half the width, clamped to ±1: the edge leading into the airflow is pushed harder.
- **After release:**
  - kn ramps from 0.006 to 0.05 over 0.25 s;
  - the air moves to the right, ramping from 0 to 900 px/s over 0.5 s (the draft that carries it out);
  - each point gets the **turning moment** as a couple across the sheet: `−0.04·(V·T)(V·N)·r` along N. V is the mean velocity relative to the air, T and N the sheet's chord and normal, and r the point's position along the chord ÷ half the width.
  - The right four points get the last snap: +45·f px/s right and +150·f px/s down, f = 1/4 … 4/4 toward the edge.
- **Constraints**, 12 passes per step:
  - neighbours stay L apart;
  - bending links between points 2 apart (rest 2L) and 3 apart (rest 3L) resist folding only (never stretching), with stiffness 0.01 and 0 during the tear, ramping to 0.6 and 0.3 over 0.25 s after release. The sheet is soft while it sags, then springs flat.
  - Velocity retention 0.9995 per step.
- **Draw** the sheet as 14 strips, each a copy of the sheet's content clipped to its slice, mapped onto the quad between top points i, i + 1 and the points `height` px along the sheet's normal below them (normals averaged at shared points), with a square-to-quad homography as `matrix3d`.
  - Extend each strip 1 px along the chord so no seam shows.
  - The shadow is one SVG silhouette path: the sheet's outline (its top and bottom points), offset 10 px down, ink at 26%, updated as path `d`. There is no `filter` on the overlay.
  - Cache the pad's position and the overlay size when the tear starts; measure nothing per frame.
  - A strip whose quad collapses (zero area, or a non-finite matrix) is hidden for that frame.
  - The layer is a fixed, full-viewport overlay above the footer and below the menu, `aria-hidden`, `pointer-events: none`, positioned in viewport coordinates.
- **End:** remove the layer when every point is past the viewport's right or bottom edge, or 2.6 s after release (fading from 2.2 s).
- **Rip sound:**
  - 0.36 s of noise that crackles more as it goes (probability of a full-level sample rising from 0.08 to 0.58, otherwise 0.12), through a band-pass Q 0.9 sweeping 1300 → 3800 Hz over 0.32 s;
  - gain 0.0001 → 0.2 at 0.03 s, held to 0.28 s, then 0.0001 at 0.36 s;
  - then a 30 ms high-passed (2500 Hz) snap at 0.33 s, gain 0.25.
- **Errors never tear.** The message stays, with the inline error and no swing (as in §6).
- **Reduced motion:** no tear; the form clears and "Sent ✓" shows. **No JS:** the normal form.

### 16.6 Footer: the wordmark is a wind chime (adds to §9)

**Geometry** (reference frame: 178 px letters; scale everything per §0 rule 9 with s = fontSize / 178).

**Size: fit from the rendered letters** (after Codex's mobile review). After `document.fonts.ready`, measure the seven KESHARI glyphs once at the reference size (individual elements, Archivo 900 / 112%, `letter-spacing: 0`) and compute `need = Σ advances + 6 × 8 + 2 × 14` (letters, gaps, rod overhangs, all at 178 px). Then `fontSize = min(cap, floor(178 × W ÷ need))`, where W is the footer's live content width and cap is **200** at ≥ 1024 and **58** below. Remeasure on resize and when fonts load. With the shipped `archivo-latin-wdth-normal.woff2` the advances at 178 px are K 161.45, E 140.26, S 142.22, H 163.23, A 153.44, R 152.55, I 67.82 (KESHARI 981.0, ISHAN 689.9) and need = **1057** px, which gives **57 / 52 / 45 px** at 390 / 360 / 320 (W 342 / 312 / 272), 116 at 820, 144 at 1024, 181 at 1280 and 200 at 1440. Board `R6FooterFit` renders and checks all three phone widths.
- Each letter of ISHAN / KESHARI is its own element (Archivo 900 / 112%, line-height 0.74, `letter-spacing: 0`), 8 px apart.
- Each row hangs from a **rod** (2 px ink), running from 14 px before the first letter to 14 px after the last.
- Each letter hangs **40 px below** its rod from a **V-shaped bridle**: two 1.5 px ink threads from one hook (3.2 px dot) on the rod, centred over the letter, to two points on the glyph's top, sinking 10 px into it. The attachment points, as fractions of the letter's width, are on solid parts of each glyph: I 0.5 (one thread), S 0.36 / 0.64, H 0.13 / 0.87, A 0.43 / 0.57, N 0.13 / 0.87, K 0.14 / 0.84, E 0.16 / 0.80, R 0.16 / 0.60.
- The second rod sits 30 px below the first row of letters. At rest the letters line up exactly, so the wordmark reads normally.
- The §9 parallax (translate and scale with the reveal) moves the whole chime group.

**Physics** (each letter is a pendulum about its hook, drawn as `rotate(φ)` with the transform origin at the hook):
- `φ'' = −(g/Lₑ)·sin φ − 2ζ·√(g/Lₑ)·φ'`, g = 2225, ζ = 0.045 (they ring on a while).
- `Lₑ = 28 + 0.55·h + ((j·37) mod 5 − 2)·5` px, where h is the letter's box height and j its index in the row. The small differences make them drift out of step.
- |φ| is clamped to 0.45 rad (reversing at 0.3× the speed if reached).
- **Knocks between neighbours:**
  - gap = `8 + r·(sin φₐ − sin φ_b)` with r = 40 + h;
  - when gap < 0 and they approach (`−r·ωₐ > −r·ω_b`), exchange the speeds at the bottom as a 1D collision with masses proportional to the letter widths and restitution 0.45;
  - push them apart by `min(0.01, −gap/2r)` rad each per step.

**Input:**
- **Cursor (fine pointer):** when the pointer enters a letter's box moving faster than 60 px/s horizontally, `ω −= clamp(vx, ±900)·0.0011`, limited to ±1.1 rad/s. One push per entry. A fast swipe gives about 12°.
- **Click or tap** on a letter: ±0.8 rad/s, by which half was hit.
- **The breeze:** when the footer's reveal progress (§9) reaches **0.5**, a gust blows through once. It re-arms when the reveal drops **below 0.15**, so leaving and coming back blows it again. At most one gust every 1.5 s.
  - Each letter gets `ω −= 0.5 + 0.3·rand` (mulberry32, seed 7) after `(x − rowLeft)·0.55` ms, plus 90 ms on the second row: a wave from left to right, top row a beat ahead.
  - The delays count in **active simulation time** on the shared scheduler (not `setTimeout`), so a gust never wakes the footer after it has left the view.
  - The gust follows only the §9 reveal progress (0.5 to blow, below 0.15 to re-arm, 1.5 s cooldown), independent of the rail's give-way.
- **Sleep:** when every letter has |ω| < 0.003 rad/s and |φ| < 0.0008 rad.
- **Deterministic fixture** (reference 178 px), for the tests:
  - letter widths I 62, S 125, H 145, A 135, N 145, K 141, E 118, R 135 px; box height 132 px (0.74 em); gap 8; T 40;
  - the swipe: −1.1 rad/s given to ISHAN's letters 0–4 at t = 0, 30, 60, 90 and 120 ms of simulation time, starting from rest.
  - These widths are **synthetic** (a 937 px KESHARI row): keep them for the collision fixture only. Production sizing uses the measured advances above, and the painted result is checked separately (ACCEPTANCE.md, Footer fit).
- Pointer handling sits on the letters' layer, which never overlaps the footer's link row.

**Sound:**
- **Each knock** rings both letters' notes when the approach speed is over 35 px/s, at gain `min(1, rel/650)·0.1` (the second letter at 0.8×), at most once per letter every 60 ms.
- **Notes:** C-major pentatonic in reading order: 523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.51, 1567.98, 1760, 2093, 2349.32 Hz.
- **Bell:** sines at f, 2.76f (0.35) and 5.4f (0.12), 3 ms attack, exponential decay to 0.0001 over 1.3 s.
- **The gust adds a whoosh:** 1.3 s of noise through a band-pass at Q 0.6, 300 → 1100 Hz by 0.5 s → 400 Hz by 1.2 s, with gain peaking at 0.07 at 0.35 s.

**Access:** the letters, threads and rods are `aria-hidden`; the name is real text ("Ishan Keshari", visually hidden). The footer links and Back to top stay reachable and uncovered (§9).

**Reduced motion:** the letters hang still on their threads, with no gust and no sound.

### 16.7 Experience: tags swing when reached (adds to §4)

- Each orange marker becomes a **nail** with a small tag hanging from it (SPEC.md §5b). The tag swings at the moment §4's reading line fills that marker. Kick it **once, on the existing marker's filled / unfilled transition** from the eased line, with no separate scroll observer.
- **Labels:** NEXT from `status: 'Incoming'`, NOW from a `when` ending in "Present", otherwise the start year parsed from `when`. The date and status stay legible as text.
- **Swing:** `φ'' = −(g/L)·sin φ − 2ζ·√(g/L)·φ'`, g = 2225, L = 30 px, ζ = 0.10, pivot at the nail.
  - When the marker fills (scrolling down): +2.3 rad/s, peak 13.2°, under 0.5° within 4 s.
  - When it unfills (scrolling back up): −1.5 rad/s, peak 8.6°.
  - Sleep at |φ| < 0.001 rad and |φ'| < 0.01 rad/s.
- **Hovering a tag** (fine pointer) nudges it ±1.6 rad/s in the direction the pointer moved.
- No sound.
- **Reduced motion and no JS:** the tags hang still (and the markers are filled, as in §4).

## 17. The mobile pass (under 1024) · 9 Dec 2026, after Codex's Revision 3 review

Boards:
- `R5Phone390`: the whole page at 390, with notes;
- `R5Phone320`: the tightest layouts;
- `R5Walkthrough`: a thumb's walk, from ASK ISHAN to the footer;
- `R5FieldNotesPhone`: the compact calendar, live;
- `R5Activity`: the calendar sizing from 1440 to 320;
- `R6FooterFit`: the chime wordmark fitted from the measured letters at 320 / 360 / 390 (correction pass).

Layout is in SPEC.md §5c. Everything here runs on the shared scheduler under §0's rules. Native scrolling everywhere: nothing pins content and nothing captures touch.

### 17.1 The hand-off from the hero to About

Rewritten after Codex's mobile review (board `R5Walkthrough`, frames 03–09). The portrait must never wait on an animation that has stopped receiving frames.

- **The request.** A hold is requested by whichever comes first: **About is 30% in view**, or **the hero drops below 40% in view**. Both observers feed one hand-off helper; neither waits for the other.
- **Immediate release.** If, at the moment of the request, the hero is **off-screen, static** (geometry failed, §2), **paused** by the visitor, **already holding** (after the two automatic touch swings), absent, or under **reduced motion**, the portrait is released at once. A fling, a hash jump to `#about`, scroll restoration and a reload below the hero all take this path, because the hero is already out of view.
- **Bounded settle.** Otherwise (the pendulum is visible and moving), stop the question swaps and glide the tag to the Layer A side (ASK ISHAN) as Pause does (§2: critically damped, ≤ 0.6 s). The portrait drops when the glide reports done **or 0.6 s after the request, whichever is first**, using a wall-clock deadline owned by the hand-off helper (not the hero's simulation), so a hero that stops receiving frames (scrolled away mid-glide, unregistered from the scheduler) can never hold it longer. If the tab is hidden when the deadline passes, the drop simply plays when the page is visible again.
- **Then the portrait drops** (§3), from the hero/About seam on its own rope. The seam sags with the scroll speed as usual (§8). It drops once per page load.
- **Pause is kept.** The hand-off hold is not a Pause: it never changes the Pause button's state, and a visitor's Pause is never undone by it.
- **Scrolling back up:** the hero resumes from Layer A only if it was swinging before the hold (not after Pause, and not after the two automatic touch swings).
- **Tests** (ACCEPTANCE.md): a slow stop between the two thresholds, a one-frame fling, direct entry at `#about`, and the static hero at 320.

### 17.2 Experience on a phone

- **The sticky bar** replaces the desktop sticky title. "EXPERIENCE · 01 / 02" (lab, 34 px pill, `--rule-ink` fill) sticks 12 px from the top while the list is on screen. The counter changes as §4's reading line fills each marker. The bar is `aria-hidden`; the section's h2 stays in the flow.
- **Tags** (§16.7) are 44 × 24 on a 14 px cord, with the same kicks. With L ≈ 24 px they peak a little lower (about 12°).

### 17.3 Project previews under the thumb

- **Press feedback:** on `pointerdown` over a preview, the preview moves down 4 px onto its hard shadow (the shadow shrinks from 6 to 2 px) in 90 ms, and springs back on release or cancel. It is a transform only, and scrolling is never blocked (`touch-action` stays default).
- **Darkroom plays in place:** a real `<button>` "▶ Play clip" (44 px, bottom left of the poster) swaps the poster for the animated WebP. The label becomes "❚❚ Pause", and pressing it again restores the poster.
  - It also pauses automatically when the card leaves the viewport (IntersectionObserver), and when the tab is hidden.
  - Nothing autoplays on phones.
  - Under reduced motion there is no play button, only the poster.
  - The other projects keep their stills (XCEED, CineScope) or the diagram (LitGit).

### 17.4 Field notes: the compact calendar

This replaces §14's under-1024 behaviour (year headings and the dropping lesson card); the no-JS fallback keeps them. The prototype is on `R5FieldNotesPhone`.

- **Active note:** the same rule as desktop: the last note whose text top is at or above 55% of the viewport.
- **The calendar sticks** 12 px from the top. Its sticky range is the notes list only (notes 1–6), so it rides up with the list's end. The lesson card follows directly, which is the **dock** (no animation; it is layout).
- **Turning:** the month sheet turns over the binding about its top edge.
  - `rotateX(0 → 190°)`, in-out cubic, 360 ms (200 ms while more than one is due); front shade `0.22·sin A`; faces fade over 75–95%.
  - The new sheet is already underneath when the turn starts. Backward turns play in reverse.
  - One queue, the §16.1 rules: one sheet per note, never skipped or interrupted, reconciled after scrolling settles.
- **After each turn,** the strip tugs 2 px down and back (160 ms, transform only).
- **The year on the binding** rolls when it changes, as on desktop (420 ms): 2025 → 2026, and 2026 → LESSON at the lesson. The counter is text.
- **NOTE:** when the lesson's text top crosses 55%, the sheet turns to NOTE and the binding rolls to LESSON. The lesson then rises and docks under it.
- **Sound:** the paper recipe, shortened: 0.22 s, gain 0.1, with no flap thump.
- **Entry:** on first measure (hash, restore, reload), the strip shows the active note's sheet with no turns.
- **Reduced motion:** instant changes, no tug, no sound; it still sticks and docks. **No JS:** no strip; the list shows the year headings, and the lesson card shows its own static binding (LESSON / NOTE).
- **Reduced motion switched on mid-turn** (or with turns queued after a fast scroll): as §16.1. In the same frame remove the leaf, finish the year roll on the current year, cancel the tug and any pending paper sound, and set the strip to the note on the reading line. Use the cached note positions and the shared scheduler. Live on `R5FieldNotesPhone` ("Reduced motion" while a sheet is in the air).

### 17.5 Activity on a phone

- **The entrance** is §15's, unchanged in order: flaps, then the bar, then one sweep. The sweep runs across the visible part of the scroller, then the remaining week groups are revealed at once (they are off-screen).
- **The calendar scroller** never scrolls itself after the entrance and never captures vertical swipes (`overflow-x: auto`, `overscroll-behavior-x: contain`, default `touch-action`, so a vertical drag scrolls the page). It opens at the latest week (scrolled to its inline end) and keeps its own horizontal position on resize.
- **It keeps the whole year.** Every week that intersects the data window is rendered (53 for the snapshot), never only the latest N. Earlier weeks are reached by touch, or by keyboard: the scroller is a focusable group, and ArrowLeft / ArrowRight pan it (40 px per press, the browser default), Home / End jump to the ends.
- **Panning during the entrance:** if the visitor pans while the sweep is running, any week group that comes into view and hasn't been revealed yet appears at once (no late sweep).

### 17.6 Contact and the footer on a phone

- **The tear** (§16.5) at the actual sheet width (342 px at 390, so s = 0.57), with every conversion in §16.5's scaling list: lengths, g, the draft and the snap impulses × s; kn, kt and the turning coefficient ÷ s.
- **The chime** (§16.6) at the size fitted from the measured letters: 57 / 52 / 45 px at 390 / 360 / 320 (SPEC §5c, board `R6FooterFit`). The gust works the same: it is ambient, not pointer-driven. Taps swing letters; there is no hover.

### 17.7 The menu's sound switch

The compact menu lists the seven sections, then **Sound**, then CV, then Email. Close stays fixed outside the page layer. Focus order: sections → Sound → CV → Email → Close, so the reviewed CV → Email → Close path is kept, with Sound before CV.
