import assert from 'node:assert/strict'
import test from 'node:test'
import { UsabilityRound, type Condition } from '../src/engine/Usability'
import { distance } from '../src/engine/SpringAndIntentEngine'

const round = (condition: Condition = 'before') => new UsabilityRound(condition, 680, 430, 0)

test('one variable changes across conditions and the same six circles fit either board', () => {
  const before = round()
  const damping = round('damping')
  const size = round('size')
  assert.deepEqual(before.physics, { k: 180, c: 8, m: 1 })
  assert.deepEqual(damping.physics, { ...before.physics, c: 18 })
  assert.deepEqual(size.physics, before.physics)
  for (const [w, h] of [
    [680, 430],
    [344, 340],
  ]) {
    for (const r of [before, damping, size]) r.layout(w, h, 0)
    assert.deepEqual(damping.targets, before.targets)
    assert.deepEqual(
      size.targets,
      before.targets.map((p) => ({ ...p, r: p.r * 1.4 })),
    )
    assert.equal(size.targets.length, 6)
    for (const p of size.targets) {
      assert.ok(p.x >= p.r && p.y >= p.r && p.x + p.r <= w && p.y + p.r <= h)
      for (const q of size.targets) if (p !== q) assert.ok(distance(p, q) > p.r + q.r)
    }
  }
})

test('explicit selection uses the current spring center, with no aim substitution or extra padding', () => {
  const r = round()
  const first = r.targets[r.active]
  r.point(first.x, first.y, 0)
  assert.equal(r.trigger(0), 'miss')
  r.advance(2000)
  assert.equal(r.hits, 0)
  r.point(0, 0, 2000)
  assert.equal(r.trigger(2000), 'hit')
  for (const condition of ['before', 'size'] as const) {
    const testRound = round(condition)
    testRound.point(first.x + first.r + 1, first.y, 0)
    assert.equal(testRound.trigger(2500), condition === 'before' ? 'miss' : 'hit')
  }
})

test('the underdamped cursor can leave the target again before confirmation', () => {
  for (const condition of ['before', 'damping'] as const) {
    const r = round(condition)
    const first = r.targets[0]
    r.point(first.x, first.y, 0)
    r.advance(130)
    if (condition === 'before') assert.ok(distance(r.pos, first) < first.r)
    assert.equal(r.trigger(245), condition === 'before' ? 'miss' : 'hit')
  }
})

test('six acquisitions include retries and exclude the deliberate midpoint rest', () => {
  for (const condition of ['before', 'size', 'damping'] as const) {
    const r = round(condition)
    const times = [1000, 1200, 800, 900, 1100, 1300]
    let now = 0
    for (const [i, duration] of times.entries()) {
      const target = r.targets[r.active]
      if (i === 3) {
        assert.equal(r.state, 'rest')
        assert.equal(target.label, 'A')
        r.pause(now)
        r.point(target.x, target.y, now + 5000)
        assert.equal(r.trigger(now + 9000), null)
        assert.equal(r.state, 'rest')
        now += 10000
        r.resume(now)
        assert.equal(r.elapsed, 3000)
        assert.deepEqual(r.aim, { x: 340, y: 215 })
        assert.deepEqual(r.pos, r.aim)
      }
      if (i % 3 === 0) assert.equal(r.trigger(now + 100), 'miss')
      assert.equal(r.hits, i)
      assert.equal(r.summary, undefined)
      r.point(target.x, target.y, now + 100)
      now += duration
      assert.equal(r.trigger(now), 'hit')
    }
    assert.equal(r.state, 'complete')
    assert.equal(r.active, -1)
    assert.equal(r.trigger(now + 500), null)
    assert.deepEqual(r.summary, {
      condition,
      notes: ['C', 'G', 'D', 'A', 'E', 'C′'],
      attempts: [2, 1, 1, 2, 1, 1],
      acquisitionMs: times,
      medianMs: 1050,
      errors: 2,
      errorRate: 0.25,
      durationMs: 6300,
    })
  }
})

test('5 ms steps survive irregular frames, stale timestamps and a mid-flight visibility pause', () => {
  const r = round()
  const uninterrupted = round()
  for (const v of [r, uninterrupted]) v.point(500, 100, 0)
  r.advance(4.75)
  assert.deepEqual(r.pos, { x: 340, y: 215 })
  r.advance(5)
  assert.equal(r.pos.x, 340 + 160 * 180 * 0.005 ** 2)
  r.pause(57.5)
  const paused = r.pos
  r.point(50, 20, 100)
  r.advance(4000)
  assert.equal(r.trigger(5000), null)
  assert.deepEqual(r.pos, paused)
  assert.deepEqual(r.aim, { x: 500, y: 100 })
  r.resume(5057.5)
  for (const t of [5060, 5058, 5099.75, 5100]) r.advance(t)
  uninterrupted.advance(100)
  assert.equal(r.elapsed, 100)
  assert.deepEqual(r.pos, uninterrupted.pos)
  r.discard()
  r.resume(6000)
  assert.equal(r.trigger(6200), null)
  assert.equal(r.state, 'discarded')
  assert.equal(r.active, -1)
  assert.equal(r.summary, undefined)
  assert.equal(r.elapsed, 0)
})
