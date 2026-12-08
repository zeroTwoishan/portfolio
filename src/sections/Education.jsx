import { education } from '../data/projects.js'
import { Title } from '../components/ui.jsx'

// Education (orange). Notes flagged `confirm: true` wait for Ishan and are not rendered.
export default function Education() {
  return (
    <section id="education" aria-labelledby="education-h" className="sec bg-orange text-ink">
      <div className="wrap">
        <Title id="education-h" lines={['Education']} />
        <ol className="relative m-0 list-none border-l-[1.5px] border-ink/35 p-0">
          {education.map((e) => (
            <li key={e.degree} className="relative grid gap-3 pl-8 lg:grid-cols-[200px_minmax(0,1fr)] lg:gap-10 lg:pl-0">
              <span aria-hidden="true" className="absolute -left-[5.75px] top-1.5 size-2.5 rounded-full bg-ink" />
              <p className="text-[12px] lg:pl-8 lg:text-[13px]">{e.when}</p>
              <div>
                <h3 className="text-[20px] font-extrabold lg:text-[22px]">{e.degree}</h3>
                <p className="mt-1.5 text-[15px] leading-[1.55]">
                  {e.school}
                  <br />
                  {e.notes.filter((n) => !n.confirm).map((n) => n.text).join(' · ')}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
