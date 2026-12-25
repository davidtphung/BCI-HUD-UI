import test from 'node:test'
import assert from 'node:assert/strict'
import { Runtime } from '../src/engine/Runtime'

function lab() {
  const r = new Runtime()
  r.layout(720, 420)
  r.opts.sound = false
  return r
}

test('two 15-second arms share prompts and score explicit attempts including retries', () => {
  const r = lab()
  Object.assign(r.opts, { k: 90, reduce: true, dwell: true, scan: true })
  r.sim.settings.drop = 100
  const saved = structuredClone({ opts: r.opts, sim: r.sim.settings })
  r.startComparison(0)
  for (const start of [0, 15000]) {
    r.advance(start)
    const v = r.display
    assert.equal(r.comparison?.arm, start ? 'Elastic' : 'Raw')
    assert.equal(r.comparison?.seconds, 15)
    assert.equal(v.raw, !start)
    assert.equal(v.elastic, !!start)
    assert.equal(v.active, 0)
    r.point(10, 10, start + 100)
    r.trigger(start + 100)
    const target = v.targets[0]
    r.point(target.x, target.y, start + 500)
    r.advance(start + 505)
    assert.equal(v.engine.pos.x === target.x, !start)
    r.advance(start + 2000)
    assert.deepEqual(r.comparison?.live, { hits: 0, misses: 1, medianMs: null, errorRate: 1 })
    r.trigger(start + 2000)
    r.advance(start + 2200)
    assert.equal(v.active, 4)
    r.point(v.targets[4].x, v.targets[4].y, start + 2500)
    r.trigger(start + 3000)
    r.advance(start + 14999)
    assert.equal(v.active, 2)
    assert.equal(r.comparison?.seconds, 1)
  }
  r.advance(30000)
  const expected = { hits: 2, misses: 1, medianMs: 1502.5, errorRate: 1 / 3 }
  assert.deepEqual(r.comparisonResult, { raw: expected, elastic: expected })
  assert.equal(r.comparison, undefined)
  assert.equal(r.display, r)
  assert.deepEqual(r.allRuns, [])
  assert.deepEqual({ opts: r.opts, sim: r.sim.settings }, saved)
})

test('comparison pauses when hidden, resizes, and handles empty rounds without invented scores', () => {
  const r = lab()
  r.startComparison(100)
  r.advance(8100)
  r.pause(true, 8100)
  r.advance(25000)
  r.trigger(25000)
  assert.equal(r.comparison?.seconds, 7)
  r.pause(false, 28100)
  r.layout(320, 400)
  r.advance(35100)
  assert.equal(r.comparison?.arm, 'Elastic')
  assert.equal(r.display.width, 320)
  r.advance(50100)
  const empty = { hits: 0, misses: 0, medianMs: null, errorRate: null }
  assert.deepEqual(r.comparisonResult, { raw: empty, elastic: empty })
  r.stopComparison()
  assert.equal(r.comparisonResult, undefined)
})

test('comparison, demo, parked cursor and live trial exclude each other', () => {
  const r = lab()
  r.startDemo()
  r.startComparison()
  assert.equal(r.comparison, undefined)
  r.stopDemo()
  r.startComparison()
  r.startDemo()
  r.park()
  assert.ok(r.comparison && !r.demo && !r.parked)
  r.stopComparison()
  r.stopComparison()
  assert.equal(r.comparisonResult, undefined)
  r.start()
  r.startComparison()
  r.park()
  assert.ok(r.trial && !r.comparison && !r.parked)
  r.cancel()
  r.startComparison()
  r.setMode('WebGrid')
  assert.equal(r.comparison, undefined)
  assert.equal(r.canCompare, false)
})

test('parking clears delayed taps and dwell, then requires fresh aim to leave the center', () => {
  const r = lab()
  r.opts.dwell = true
  r.advance(100)
  const { x, y } = r.targets[0]
  r.point(x, y, 105)
  r.advance(600)
  r.trigger(600)
  r.advance(610)
  r.park(610)
  assert.ok(r.parked)
  assert.equal(r.engine.machine.progress, 0)
  r.point(60, 10, 800)
  r.trigger(820)
  r.advance(1600)
  r.recover(1600)
  r.trigger(1800)
  r.advance(3000)
  assert.deepEqual(r.engine.pos, { x: 360, y: 210 })
  assert.equal(r.sim.pulse, null)
  assert.deepEqual(r.allRuns, [])
  r.point(x, y, 3005)
  r.trigger(3005)
  for (let t = 3010; t <= 3600; t += 5) r.advance(t)
  assert.equal(r.run.events.length, 1)
  assert.equal(r.selected, 1)
})
