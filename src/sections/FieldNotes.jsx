import { useEffect, useRef } from 'react'
import { story, lessons, education } from '../data/projects.js'
import { fieldNotes } from '../data/derive.js'
import { Title } from '../components/ui.jsx'
import { liveFieldNotes } from './fieldnotes/live.js'
import '../styles/field-notes.css'

const NOTES = fieldNotes(story, lessons, education)
const EDGES = [6, 5, 4, 3, 2, 1] // the stack under the top page, back to front

// One leaf half: the page's front (content + shade) and its blank back (MOTION.md §16.1).
const Half = () => (
  <>
    <div data-face className="fn-face"><div data-lc className="fn-lc" /><span data-shade className="fn-shade" /></div>
    <div data-face className="fn-face fn-back" />
  </>
)

// Field notes (SPEC.md §5, §5b, §5c; MOTION.md §14, §16.1, §16.2, §17.4). The server renders all seven notes as
// text in the no-JS layout (year headings, the lesson card with its own binding). With JS, ≥ 1024 gets the
// sticky wall calendar and the Next note button; under 1024 the sticky compact strip. Both are decorative.
export default function FieldNotes() {
  const root = useRef(null)

  useEffect(() => {
    if (!document.documentElement.classList.contains('js')) return
    return liveFieldNotes(root.current, NOTES)
  }, [])

  return (
    <section id="field-notes" ref={root} aria-labelledby="field-notes-h" className="fn sec on-ink bg-ink text-paper">
      <span id="education" />
      <div className="wrap">
        <Title id="field-notes-h" lines={['Field notes']} />
        <div className="fn-grid" data-grid>
          <div className="fn-col">
            <div className="fn-hang">
              <span data-cord className="fn-cord" aria-hidden="true" />
              <span data-cord className="fn-cord fn-cord-r" aria-hidden="true" />
              <div data-cal className="fn-cal" aria-hidden="true">
                <div className="fn-board" />
                <span className="fn-ring" /><span className="fn-ring fn-ring-r" />
                <div data-yw className="fn-yw"><span className="disp">2025</span></div>
                <div className="fn-stack">
                  {EDGES.map((k) => (
                    <span key={k} data-edge={k} className="fn-edge" style={{ left: k, right: k, height: 214 + 2 * k, background: k % 2 ? '#E6E0D7' : '#F3F0EA' }} />
                  ))}
                </div>
                <div data-pad className="fn-pad">
                  <div data-under className="fn-pg fn-under"><div /><span data-fshade className="fn-fshade" /></div>
                  <div data-top className="fn-pg fn-top"><div /></div>
                  <span data-cast className="fn-cast" />
                  <span data-flapsh className="fn-flapsh" />
                  <div data-flap className="fn-flap"><span data-flat className="fn-flat" /></div>
                  <div data-leaf className="fn-leaf" hidden>
                    <div className="fn-half"><Half /></div>
                    <div data-lower className="fn-half fn-half-b"><Half /></div>
                  </div>
                </div>
              </div>
              <button type="button" data-next className="fn-next">Next note ↓</button>
              <p data-live aria-live="polite" className="sr-only" />
            </div>
          </div>
          <div className="fn-list">
            <div data-rail className="fn-rail" aria-hidden="true">
              <div data-strip className="fn-strip">
                <div className="fn-bind">
                  <span className="fn-sring" /><span className="fn-sring fn-sring-r" />
                  <div data-yr className="fn-yr"><span className="disp">2025</span></div>
                  <span data-ct className="lab fn-ct">01 / {String(NOTES.length).padStart(2, '0')}</span>
                </div>
                <div className="fn-spad">
                  <div data-sheet className="fn-sheet"><span className="disp">{NOTES[0].month}</span></div>
                  <div data-sleaf className="fn-sleaf" hidden>
                    <div data-face className="fn-sface"><span data-lc className="disp" /><span data-shade className="fn-shade" /></div>
                    <div data-face className="fn-sface fn-back" />
                  </div>
                </div>
                <div className="fn-sedges"><span /><span /></div>
              </div>
            </div>
            <ol className="fn-notes">
              {NOTES.map((n, i) => {
                const lesson = n.what != null
                const yearHead = !lesson && (i === 0 || NOTES[i - 1].year !== n.year)
                return (
                  <li key={n.lab} data-note className={`fn-note${lesson ? ' fn-lesson' : ''}${i === 0 ? ' on' : ''}`}>
                    {yearHead && <p className="disp fn-year">{n.year}</p>}
                    <div data-fe className="fn-text">
                      {lesson && <span className="fn-hangers" aria-hidden="true"><i /><i /></span>}
                      <span className="fn-mk" aria-hidden="true" />
                      <div className="fn-page">
                        <p className="lab fn-lab">{lesson ? `${n.lab} · Darkroom` : n.lab}</p>
                        {lesson && <span className="disp fn-word" aria-hidden="true">{n.month}</span>}
                        <h3 className="fn-title">{n.title}</h3>
                        {n.education && (
                          <p className="fn-detail">{n.education.degree}<br />{n.education.school}<br />{n.education.line}</p>
                        )}
                        {lesson && <p className="fn-detail">{n.what}</p>}
                        {lesson && <p className="fn-detail"><b>Learned:</b> {n.learned}</p>}
                      </div>
                    </div>
                  </li>
                )
              })}
            </ol>
          </div>
        </div>
      </div>
    </section>
  )
}
