// The compact calendar under 1024 (SPEC.md §5c, MOTION.md §17.4): the month sheet turns over the binding about
// its top edge; the strip tugs 2 px after each turn; the year on the binding rolls when it changes.
import { compactFrame } from '../../motion/physics/leaf.js'
import { paper } from '../../motion/sound.js'
import { roll, setRoll } from './roll.js'

const pad2 = (n) => String(n).padStart(2, '0')
const TUG = [{ transform: 'none' }, { transform: 'translateY(2px)', offset: 0.4 }, { transform: 'none' }]

export function compactView(root, notes) {
  const $ = (s) => root.querySelector(s)
  const strip = $('[data-strip]'), yr = $('[data-yr]'), ct = $('[data-ct]'), rail = $('[data-rail]')
  const sheet = $('[data-sheet] span'), leaf = $('[data-sleaf]'), leafText = leaf.querySelector('[data-lc]')
  const faces = [...leaf.querySelectorAll('[data-face]')], shade = leaf.querySelector('[data-shade]')
  const lesson = $('.fn-lesson')
  const year = (i) => String(notes[i].year)
  const count = (i) => (ct.textContent = `${pad2(i + 1)} / ${pad2(notes.length)}`)
  let tug = null

  const v = {
    // The strip's sticky range ends where the lesson starts: that is the dock.
    measure: () => (rail.style.height = `${lesson.offsetTop}px`),
    show: (i) => ((sheet.textContent = notes[i].month), count(i), setRoll(yr, year(i))),
    start(f) {
      tug?.cancel()
      const fwd = f.dir > 0
      leafText.textContent = notes[fwd ? f.from : f.to].month
      if (fwd) sheet.textContent = notes[f.to].month // the new sheet is already underneath
      count(f.to)
      v.paint(f)
      leaf.hidden = false
      roll(yr, year(f.to), f.dir)
      paper({ dir: f.dir, duration: f.duration, compact: true })
    },
    end(f) {
      leaf.hidden = true
      if (f.dir < 0) sheet.textContent = notes[f.to].month
      tug = strip.animate(TUG, { duration: 160, easing: 'ease-out' })
    },
    paint(f) {
      if (!f) return
      const p = f.dir > 0 ? f.t / f.duration : 1 - f.t / f.duration, fr = compactFrame(p)
      leaf.style.transform = `rotateX(${fr.A.toFixed(2)}deg)`
      shade.style.opacity = fr.shade.toFixed(3)
      for (const x of faces) x.style.opacity = fr.fade.toFixed(3)
    },
    step() {},
    busy: () => false,
    hang() {},
    cancel() {
      leaf.hidden = true
      tug?.cancel(); tug = null
      setRoll(yr, yr.lastElementChild.textContent)
    },
    destroy: () => (v.cancel(), (rail.style.height = '')),
  }
  return v
}
