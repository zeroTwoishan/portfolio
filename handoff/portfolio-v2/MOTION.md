# Portfolio V2: motion spec

Every effect below is approved. The working prototypes are in `reference/design-boards/`:
- `Effects.dc.html`: intro, loader drop, skills pile, rope edges, footer reveal, mobile menu, small touches.
- `MotionExtras.dc.html`: portrait, timeline, hover preview, tag on send.
- `TextMotion.dc.html`: text reveals.
- `MotionLive.dc.html`, `Motion.dc.html`, `HeroStates.dc.html`: wipe keyframes and hero states.
- `FixesAccess.dc.html`, `FixesHero.dc.html`: the resolutions to Codex's review (intro focus, menu, contrast, hero geometry, swing control, skills, projects, stats).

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
- A "Swing it" button plays exactly one swing on request. See `HeroStates.dc.html`.
- The same composition is the fallback on screens where the geometry fails (above). There the button is omitted, because no swing fits.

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
| Credentials | per column: h3 rises, rule draws, content rises 200 ms later; columns 120 ms apart |
| Contact | title words, then the left column (100 ms), then the form (250 ms) |

The hero and About have their own choreography (§1–3). Experience is owned by the timeline (§4): no text entrance there. Skills entrance = the pile or the drop into place (§7).

## 12. Small touches

- **Text roll** (desktop nav links and the CV pill, hover and `:focus-visible`):
  - each letter is a span with an absolutely positioned copy at `top: 100%`;
  - on hover all letters translateY −100%, 500 ms `cubic-bezier(.7,0,.2,1)`, 18 ms per letter;
  - the link has an `aria-label`, and the letter spans are `aria-hidden`.
- **Arrow shift** (every "↗" link): the arrow exits to the top-right (translate 110%, −110%) while a copy enters from the bottom-left, 400 ms, inside a 14 × 18 overflow box.
- **Split-flap** (Credentials):
  - each digit flips through a short random sequence (6 + 2·counter + 2·digit flips, 70 ms each) and lands on the real value;
  - the top half rotates X 0 → −90° in the first half of a flip, and the bottom half 90° → 0 in the second;
  - `backface-visibility: hidden`, perspective 220 px;
  - plays once when Credentials is in view;
  - SSR renders the final digits.
  - The flipping glyphs (including the random mid-flip digits) are `aria-hidden`; one visually hidden sentence carries the real numbers (SPEC.md §5, Credentials). A true zero flips and lands on 0. An unavailable counter has no tile at all.
- **Cursor:** V1's `Cursor.jsx` / `Backdrop.jsx` / liquid-glass filter are not part of V2. Remove them.
