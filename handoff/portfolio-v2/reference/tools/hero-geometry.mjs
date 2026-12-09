// Hero pendulum geometry: can the cord fully hide every question before it swaps, while the tag and its
// 76 px tap target stay on screen? Pure function, no DOM. Claude Code: port this to src/motion/physics/wipe.js,
// feed it measured boxes (after document.fonts.ready and on resize), and unit-test it.
//
// Coordinates: hero box, origin top-left, y down. The pivot is above the hero (negative y).
// A positive angle swings the tag to the right. The cord is the straight line pivot -> tag.

import { pathToFileURL } from 'node:url'

const RAD = Math.PI / 180

/**
 * @param {object} p
 * @param {number} p.vw            hero width (px)
 * @param {number} p.H             hero height (px)
 * @param {{left:number,right:number,top:number,bottom:number}} p.union  union of Layer A and every question box
 * @param {number} p.tag           tag size (88 desktop, 56 touch)
 * @param {boolean} p.touch        touch / narrow layout (< 1024 px)
 * @returns {{ok:boolean, A:number, Areq:number, Amax:number, pivotY:number, L:number, cx:number, tagY:number, reach:number, need:number}}
 */
export function heroGeometry({ vw, H, union, tag, touch }) {
  const cx = vw / 2
  const pivotY = touch ? -1.0 * H : -0.8 * H // pivot depth above the hero
  const CLEAR = 8 // the cord must pass the text box edge by this much...
  const MARGIN = 16 // ...plus this much more, so the swap happens with the text fully covered, not just touched
  const tapHalf = Math.max(tag, 76) / 2 // keep the whole tap target inside the hero
  const GAP = 24 // from the bottom of the text to the top of the tag
  const tagY = union.bottom + GAP + tag / 2 // tag centre
  const L = tagY - pivotY // pivot -> tag centre

  // Right extreme: the cord leans right, so it is furthest left at the text's TOP corner. It must clear the right
  // edge there (the outgoing question hidden, Layer A fully shown). The union covers the incoming question too.
  const needRight = union.right + CLEAR + MARGIN - cx
  const AreqRight = Math.atan(needRight / (union.top - pivotY)) / RAD
  // Left extreme: mirrored, the cord leans left, so it is furthest RIGHT at the text's TOP corner (REVIEW-codex-2).
  const needLeft = cx - (union.left - CLEAR - MARGIN)
  const AreqLeft = Math.atan(needLeft / (union.top - pivotY)) / RAD
  const Areq = Math.max(AreqRight, AreqLeft)

  // Tag centre must stay tapHalf inside both edges at the extremes.
  const Amax = Math.asin(Math.min(1, (cx - tapHalf) / L)) / RAD
  const A = Math.min(28, Amax) // the approved look is about ±28°; never more than fits
  const reach = (union.top - pivotY) * Math.tan(A * RAD) // how far right of centre the cord gets at the text top
  return { ok: A >= Areq, A, Areq, Amax, pivotY, L, cx, tagY, reach, need: needRight }
}

/** Width in px of a line of Archivo 900 at font-stretch 112%, letter-spacing -0.02em, from em advances. */
export const lineWidth = (em, size) => em * size

/**
 * Pick the largest font size that passes, stepping down; null means use the static fallback composition.
 * lines: { a: number (em width of Layer A), questions: number[][] (em widths of each line of each question) }
 */
export function fitHeadline({ vw, H, lines, touch, sizes }) {
  for (const size of sizes) {
    const lh = 0.9 * size
    const widths = [lines.a, ...lines.questions.flat()].map((em) => em * size)
    const tallest = Math.max(1, ...lines.questions.map((q) => q.length)) * lh
    const half = Math.max(...widths) / 2
    const cy = touch ? 0.51 * H : 0.5 * H
    const union = { left: vw / 2 - half, right: vw / 2 + half, top: cy - tallest / 2, bottom: cy + tallest / 2 }
    const g = heroGeometry({ vw, H, union, tag: touch ? 56 : 88, touch })
    if (g.ok) return { size, ...g, union }
  }
  return null
}

// --- Demo: the reference wording on the boards (em widths measured from Archivo 900 / 112% / -0.02em) ---
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const demo = {
    a: 7.461, // ASK DANIEL.
    questions: [
      [3.265, 6.189, 2.304, 6.05], // NEED / PRODUCT- / LED / GROWTH?
      [7.088, 6.5], // NEED SEO & / CONTENT?
    ],
  }
  const views = [
    [1440, 900, false], [1280, 800, false], [1024, 768, false],
    [820, 1180, true], [430, 932, true], [390, 780, true], [360, 740, true], [320, 568, true],
  ]
  for (const [vw, H, touch] of views) {
    const sizes = !touch ? [96, 92, 88, 84, 80, 76, 72, 68, 64] : vw >= 768 ? [64, 60, 56, 52, 48, 44, 40] : [36, 34, 32, 30, 28]
    const r = fitHeadline({ vw, H, lines: demo, touch, sizes })
    console.log(
      `${vw}x${H}`.padEnd(10),
      r ? `ok at ${r.size}px  A=${r.A.toFixed(1)}°  needs ${r.Areq.toFixed(1)}°  max ${r.Amax.toFixed(1)}°  reach ${r.reach.toFixed(0)} ≥ ${r.need.toFixed(0)} px`
        : 'FALLBACK: no size fits; use the static composition',
    )
  }

  // Widest line (in em) that still passes at the smallest size, for each narrow screen, with 4-line and 2-line questions.
  for (const [vw, H] of [[430, 932], [390, 780], [360, 740], [320, 568]]) {
    const out = []
    for (const rows of [2, 4]) {
      let best = 0
      for (let em = 3; em <= 9; em += 0.05) {
        const lines = { a: em, questions: [Array(rows).fill(em)] }
        if (fitHeadline({ vw, H, lines, touch: true, sizes: [28] })) best = em
      }
      out.push(`${rows}-line questions: widest line ≤ ${best.toFixed(2)} em (≈ ${Math.floor(best / 0.78)} capitals at 28px)`)
    }
    console.log(`${vw}x${H}`.padEnd(10), out.join(' · '))
  }
}
