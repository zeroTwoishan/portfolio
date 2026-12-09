// The desktop wall calendar (SPEC.md §5b, MOTION.md §16.1–16.2): the bungee drop, the bifilar swing, the
// two-half leaf with its shading and cast band, the backward settle, and the corner peek with its click hand-off.
// Per frame it writes only transform, opacity and clip-path; positions come from measure().
import { createBungee, stepBungee } from '../../motion/physics/bungee.js'
import { createSwing, SWINGS } from '../../motion/physics/swing.js'
import { leafFrame, SETTLE } from '../../motion/physics/leaf.js'
import { peekTarget, stepPeek, foldPolygons, hoverLine, clickFoldLine, liftAngles, PAGE, FOLD_S, LIFT_S } from '../../motion/physics/fold.js'
import { paper, lift } from '../../motion/sound.js'
import { roll, setRoll } from './roll.js'

const pad2 = (n) => String(n).padStart(2, '0')
const L = SWINGS.calendar.L
const CORD = 100 // the cords' layout height; scaled to length
const FLAP_V = 400 // half the flap layer's height: its local v axis is offset by this
const NONE = 'polygon(0 0,0 0,0 0)'
const poly = (pts, dx = 0, dy = 0) => `polygon(${pts.map((q) => `${(q[0] + dx).toFixed(1)}px ${(q[1] + dy).toFixed(1)}px`).join(',')})`

export function desktopView(root, notes, { reduced, next, wake }) {
  const last = notes.length - 1
  const $ = (s) => root.querySelector(s)
  const cal = $('[data-cal]'), cords = [...root.querySelectorAll('[data-cord]')], yw = $('[data-yw]')
  const edges = [...root.querySelectorAll('[data-edge]')]
  const pad = $('[data-pad]'), under = $('[data-under]'), underC = under.firstElementChild, top = $('[data-top]'), topC = top.firstElementChild
  const fshade = $('[data-fshade]'), cast = $('[data-cast]'), flapSh = $('[data-flapsh]'), flap = $('[data-flap]'), flat = $('[data-flat]')
  const leaf = $('[data-leaf]'), lower = $('[data-lower]'), faces = [...leaf.querySelectorAll('[data-face]')]
  const shades = [...leaf.querySelectorAll('[data-shade]')], leafC = [...leaf.querySelectorAll('[data-lc]')]
  const lowerFront = lower.querySelector('[data-face]')
  const year = (i) => String(notes[i].year)
  const offs = []
  const on = (t, ev, fn) => (t.addEventListener(ev, fn), offs.push(() => t.removeEventListener(ev, fn)))

  let calTop = 0, sizes = notes.map(() => 76), shownTop = 0
  let bungee = createBungee(0), swing = createSwing(SWINGS.calendar)
  bungee.resting = true
  const peek = { s: 0, v: 0, target: 0, hover: false, armed: false, flip: null, painted: 0 }
  let settle = null, folded = false, painted = ''

  // Month size: min(76px, 248px ÷ the word's width in em), measured in the shipped font.
  const sizeMonths = () => {
    const m = document.createElement('span')
    m.className = 'disp'
    m.style.cssText = 'position:absolute;visibility:hidden;font-size:100px;white-space:nowrap'
    cal.append(m)
    sizes = notes.map((n) => ((m.textContent = n.month), Math.min(76, Math.floor(24800 / m.offsetWidth))))
    m.remove()
  }
  const pageHTML = (i) =>
    `<p class="lab fn-pl">${i === last ? 'Lesson · Darkroom' : 'Field note'}</p><p class="lab fn-pc">${pad2(i + 1)} / ${pad2(notes.length)}</p><span class="disp fn-pm" style="font-size:${sizes[i]}px">${notes[i].month}</span>`
  // The page on top, the next one beneath it (what the peek shows), and one edge per page still to come.
  const setTop = (i) => {
    shownTop = i
    topC.innerHTML = pageHTML(i)
    under.hidden = i >= last
    if (i < last) underC.innerHTML = pageHTML(i + 1)
    edges.forEach((e) => (e.hidden = Number(e.dataset.edge) > last - i))
  }
  const setLeaf = (i) => leafC.forEach((c) => (c.innerHTML = pageHTML(i)))

  // ---- the fold (§16.2): the page is clipped along the line n·p = c; the flap is a prepainted gradient layer,
  // rotated so its local x axis runs from the fold into the page, and clipped to the mirrored piece.
  function paintFold(n, c, flatness) {
    const { visible, flap: fl } = foldPolygons(n, c)
    if (!fl.length) return clearFold()
    const Q = [n[0] * c, n[1] * c], d = [-n[0], -n[1]], pp = [-d[1], d[0]]
    const T = `translate(${Q[0].toFixed(2)}px,${Q[1].toFixed(2)}px) rotate(${Math.atan2(d[1], d[0]).toFixed(4)}rad)`
    top.style.clipPath = poly(visible)
    flap.style.transform = `${T} translateY(${-FLAP_V}px)`
    flap.style.clipPath = poly(fl.map(([x, y]) => [(x - Q[0]) * d[0] + (y - Q[1]) * d[1], (x - Q[0]) * pp[0] + (y - Q[1]) * pp[1] + FLAP_V]))
    flat.style.opacity = flatness.toFixed(3)
    flapSh.style.clipPath = poly(fl, 3 + 20, -2 + 20) // the layer sits 20 px out on every side
    fshade.style.transform = `${T} translate(-30px,${-FLAP_V}px)`
    fshade.style.opacity = '1'
    folded = true
    peek.painted = -1
  }
  function clearFold() {
    if (!folded) return
    top.style.clipPath = ''
    flap.style.clipPath = flapSh.style.clipPath = NONE
    fshade.style.opacity = '0'
    folded = false
    peek.painted = -1
  }

  // ---- position: the drop's y, the swing's arc; cords rotate about their top ends and scale to length
  function paintCal() {
    const phi = swing.phi, dx = L * Math.sin(phi), dy = L * (1 - Math.cos(phi)), y = bungee.y
    const key = `${dx.toFixed(2)},${(y + dy).toFixed(2)}`
    if (key === painted) return
    painted = key
    cal.style.transform = `translate(${dx.toFixed(2)}px,${(y + dy).toFixed(2)}px)`
    const len = Math.max(0, (calTop + y + dy) / Math.cos(phi))
    const t = `rotate(${(-phi).toFixed(4)}rad) scaleY(${(len / CORD).toFixed(4)})`
    for (const c of cords) c.style.transform = t
  }

  const peekMoving = () => !peek.flip && (Math.abs(peek.target - peek.s) >= 0.2 || Math.abs(peek.v) >= 2)

  const v = {
    peekDuration: FOLD_S + LIFT_S,
    measure() {
      calTop = cal.offsetTop
      const before = sizes.join()
      sizeMonths()
      if (sizes.join() !== before && leaf.hidden) setTop(shownTop)
      painted = ''
      paintCal()
    },
    show(i) {
      setTop(i)
      setRoll(yw, year(i))
    },
    // Hanging (true) or waiting above the viewport for the drop (false).
    hang(h) {
      root.classList.toggle('fn-wait', !h)
      if (h && !bungee.resting) bungee = Object.assign(createBungee(0), { resting: true })
      painted = ''
      paintCal()
    },
    drop() {
      root.classList.remove('fn-wait')
      bungee = createBungee()
      painted = ''
      paintCal()
    },
    step(h) {
      if (!bungee.resting && stepBungee(bungee, h)) swing.kick(0.35)
      swing.step(h)
      if (!peek.flip && peekMoving()) {
        stepPeek(peek, peek.target, h)
        if (!peekMoving()) (peek.s = peek.target), (peek.v = 0)
      }
    },
    busy: () => !bungee.resting || !swing.asleep || peekMoving(),
    start(f) {
      settle?.cancel()
      if (peek.armed && f.dir > 0 && Math.abs(f.duration - v.peekDuration) < 1e-9) {
        // The click carries on the fold from wherever the corner is; the lift is the leaf below.
        peek.flip = { f, s0: Math.max(0, peek.s), lifted: false }
      } else {
        clearFold()
        lowerFront.style.visibility = ''
        if (f.dir > 0) (setLeaf(f.from), setTop(f.to))
        else setLeaf(f.to)
        v.paint(f)
        leaf.hidden = false
      }
      peek.armed = false
      roll(yw, year(f.to), f.dir)
      swing.kick(f.dir * (year(f.to) !== year(f.from) ? 0.5 : 0.3))
      paper({ dir: f.dir, duration: f.duration })
    },
    end(f) {
      leaf.hidden = true
      cast.style.opacity = '0'
      if (f.dir < 0) (setTop(f.to), (settle = top.animate(SETTLE.keyframes, SETTLE.options)))
      if (peek.flip?.f === f) {
        peek.flip = null
        peek.s = peek.v = 0
        peek.target = peek.hover && shownTop < last ? peekTarget(true) : 0
      }
    },
    paint(f) {
      paintCal()
      if (f && peek.flip?.f === f) return paintPeekFlip(f)
      if (f) {
        const fr = leafFrame(f.dir > 0 ? f.t / f.duration : 1 - f.t / f.duration)
        leaf.style.transform = `rotateX(${fr.A.toFixed(2)}deg)`
        lower.style.transform = `rotateX(${fr.B.toFixed(2)}deg)`
        for (const s of shades) s.style.opacity = fr.shade.toFixed(3)
        for (const x of faces) x.style.opacity = fr.fade.toFixed(3)
        cast.style.transform = `scaleY(${fr.castScaleY.toFixed(4)})`
        cast.style.opacity = fr.castOpacity.toFixed(3)
        return
      }
      // Idle: the hover peek (written only when it moved).
      const s = Math.max(0, peek.s)
      if (s === peek.painted) return
      if (s < 0.4) clearFold()
      else { const l = hoverLine(s); paintFold(l.n, l.c, 0) }
      peek.painted = s
    },
    peekReady: (q) => !q.flip && q.shown === q.target && q.reserved == null && peek.s > 1 && shownTop < last,
    armPeek: () => (peek.armed = true),
    cancel() {
      leaf.hidden = true
      cast.style.opacity = '0'
      clearFold()
      settle?.cancel(); settle = null
      setRoll(yw, yw.lastElementChild.textContent)
      swing.stop()
      if (!bungee.resting) bungee = Object.assign(createBungee(0), { resting: true })
      Object.assign(peek, { s: 0, v: 0, target: 0, armed: false, flip: null })
      painted = ''
      paintCal()
    },
    destroy() {
      v.cancel()
      offs.forEach((f) => f())
      root.classList.remove('fn-wait')
      cal.style.transform = ''
      for (const c of cords) c.style.transform = ''
    },
  }

  // Click, phase 1 (fold, 280 ms) then phase 2 (lift, 560 ms) as one flip of the queue.
  function paintPeekFlip(f) {
    const pf = peek.flip
    if (f.t < FOLD_S) {
      const l = clickFoldLine(pf.s0, f.t / FOLD_S)
      return paintFold(l.n, l.c, l.flat)
    }
    if (!pf.lifted) {
      pf.lifted = true
      clearFold()
      setLeaf(f.from)
      setTop(f.to)
      lowerFront.style.visibility = 'hidden' // the folded half's printed side never comes round
      for (const s of shades) s.style.opacity = '0'
      leaf.hidden = false
    }
    const a = liftAngles(Math.min(1, (f.t - FOLD_S) / LIFT_S))
    leaf.style.transform = `rotateX(${a.top.toFixed(2)}deg)`
    lower.style.transform = `rotateX(${a.lower.toFixed(2)}deg)`
    for (const x of faces) x.style.opacity = a.fade.toFixed(3)
  }

  // ---- pointer: the peek on a fine pointer; a click (or tap) anywhere on the calendar is Next note
  const fine = matchMedia('(hover: hover) and (pointer: fine)')
  on(cal, 'pointermove', (e) => {
    if (e.pointerType !== 'mouse' || !fine.matches || reduced() || peek.flip) return
    const r = pad.getBoundingClientRect() // an event, not the loop
    const d = Math.hypot(e.clientX - r.left, r.top + PAGE.H - e.clientY)
    if (!peek.hover) (peek.hover = true), shownTop < last && lift()
    peek.target = shownTop < last && leaf.hidden ? peekTarget(true, d) : 0
    wake()
  })
  on(cal, 'pointerleave', () => ((peek.hover = false), (peek.target = 0), wake()))
  on(cal, 'click', () => next())

  sizeMonths()
  return v
}
