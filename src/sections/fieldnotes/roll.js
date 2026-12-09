// The year roll (MOTION.md §16.1, §17.4): the old text leaves 0 → −100% while the new one comes from +100%,
// 420 ms; backwards reverses it. A change mid-roll jumps the running roll to its end first. Transform only.
const ROLL = { duration: 420, easing: 'cubic-bezier(.2,.9,.25,1)' }

export function roll(win, text, dir) {
  if (win.lastElementChild.textContent === text) return
  setRoll(win, win.lastElementChild.textContent)
  const prev = win.firstElementChild, el = prev.cloneNode()
  el.textContent = text
  win.append(el)
  el.animate([{ transform: `translateY(${100 * dir}%)` }, { transform: 'none' }], ROLL)
  prev.animate([{ transform: 'none' }, { transform: `translateY(${-100 * dir}%)` }], { ...ROLL, fill: 'forwards' }).onfinish = () => prev.remove()
}

// No roll: cancel anything running and show `text` alone.
export function setRoll(win, text) {
  win.getAnimations({ subtree: true }).forEach((a) => a.cancel())
  while (win.children.length > 1) win.firstElementChild.remove()
  win.firstElementChild.textContent = text
}
