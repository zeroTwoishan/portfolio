import { useEffect, useRef, useState } from 'react'
import { contact } from '../data/projects.js'
import { Title, Arrow } from '../components/ui.jsx'
import { entrance, MOTION } from '../motion/gsap.js'
import { whileVisible } from '../motion/scheduler.js'

const field =
  'h-12 w-full rounded-[10px] border-[1.5px] border-field-ink bg-transparent px-3.5 text-[16px] text-paper placeholder:text-muted-ink lg:text-[15px]'

// Contact (SPEC.md §5, MOTION.md §6). With contact.formEndpoint (Formspree) the form posts there: natively
// without JS, by fetch with JS. Without one it opens the visitor's email app with the message filled in.
export default function Contact() {
  const root = useRef(null)
  const btn = useRef(null)
  const tag = useRef(null)
  const [status, setStatus] = useState('idle') // idle | sending | sent | error
  const [dots, setDots] = useState(1)
  const endpoint = contact.formEndpoint

  useEffect(() => {
    const el = root.current
    return entrance(el, () => el.classList.add('played'))
  }, [])

  // "Sending…" dots step every 250 ms.
  useEffect(() => {
    if (status !== 'sending') return
    const id = setInterval(() => setDots((d) => (d % 3) + 1), 250)
    return () => clearInterval(id)
  }, [status])

  // Magnetic send (fine pointer, motion allowed) and the tag's swing on success.
  useEffect(() => {
    if (!matchMedia(MOTION).matches) return
    const el = root.current, b = btn.current, lab = b.querySelector('span')
    const M = { x: 0, y: 0, tx: 0, ty: 0, swingAt: -1, t: 0, cx: 0, cy: 0 }
    const measure = () => {
      const r = b.getBoundingClientRect()
      M.cx = r.left + r.width / 2 - M.x
      M.cy = r.top + r.height / 2 - M.y + scrollY
    }
    const onMove = (e) => {
      if (e.pointerType !== 'mouse') return
      const dx = e.clientX - M.cx, dy = e.clientY + scrollY - M.cy, d = Math.hypot(dx, dy)
      const s = d < 140 ? Math.min(16, d * 0.35) / (d || 1) : 0
      M.tx = dx * s
      M.ty = dy * s
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    el.addEventListener('pointermove', onMove)
    el.addEventListener('pointerleave', () => ((M.tx = 0), (M.ty = 0)))
    el.addEventListener('swing', () => (M.swingAt = M.t))
    const off = whileVisible(el, {
      frame(dt) {
        M.t += dt
        const k = 1 - (1 - 0.18) ** (dt * 60)
        M.x += (M.tx - M.x) * k
        M.y += (M.ty - M.y) * k
        b.style.transform = `translate(${M.x}px, ${M.y}px)`
        lab.style.transform = `translate(${M.x * 0.4}px, ${M.y * 0.4}px)`
        const ts = M.t - M.swingAt
        const th = M.swingAt >= 0 && ts < 4 ? 16 * Math.exp(-ts / 0.9) * Math.sin((2 * Math.PI * ts) / 1.1) : 0
        tag.current.style.transform = `rotate(${th}deg)`
      },
    })
    return () => (off(), ro.disconnect())
  }, [])

  const submit = async (e) => {
    const form = e.currentTarget
    const data = new FormData(form)
    e.preventDefault()
    if (data.get('_gotcha')) return // honeypot: bots fill hidden fields
    if (!endpoint) {
      const subject = encodeURIComponent(`Portfolio message from ${data.get('name')}`)
      const body = encodeURIComponent(`${data.get('message')}\n\n— ${data.get('name')} <${data.get('email')}>`)
      window.location.href = `mailto:${contact.email}?subject=${subject}&body=${body}`
      return
    }
    setStatus('sending')
    try {
      const res = await fetch(endpoint, { method: 'POST', body: data, headers: { Accept: 'application/json' } })
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      form.reset()
      setStatus('sent')
      root.current.dispatchEvent(new Event('swing'))
    } catch {
      setStatus('error') // keep what they typed so nothing is lost; errors never swing
    }
  }

  const label = status === 'sending' ? `Sending${'.'.repeat(dots)}` : status === 'sent' ? 'Sent ✓' : 'Send message'
  return (
    <section
      id="contact"
      ref={root}
      aria-labelledby="contact-h"
      className="contact on-ink relative z-[1] bg-ink pt-[88px] pb-16 text-paper lg:pt-36 lg:pb-[120px]"
    >
      {/* The IK tag hangs from the top edge at the right (MOTION.md §6). */}
      <div aria-hidden="true" className="pointer-events-none absolute top-0 right-[8%] flex flex-col items-center">
        <div ref={tag} className="flex origin-top flex-col items-center">
          <span className="h-16 w-[1.5px] bg-muted-ink lg:h-24" />
          <span className="-mb-0.5 size-2.5 rounded-full border-2 border-muted-ink" />
          <span className="grid size-12 place-items-center rounded-[14px] bg-orange text-[17px] font-black text-ink [font-stretch:112%] lg:size-16 lg:rounded-[18px] lg:text-[22px]">IK</span>
        </div>
      </div>
      <div className="wrap">
        <Title id="contact-h" lines={["Let's talk."]} />
        <div className="flex flex-wrap justify-between gap-16">
          <div className="rv-up flex-[1_1_280px]" style={{ '--delay': '100ms' }}>
            <p className="lab mb-1.5 text-muted-ink">Location</p>
            <p className="mb-8 text-[20px] font-bold">Jalandhar, India</p>
            <p className="flex flex-wrap gap-2.5 text-[14px] font-semibold">
              {[['GitHub', contact.github], ['LinkedIn', contact.linkedin], ['LeetCode', contact.leetcode]].map(([t, href]) => (
                <Arrow key={t} href={href} className="rounded-full border-[1.5px] border-rule-ink px-[18px]">{t}</Arrow>
              ))}
            </p>
          </div>
          <form
            action={endpoint || undefined}
            method="POST"
            onSubmit={submit}
            aria-label="Send a message"
            className="rv-up grid max-w-[600px] flex-[1_1_520px] gap-5 sm:grid-cols-2"
            style={{ '--delay': '250ms' }}
          >
            <label className="flex flex-col gap-2 text-[13px] text-muted-ink">
              Name
              <input name="name" required maxLength={100} autoComplete="name" placeholder="Your name" className={field} />
            </label>
            <label className="flex flex-col gap-2 text-[13px] text-muted-ink">
              Email
              <input name="email" type="email" required maxLength={200} autoComplete="email" placeholder="you@example.com" className={field} />
            </label>
            <label className="flex flex-col gap-2 text-[13px] text-muted-ink sm:col-span-2">
              Message
              <textarea name="message" required minLength={10} maxLength={5000} rows={5} placeholder="What are you working on?" className={`${field} h-auto resize-y py-3`} />
            </label>
            <input type="text" name="_gotcha" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
            <div className="flex flex-wrap items-center gap-4 sm:col-span-2">
              <button ref={btn} type="submit" disabled={status === 'sending'} className="h-12 rounded-full bg-orange px-6 text-[15px] font-extrabold text-ink disabled:opacity-80">
                <span className="inline-block">{label}</span>
              </button>
              <p role="status" className="text-[13px] text-body-ink">
                {status === 'sent' && 'Thanks, your message is on its way.'}
                {status === 'error' && `Couldn't send it. Please try again, or email ${contact.email}.`}
                {status === 'idle' && !endpoint && 'Opens your email app with the message ready to send.'}
              </p>
            </div>
          </form>
        </div>
      </div>
    </section>
  )
}
