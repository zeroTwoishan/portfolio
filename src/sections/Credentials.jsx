import { useEffect, useRef } from 'react'
import { credentials } from '../data/projects.js'
import { Title } from '../components/ui.jsx'
import { entrance } from '../motion/gsap.js'
import Activity from './credentials/Activity.jsx'

const showLanguages = !credentials.languages.confirm // waiting for Ishan: the column is left out

// Credentials (SPEC.md §5, Revision 2): Achievements, then the Activity board 72 px below (56 on phones).
export default function Credentials() {
  const ach = useRef(null)
  useEffect(() => entrance(ach.current, () => ach.current.classList.add('played')), [])

  return (
    <section id="credentials" aria-labelledby="credentials-h" className="sec bg-paper">
      <div className="wrap">
        <Title id="credentials-h" lines={['Credentials']} />
        <div ref={ach}>
          <div className="relative pb-3">
            <h3 className="rv-up text-[17px] font-extrabold" style={{ '--delay': '0ms' }}>Achievements</h3>
            <span aria-hidden="true" className="rv-rule absolute inset-x-0 bottom-0 h-[1.5px] bg-ink" />
          </div>
          <div className="rv-up mt-5 grid gap-4 text-[15px] leading-normal md:grid-cols-3 md:gap-12" style={{ '--delay': '200ms' }}>
            {credentials.achievements.map((a) => (
              <p key={a.title}><b className="font-bold">{a.title}</b><br /><span className="text-muted-paper">{a.detail}</span></p>
            ))}
            {showLanguages && <p><b className="font-bold">Languages</b><br /><span className="text-muted-paper">{credentials.languages.items.join(', ')}</span></p>}
          </div>
        </div>
        <div className="mt-14 md:mt-[72px]">
          <Activity />
        </div>
      </div>
    </section>
  )
}
