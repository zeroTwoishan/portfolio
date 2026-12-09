import { createHandoff } from './handoff.js'

// The one hero → About hand-off per page load (MOTION.md §17.1), shared by Hero.jsx and About.jsx.
// Creating it touches no browser globals, so the server import is harmless.
export const handoff = createHandoff()

// Requests and the release leave performance marks ("handoff:request" with { reason, action }, "handoff:release"),
// so the timing can be read from the page without a debug hook.
export function requestHold(reason) {
  const at = performance.now()
  const d = handoff.request(reason)
  if (d) performance.mark('handoff:request', { startTime: at, detail: { reason, action: d.action } })
  return d
}
handoff.onRelease(() => performance.mark('handoff:release'))
