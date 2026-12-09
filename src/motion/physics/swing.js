// Damped pendulum swings (MOTION.md §16.1 calendar, §16.7 Experience tags) and the §16.4 twist about the cord.
// φ in rad, φ' in rad/s. pendulum.js is the 2D bungee pendulum of the hero, so this small one stands alone.

const RAD = Math.PI / 180
export const G = 2225

export const SWINGS = {
  calendar: { L: 210, zeta: 0.2, sleepPhi: 0.0008, sleepW: 0.008 },
  tag: { L: 30, zeta: 0.1, sleepPhi: 0.001, sleepW: 0.01 },
  phoneTag: { L: 24, zeta: 0.1, sleepPhi: 0.001, sleepW: 0.01 },
}

// φ'' = −(g/L)·sin φ − 2ζ·√(g/L)·φ'. step() returns φ'' (the twist couples to it).
export function createSwing({ L, zeta, sleepPhi, sleepW, g = G } = SWINGS.calendar) {
  const k = g / L, c = 2 * zeta * Math.sqrt(k)
  return {
    phi: 0, w: 0, asleep: true,
    kick(dw) { this.w += dw; this.asleep = false },
    step(h) {
      if (this.asleep) return 0
      const a = -k * Math.sin(this.phi) - c * this.w
      this.w += a * h; this.phi += this.w * h
      if (Math.abs(this.phi) < sleepPhi && Math.abs(this.w) < sleepW) { this.phi = 0; this.w = 0; this.asleep = true }
      return a
    },
    stop() { this.phi = 0; this.w = 0; this.asleep = true },
  }
}

// θ'' = −ω²θ − 2ζωθ' + 0.6·φ'', clamped to ±24°. Drawn as rotateY(θ) after the swing's rotate.
export const TWIST = { omega: 2.6, zeta: 0.08, coupling: 0.6, max: 24 * RAD }

export function createTwist({ omega, zeta, coupling, max } = TWIST) {
  return {
    theta: 0, w: 0,
    // Pass the swing's φ'' and whether it is asleep: the twist sleeps with its swing.
    step(h, phiAcc, swingAsleep = false) {
      if (swingAsleep) { this.theta = 0; this.w = 0; return }
      this.w += (-omega * omega * this.theta - 2 * zeta * omega * this.w + coupling * phiAcc) * h
      this.theta += this.w * h
      if (Math.abs(this.theta) > max) { this.theta = Math.sign(this.theta) * max; this.w = 0 }
    },
  }
}
