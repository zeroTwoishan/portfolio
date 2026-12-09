import { test } from 'node:test'
import assert from 'node:assert/strict'
import { heroPhase } from './hero-phase.js'

const full = (prev) => heroPhase({ reduce: false, prev })

test('first load waits for the drop; reduced motion holds still', () => {
  assert.deepEqual(full(null), { phase: 'wait', fromReduced: false })
  assert.deepEqual(heroPhase({ reduce: true, prev: null }), { phase: 'held', fromReduced: false })
  assert.equal(heroPhase({ reduce: true, prev: { phase: 'swing', reduced: false, userPaused: false } }).phase, 'held')
})

test('a re-layout keeps what the hero was doing (a glide lands where it was going)', () => {
  assert.equal(full({ phase: 'swing', reduced: false }).phase, 'swing')
  assert.equal(full({ phase: 'paused', reduced: false, userPaused: true }).phase, 'paused')
  assert.equal(full({ phase: 'glide', glideTo: 'paused', reduced: false, userPaused: true }).phase, 'paused')
  assert.equal(full({ phase: 'handoff', reduced: false }).phase, 'handoff')
  assert.equal(full({ phase: 'swing', reduced: false }).fromReduced, false)
})

test('reduced motion switched off: the swing resumes unless the visitor had paused', () => {
  // Codex review 1 on PR #4: swinging, reduced on, then off.
  assert.deepEqual(full({ phase: 'held', reduced: true, userPaused: false }), { phase: 'swing', fromReduced: true })
  // Paused by the visitor, reduced on, then off: Play shows.
  assert.deepEqual(full({ phase: 'held', reduced: true, userPaused: true }), { phase: 'paused', fromReduced: true })
})

test('reduced motion switched off during the one-off "Swing it" still keeps an earlier Pause', () => {
  // Codex review 2 on PR #4: Pause, reduced on, Swing it, then full motion 0.8 s into that swing.
  assert.deepEqual(full({ phase: 'swing', reduced: true, userPaused: true }), { phase: 'paused', fromReduced: true })
  // With no earlier Pause, the hero swings on, as when it had been swinging.
  assert.deepEqual(full({ phase: 'swing', reduced: true, userPaused: false }), { phase: 'swing', fromReduced: true })
})
