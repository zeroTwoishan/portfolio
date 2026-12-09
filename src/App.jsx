import { useEffect } from 'react'
import Intro from './components/Intro.jsx'
import Menu from './components/Menu.jsx'
import Edge from './components/Edge.jsx'
import Footer from './components/Footer.jsx'
import Rail from './components/Rail.jsx'
import Hero from './sections/Hero.jsx'
import { MOTION } from './motion/gsap.js'
import { initSound } from './motion/sound.js'
import About from './sections/About.jsx'
import Experience from './sections/Experience.jsx'
import Projects from './sections/Projects.jsx'
import Skills from './sections/Skills.jsx'
import FieldNotes from './sections/FieldNotes.jsx'
import Credentials from './sections/Credentials.jsx'
import Contact from './sections/Contact.jsx'

const O = '#E8693F', P = '#F3F0EA', I = '#1F1612'

export default function App() {
  // The root's effect runs after every child's, once hydration has succeeded: only then is motion ready
  // (MOTION.md §0.1). If the 2.5 s safety net in index.html fired first, html.js is gone and nothing animates.
  useEffect(() => {
    const html = document.documentElement.classList
    if (html.contains('js')) html.add('motion-ready')
    // The head script set html.anim (entrance hiding) from the preference at first paint. Every entrance sampled it
    // again in its own mount effect, which ran just before this one: if motion is off now, none registered, so
    // nothing may stay hidden waiting for them (a preference change between first paint and hydration).
    if (!matchMedia(MOTION).matches) html.remove('anim')
  }, [])

  // Sound is on for every visit (Ishan, PR #3); the first ordinary tap, click or key press unlocks it.
  useEffect(() => initSound(), [])

  return (
    <>
      <a href="#main" className="sr-only-focusable fixed top-4 left-4 z-[70] rounded-full bg-ink px-4 py-2 text-paper">
        Skip to content
      </a>
      <Intro />
      {/* Under 1024: the Menu / Close button and the panel, outside the page layer that drops. */}
      <Menu />
      <div id="page" className="relative z-10">
        <main id="main" className="relative z-[1]">
          <Hero />
          <Edge top={O} bottom={P} f={1} />
          <About />
          <Edge top={P} bottom={I} f={0.85} />
          <Experience />
          <Edge top={I} bottom={P} f={1.1} />
          <Projects />
          <Skills />
          <Edge top={P} bottom={I} f={0.95} />
          <FieldNotes />
          <Edge top={I} bottom={P} f={1} />
          <Credentials />
          <Edge top={P} bottom={I} f={0.9} />
          <Contact />
        </main>
        {/* The profile rail: page level, after main and before the footer, so Tab order is ordinary (MOTION.md §13). */}
        <Rail />
        <Footer />
      </div>
    </>
  )
}
