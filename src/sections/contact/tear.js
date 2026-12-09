// The message tears off the pad (MOTION.md §16.5): draws the pure sheet simulation (physics/sheet.js) as 14 strips
// mapped onto the sheet's quads (matrix3d), with one SVG silhouette as the shadow. Browser only; call it from an
// event handler after a confirmed send. Returns a cancel function.
import { createSheet, advance, normals, opacity, isDone, N } from '../../motion/physics/sheet.js'
import { rectToQuad } from '../../motion/physics/homography.js'
import { subscribe } from '../../motion/scheduler.js'
import { rip } from '../../motion/sound.js'

const SVGNS = 'http://www.w3.org/2000/svg'
const PERF = 6 // the torn piece starts at the perforation, 6 px below the sheet's top

export function startTear({ sheet, text, onRelease, onEnd }) {
  // Cached once, when the tear starts: nothing is measured per frame.
  const r = sheet.getBoundingClientRect(), vw = innerWidth, vh = innerHeight
  const w = r.width, h = r.height - PERF, L = w / N
  const S = createSheet({ width: w, x: r.left, y: r.top + PERF, height: h })

  const layer = document.createElement('div')
  layer.className = 'tear-layer'
  layer.setAttribute('aria-hidden', 'true')
  const svg = document.createElementNS(SVGNS, 'svg'), shadow = document.createElementNS(SVGNS, 'path')
  shadow.setAttribute('fill', 'rgb(31 22 18 / 0.26)')
  svg.style.transform = `translateY(${10 * S.s}px)`
  svg.appendChild(shadow)
  layer.appendChild(svg)

  // One copy of the sheet per strip, each clipped to its own slice; the top edge is the torn zigzag.
  let teeth = ''
  for (let i = 0; i <= 60; i++) teeth += `${((i * w) / 60).toFixed(1)}px ${i % 2 ? 4 * S.s : 0}px, `
  const strips = []
  for (let i = 0; i < N; i++) {
    const st = document.createElement('div'), pg = document.createElement('div'), tx = document.createElement('div')
    st.className = 'tear-strip'
    st.style.cssText = `width:${L + 1}px;height:${h}px;visibility:hidden`
    pg.className = 'tear-sheet'
    pg.style.cssText = `left:${-i * L}px;width:${w}px;height:${h}px;clip-path:polygon(${teeth}${w}px ${h}px, 0 ${h}px)`
    tx.className = 'tear-text'
    tx.textContent = text
    pg.appendChild(tx)
    st.appendChild(pg)
    layer.appendChild(st)
    strips.push(st)
  }
  document.body.appendChild(layer)

  let ripped = false, released = false, off = null
  const paint = () => {
    const P = S.P, n = normals(S)
    const bot = P.map((p, k) => [p.x + h * n[k].x, p.y + h * n[k].y])
    for (let i = 0; i < N; i++) {
      const a = P[i], b = P[i + 1], ba = bot[i], bb = bot[i + 1]
      const e1 = 1 / (Math.hypot(b.x - a.x, b.y - a.y) || 1), e2 = 1 / (Math.hypot(bb[0] - ba[0], bb[1] - ba[1]) || 1)
      // extend each strip 1 px along its chord so no seam shows
      const q = [[a.x, a.y], [b.x + (b.x - a.x) * e1, b.y + (b.y - a.y) * e1], [bb[0] + (bb[0] - ba[0]) * e2, bb[1] + (bb[1] - ba[1]) * e2], ba]
      const m = rectToQuad(L + 1, h, q)
      const st = strips[i].style
      if (!m || !m.every(Number.isFinite)) { st.visibility = 'hidden'; continue } // a collapsed quad hides for the frame
      st.visibility = ''
      st.transform = `matrix3d(${m.map((v) => +v.toFixed(6)).join(',')})`
    }
    let d = `M${P.map((p) => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join('L')}`
    for (let k = N; k >= 0; k--) d += `L${bot[k][0].toFixed(1)} ${bot[k][1].toFixed(1)}`
    shadow.setAttribute('d', d + 'Z')
    layer.style.opacity = opacity(S)
  }
  const cancel = () => {
    off?.()
    off = null
    layer.remove()
  }
  paint()
  off = subscribe({
    frame(dt) {
      advance(S, dt)
      if (!ripped && S.t >= 0.09) (ripped = true, rip())
      if (!released && S.released) (released = true, onRelease?.())
      if (isDone(S, vw, vh)) return (cancel(), onEnd?.())
      paint()
    },
  })
  return cancel
}
