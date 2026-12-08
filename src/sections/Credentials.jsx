import { useEffect, useRef } from 'react'
import { credentials, contact } from '../data/projects.js'
import stats from '../data/stats.json' with { type: 'json' }
import { counters, statsSentence } from '../data/stats.js'
import { Title, Arrow } from '../components/ui.jsx'
import { entrance } from '../motion/gsap.js'
import { flapSequence } from '../motion/physics/flap.js'

const tiles = counters(stats)
const showLanguages = !credentials.languages.confirm // waiting for Ishan: the column is left out

// Credentials (SPEC.md §5). Counters read only their own saved provider data; an unavailable one has no tile.
export default function Credentials() {
  const root = useRef(null)

  useEffect(() => {
    const el = root.current
    return entrance(el, () => {
      el.classList.add('played')
      flip(el)
    })
  }, [])

  const col = 'rv-up border-b-[1.5px] border-ink pb-3 text-[17px] font-extrabold'
  return (
    <section id="credentials" ref={root} aria-labelledby="credentials-h" className="sec bg-paper">
      <div className="wrap">
        <Title id="credentials-h" lines={['Credentials']} />
        <div className={`grid gap-14 ${showLanguages ? 'md:grid-cols-3' : 'md:grid-cols-2 lg:grid-cols-3'}`}>
          <div style={{ '--delay': '0ms' }}>
            <h3 className={col}>Achievements</h3>
            <div className="rv-up mt-5 flex flex-col gap-4 text-[15px] leading-normal" style={{ '--delay': '200ms' }}>
              {credentials.achievements.map((a) => (
                <p key={a.title}><b className="font-bold">{a.title}</b><br /><span className="text-muted-paper">{a.detail}</span></p>
              ))}
            </div>
          </div>
          <div style={{ '--delay': '120ms' }}>
            <h3 className={col} style={{ '--delay': '120ms' }}>Coding profiles</h3>
            <div className="rv-up mt-5" style={{ '--delay': '320ms' }}>
              <p className="sr-only">{statsSentence(stats)}</p>
              <div aria-hidden="true" className="mb-5 flex flex-wrap gap-6">
                {tiles.map((t, k) => (
                  <div key={t.key}>
                    <span className="flex gap-1">
                      {String(t.value).split('').map((d, i) => (
                        <span key={i} data-flap={d} data-k={k} data-i={i} className="flap h-[42px] w-7 text-[26px] font-black text-paper tabular-nums lg:h-[50px] lg:w-[34px] lg:text-[32px]">
                          <span className="half top"><span className="g">{d}</span></span>
                          <span className="half bot"><span className="g">{d}</span></span>
                          <span className="absolute inset-x-0 top-1/2 h-px bg-rule-ink" />
                        </span>
                      ))}
                    </span>
                    <p className="mt-2 text-[13px] text-muted-paper">{t.label}</p>
                  </div>
                ))}
              </div>
              <p className="flex gap-5 text-[14px]">
                <Arrow href={contact.leetcode}>LeetCode</Arrow>
                <Arrow href={contact.github}>GitHub</Arrow>
              </p>
            </div>
          </div>
          {showLanguages && (
            <div style={{ '--delay': '240ms' }}>
              <h3 className={col}>Languages</h3>
              <div className="rv-up mt-5 flex flex-col gap-2.5 text-[15px]">
                {credentials.languages.items.map((l) => <p key={l}>{l}</p>)}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}

// Split-flap (MOTION.md §12): each digit flips through a short random sequence, 70 ms a flip, and lands on its
// real value (0 included). The top half folds down in the first half of a flip, the bottom half in the second.
function flip(el) {
  el.querySelectorAll('[data-flap]').forEach((tile) => {
    const seq = flapSequence(Number(tile.dataset.flap), { counterIndex: Number(tile.dataset.k), digitIndex: Number(tile.dataset.i) })
    const [top, bot] = tile.querySelectorAll('.g')
    const topHalf = tile.querySelector('.top'), botHalf = tile.querySelector('.bot')
    let n = 0
    const next = () => {
      if (n >= seq.length - 1) return
      const cur = seq[n], nxt = seq[++n]
      top.textContent = cur
      bot.textContent = cur
      topHalf.animate([{ transform: 'rotateX(0)' }, { transform: 'rotateX(-90deg)' }], { duration: 35, fill: 'forwards' }).onfinish = () => {
        top.textContent = nxt
        bot.textContent = nxt
        topHalf.getAnimations().forEach((a) => a.cancel())
        botHalf.animate([{ transform: 'rotateX(90deg)' }, { transform: 'rotateX(0)' }], { duration: 35 }).onfinish = next
      }
    }
    next()
  })
}
