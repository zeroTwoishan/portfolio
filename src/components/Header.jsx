import { Badge, Roll } from './ui.jsx'
import SoundSwitch from './SoundSwitch.jsx'

export const SECTIONS = [
  ['About', '#about'],
  ['Experience', '#experience'],
  ['Projects', '#projects'],
  ['Skills', '#skills'],
  ['Field notes', '#field-notes'],
]

// The header sits on the hero and scrolls away with it. Under 1024 the Menu button lives outside the page
// layer (Menu.jsx), so only the wordmark and the CV pill are here; without JS a link row replaces the menu.
export default function Header() {
  return (
    <header className="absolute inset-x-0 top-0 z-20">
      <div className="flex h-[var(--nav-h)] items-center justify-between gap-6 pl-6 pr-[76px] lg:px-12">
        <a href="#top" className="site-nav flex min-h-11 items-center gap-2.5 text-[15px] no-underline lg:text-[17px]">
          <Badge>IK</Badge>
          <span><b className="font-extrabold">Ishan</b> Keshari</span>
        </a>
        <nav aria-label="Main" className="site-nav hidden gap-7 text-sm font-medium lg:flex">
          {SECTIONS.map(([t, href]) => (
            <a key={href} href={href} aria-label={t} className="flex min-h-11 items-center no-underline">
              <Roll text={t} />
            </a>
          ))}
        </nav>
        <div className="flex items-center gap-3">
        <span className="site-nav hidden lg:block"><SoundSwitch /></span>
        <a
          href="/resume.pdf"
          aria-label="CV (PDF)"
          className="site-nav flex min-h-11 items-center rounded-full bg-ink px-4 text-[13px] font-bold text-paper no-underline lg:px-[18px]"
        >
          <Roll text="CV ↓" />
        </a>
        </div>
      </div>
      {/* No JS, under 1024: section links in a row that scrolls sideways. */}
      <nav aria-label="Sections" className="nojs-links gap-4 overflow-x-auto px-6 text-[13px] font-bold whitespace-nowrap">
        {[...SECTIONS, ['Contact', '#contact']].map(([t, href]) => (
          <a key={href} href={href} className="flex min-h-11 items-center no-underline">{t}</a>
        ))}
      </nav>
    </header>
  )
}
