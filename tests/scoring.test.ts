import { SpringAndIntentEngine } from '../src/engine/SpringAndIntentEngine'
import { bps, median, stats, undo, type Run } from '../src/engine/scoring'
import test from 'node:test'
import assert from 'node:assert/strict'
test('exact WebGrid formula and 20 s normalization', () => {
  assert.equal(bps(1, 2, 6), 0)
  assert.equal(bps(4, 2, 4, 2), (Math.log2(31) * 2) / 60)
  const r: Run = {
    events: [
      { ...new SpringAndIntentEngine().record(100, true), confidence: 1, target: 'A', selected: 'A' },
    ],
    duration: 20000,
    grid: 4,
    frames: [],
    start: 0,
    settings: {},
    label: 'A',
    mode: 'Grid',
    guided: false,
    complete: true,
    missed: 0,
  }
  assert.equal(stats(r).effectiveBPS, bps(1, 0, 4) * 3)
  assert.equal(undo(r, 200), true)
  assert.equal(undo(r, 210), false)
  assert.equal(stats(r).effectiveBPS, 0)
  assert.equal(median([4, 1, 3, 2]), 2.5)
})
