import { useEffect, useRef, useState } from 'react'
import { contact } from '../data/projects.js'
import { Title, Arrow } from '../components/ui.jsx'
import { entrance, MOTION } from '../motion/gsap.js'
import { subscribe } from '../motion/scheduler.js'
import { createTwist } from '../motion/physics/swing.js'
import { startTear } from './contact/tear.js'
import '../styles/contact.css'

const field =
  'h-12 w-full rounded-[10px] border-[1.5px] border-field-ink bg-transparent px-3.5 text-[16px] text-paper placeholder:text-muted-ink lg:text-[15px]'
const RAD = Math.PI / 180
// The approved send swing (MOTION.md §6), in degrees, t in s.
const swingDeg = (t) => (t >= 0 && t < 4 ? 16 * Math.exp(-t / 0.9) * Math.sin((2 * Math.PI * t) / 1.1) : 0)

// Contact (SPEC.md §5, §5b, §5c; MOTION.md §6, §16.4, §16.5). With contact.formEndpoint (Formspree) the form
// posts there: natively without JS, by fetch with JS. Without one it opens the visitor's email app with the
// message filled in. Only a confirmed send tears the message sheet off the pad.
export default function Contact() {
  const root = useRef(null)
  const btn = useRef(null)
  const tag = useRef(null)
  const sheet = useRef(null)
  const stub = useRef(null)
  const tear = useRef(null) // cancel for a running tear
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

  // Magnetic send (fine pointer) and the tag's swing with its twist (§16.4). Motion allowed only; runs while the
  // section is in view and something is still moving.
  useEffect(() => {
    if (!matchMedia(MOTION).matches) return
    const el = root.current, b = btn.current, lab = b.querySelector('span')
    const M = { x: 0, y: 0, tx: 0, ty: 0, cx: 0, cy: 0 }
    const sw = { t: -1 }, twist = createTwist()
    let off = null, visible = false
    const phi = (t) => swingDeg(t) * RAD
    const sub = {
      step(h) {
        if (sw.t < 0) return
        sw.t += h
        const done = sw.t >= 4
        twist.step(h, (phi(sw.t + h) - 2 * phi(sw.t) + phi(sw.t - h)) / (h * h), done)
        if (done) sw.t = -1
      },
      frame(dt) {
        const k = 1 - (1 - 0.18) ** (dt * 60)
        M.x += (M.tx - M.x) * k
        M.y += (M.ty - M.y) * k
        b.style.transform = `translate(${M.x}px, ${M.y}px)`
        lab.style.transform = `translate(${M.x * 0.4}px, ${M.y * 0.4}px)`
        tag.current.style.transform = sw.t < 0 ? '' : `rotate(${swingDeg(sw.t).toFixed(3)}deg) rotateY(${twist.theta.toFixed(4)}rad)`
        if (sw.t < 0 && Math.abs(M.tx - M.x) < 0.05 && Math.abs(M.ty - M.y) < 0.05) (off(), (off = null)) // settled
      },
    }
    const wake = () => { if (visible && !off) off = subscribe(sub) }
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting
      if (visible) wake()
      else if (off) (off(), (off = null))
    }, { rootMargin: '100px 0px' })
    io.observe(el)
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
      wake()
    }
    const onLeave = () => ((M.tx = 0), (M.ty = 0), wake())
    const onSwing = () => ((sw.t = 0), wake())
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    el.addEventListener('pointermove', onMove)
    el.addEventListener('pointerleave', onLeave)
    el.addEventListener('swing', onSwing)
    return () => {
      off?.()
      io.disconnect()
      ro.disconnect()
      el.removeEventListener('pointermove', onMove)
      el.removeEventListener('pointerleave', onLeave)
      el.removeEventListener('swing', onSwing)
    }
  }, [])

  // Teardown (unmount) cancels a running tear overlay.
  useEffect(() => () => tear.current?.(), [])

  const submit = async (e) => {
    const form = e.currentTarget
    const data = new FormData(form)
    e.preventDefault()
    if (data.get('_gotcha') || status === 'sending') return // honeypot (bots fill hidden fields); one send at a time (aria-disabled keeps focus on the button)
    if (!endpoint) {
      const subject = encodeURIComponent(`Portfolio message from ${data.get('name')}`)
      const body = encodeURIComponent(`${data.get('message')}\n\n— ${data.get('name')} <${data.get('email')}>`)
      window.location.href = `mailto:${contact.email}?subject=${subject}&body=${body}`
      return
    }
    setStatus('sending')
    let res
    try {
      res = await fetch(endpoint, { method: 'POST', body: data, headers: { Accept: 'application/json' } })
    } catch {
      res = null
    }
    if (!res?.ok) return setStatus('error') // keep what they typed so nothing is lost; errors never swing or tear

    // One confirmed-success event (§16.5): snapshot the text, announce, reset once, tear, kick the tag at release.
    const text = String(data.get('message') || '')
    setStatus('sent')
    form.reset()
    const swing = () => root.current?.dispatchEvent(new Event('swing'))
    if (!matchMedia(MOTION).matches) return
    tear.current?.()
    const st = stub.current
    st.classList.add('on')
    setTimeout(() => st.classList.remove('on'), 2000) // the torn stub fades out after 2 s
    try {
      tear.current = startTear({ sheet: sheet.current, text, onRelease: swing, onEnd: () => (tear.current = null) })
    } catch (err) {
      console.error(err)
      swing()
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
      {/* The IK tag hangs from the top edge at the right (MOTION.md §6), with an ink edge that shows as it turns (§16.4). */}
      <div aria-hidden="true" className="pointer-events-none absolute top-0 right-[18px] [perspective:900px] lg:right-[8%]">
        <div ref={tag} className="flex origin-top flex-col items-center [transform-style:preserve-3d]">
          <span className="h-[92px] w-[1.5px] bg-muted-ink lg:h-24" />
          <span className="-mb-0.5 size-2.5 rounded-full border-2 border-muted-ink" />
          <span className="relative size-14 rounded-[16px] [transform-style:preserve-3d] lg:size-16 lg:rounded-[18px]">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((z) => <span key={z} className="ik-edge" style={{ transform: `translateZ(-${z}px)` }} />)}
            <span className="relative grid size-full place-items-center rounded-[inherit] bg-orange text-[20px] font-black text-ink [font-stretch:112%] lg:text-[22px]">IK</span>
          </span>
        </div>
      </div>
      <div className="wrap">
        <Title id="contact-h" lines={["Let's talk."]} />
        <div className="flex flex-wrap justify-between gap-16">
          <div className="rv-up flex-[1_1_280px]" style={{ '--delay': '100ms' }}>
            <p className="lab mb-1.5 text-muted-ink">Location</p>
            <p className="mb-8 text-[20px] font-bold">Jalandhar, India</p>
            <p className="flex flex-wrap gap-2.5 text-[14px] font-semibold">
              {[['GitHub', contact.github], ['LinkedIn', contact.linkedin], ['LeetCode', contact.leetcode], ['Email', `mailto:${contact.email}`]].map(([t, href]) => (
                <Arrow key={t} href={href} className="rounded-full border-[1.5px] border-rule-ink px-[18px]">{t}</Arrow>
              ))}
            </p>
          </div>
          <form
            action={endpoint || undefined}
            method="POST"
            onSubmit={submit}
            aria-label="Send a message"
            className="rv-up grid max-w-[600px] flex-[1_1_520px] gap-5 lg:grid-cols-2"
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
            {/* The Message field is a notepad sheet (SPEC.md §5b): binding, sheet with its perforation, two under-sheets. */}
            <label className="flex flex-col gap-2 text-[13px] text-muted-ink lg:col-span-2">
              Message
              <span className="relative block h-[164px] md:h-[200px]">
                <span className="absolute top-[18px] -right-1 -bottom-2 left-1 rounded-b-[10px] bg-[#D9D2C8]" />
                <span className="absolute top-4 -right-0.5 -bottom-1 left-0.5 rounded-b-[10px] bg-[#E6E0D7]" />
                <span ref={sheet} className="pad-sheet absolute inset-x-0 top-3.5 bottom-0 block rounded-b-[10px] bg-paper">
                  <span className="absolute inset-x-2.5 top-[5px] border-t-2 border-dotted border-muted-ink" />
                  <textarea
                    name="message"
                    required
                    minLength={10}
                    maxLength={5000}
                    placeholder="What are you working on?"
                    className="absolute top-3 left-0 h-[calc(100%-12px)] w-full resize-none border-0 bg-transparent px-4 py-2.5 text-[16px] leading-[1.5] text-ink"
                  />
                </span>
                <span ref={stub} className="pad-stub absolute inset-x-0 top-3.5 h-1.5 bg-paper opacity-0" />
                <span className="absolute inset-x-0 top-0 h-4 rounded-[6px_6px_2px_2px] bg-orange" />
              </span>
            </label>
            <input type="text" name="_gotcha" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
            <div className="flex flex-wrap items-center gap-4 lg:col-span-2">
              <button ref={btn} type="submit" aria-disabled={status === 'sending'} className="h-12 rounded-full bg-orange px-6 text-[15px] font-extrabold text-ink aria-disabled:opacity-80">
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
