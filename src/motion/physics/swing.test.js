import { test } from 'node:test'
import assert from 'node:assert/strict'
import { SWINGS, createSwing, createTwist, TWIST } from './swing.js'

const STEP = 1 / 240, DEG = 180 / Math.PI

function peakDeg(preset, kick, seconds = 4) {
  const s = createSwing(preset)
  s.kick(kick)
  let peak = 0
  for (let t = 0; t < seconds && !s.asleep; t += STEP) { s.step(STEP); peak = Math.max(peak, Math.abs(s.phi)) }
  return { peak: peak * DEG, s }
}

test('calendar kicks 0.3 / 0.5 / 0.35 rad/s peak at 4.0° / 6.6° / 4.6° (± 0.2°)', () => {
  for (const [k, want] of [[0.3, 4.0], [0.5, 6.6], [0.35, 4.6]]) {
    const { peak } = peakDeg(SWINGS.calendar, k)
    assert.ok(Math.abs(peak - want) <= 0.2, `kick ${k}: ${peak}`)
  }
})

test('tag kicks 2.3 / 1.5 rad/s peak at 13.2° / 8.6° (± 0.3°); the 2.3 kick is under 0.5° within 4 s', () => {
  for (const [k, want] of [[2.3, 13.2], [-1.5, 8.6]]) {
    const { peak } = peakDeg(SWINGS.tag, k)
    assert.ok(Math.abs(peak - want) <= 0.3, `kick ${k}: ${peak}`)
  }
  const s = createSwing(SWINGS.tag)
  s.kick(2.3)
  for (let t = 0; t < 4; t += STEP) s.step(STEP)
  assert.ok(Math.abs(s.phi) * DEG < 0.5, `at 4 s: ${s.phi * DEG}°`)
})

test('a swing falls asleep and the twist sleeps with it, never past ±24°', () => {
  const s = createSwing(SWINGS.tag), tw = createTwist()
  s.kick(2.3)
  let worst = 0
  for (let t = 0; t < 30 && !s.asleep; t += STEP) { tw.step(STEP, s.step(STEP), s.asleep); worst = Math.max(worst, Math.abs(tw.theta)) }
  assert.ok(s.asleep)
  assert.equal(tw.theta, 0)
  assert.ok(worst > 0 && worst <= TWIST.max)
})
