import test from 'node:test'
import assert from 'node:assert/strict'
import { IntentMachine, CustomSpringAnimator, Predictor } from '../src/engine/CustomSpringAnimator'
test('spring converges with a finite mass', () => {
  const a = new CustomSpringAnimator()
  for (let i = 0; i < 500; i++) a.next(100, { k: 180, c: 18, m: 1 })
  assert.ok(Math.abs(a.axis.position - 100) < 0.001)
})
test('state order, held dwell suppression, lock and recovery', () => {
  const m = new IntentMachine()
  const tick = (t: number, p = false, lock = false) => m.tick(t, 1, p, 300, lock)
  tick(0)
  assert.equal(m.state, 'ARMED')
  tick(5)
  assert.equal(m.state, 'TENSION_DWELL')
  assert.ok(tick(300))
  assert.equal(m.state, 'COMMIT')
  assert.ok(!tick(305, true))
  assert.equal(m.state, 'REFRACTORY')
  tick(515)
  assert.equal(m.state, 'UNDO_WINDOW')
  assert.ok(!tick(2600))
  assert.ok(!tick(2900, true, true))
  assert.equal(m.state, 'IDLE')
  assert.ok(tick(3000, true))
})
test('uncertain prediction stops leading the cursor', () => {
  const p = new Predictor()
  for (let i = 0; i < 100; i++) p.update(i, 10, 1)
  assert.ok(p.update(100, 10, 1).x > 105)
  for (let i = 0; i < 50; i++) p.update(100, 10, 0)
  assert.ok(p.confidence < 0.1)
})
import { SpringAndIntentEngine } from '../src/engine/SpringAndIntentEngine'
test('intent cannot be timestamped after a commit or an arrival during catch-up', () => {
  const e = new SpringAndIntentEngine()
  e.onset = 1024
  assert.equal(e.record(1018, false).intent_onset_ms, 1018)
  e.arrival = 1010
  assert.equal(e.record(1018, true).intent_onset_ms, 1010)
})
