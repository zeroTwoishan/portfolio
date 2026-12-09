import { useEffect, useState } from 'react'
import { getSound, setSound, onSoundChange, initSound } from '../motion/sound.js'

// The one sound switch (MOTION.md §16.0), shown in the header, the menu and the Skills header with one shared
// state. Not in the server HTML, not without JS and not under reduced motion: it renders nothing until mounted.
export default function SoundSwitch({ className = '' }) {
  const [shown, setShown] = useState(false)
  const [on, setOn] = useState(false)

  useEffect(() => {
    const mq = matchMedia('(prefers-reduced-motion: reduce)')
    const sync = () => setShown(!mq.matches)
    sync()
    mq.addEventListener('change', sync)
    const off = onSoundChange(setOn)
    const dispose = initSound()
    setOn(getSound())
    return () => (mq.removeEventListener('change', sync), off(), dispose())
  }, [])

  if (!shown) return null
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={() => setSound(!on)}
      className={`inline-flex min-h-11 items-center gap-1.5 rounded-full border-[1.5px] border-current px-3.5 text-[12px] font-extrabold ${className}`}
    >
      <svg width="14" height="12" viewBox="0 0 14 12" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.6">
        <path d="M1 4.2h2.6L7 1.2v9.6L3.6 7.8H1z" fill="currentColor" stroke="none" />
        {on ? <path d="M9.4 3.6a3.4 3.4 0 0 1 0 4.8M11.2 1.8a6 6 0 0 1 0 8.4" /> : <path d="M9.4 4l3.4 4M12.8 4L9.4 8" />}
      </svg>
      {on ? 'Sound on' : 'Sound off'}
    </button>
  )
}
