import assert from 'node:assert/strict'
import test from 'node:test'
import { changes, differences, record, type Change, type Study } from '../src/engine/studyReport'

// Synthetic rounds with a faster median but a slower first note after rest.
function fixture(condition: Change = 'damping'): Study {
  const notes = ['C', 'G', 'D', 'A', 'E', 'C′']
  return {
    setup: { mode: 'Self-test', input: 'Keyboard', sound: false },
    board: { width: 720, height: 420 },
    practiced: true,
    before: {
      metrics: {
        condition: 'before',
        notes,
        attempts: [1, 1, 1, 2, 1, 1],
        acquisitionMs: [100, 200, 300, 900, 500, 600],
        medianMs: 400,
        errors: 1,
        errorRate: 1 / 7,
        durationMs: 2600,
      },
      feedback: { ease: 2, recovery: 'With help', note: 'Fixture' },
    },
    after: {
      metrics: {
        condition,
        notes,
        attempts: [2, 1, 1, 2, 1, 1],
        acquisitionMs: [100, 200, 250, 1000, 300, 400],
        medianMs: 275,
        errors: 2,
        errorRate: 2 / 8,
        durationMs: 2250,
      },
      feedback: { ease: 4, recovery: 'Without help', note: '' },
    },
  }
}

test('after minus before preserves mixed changes, percentage points and time to note four', () => {
  const delta = differences(fixture())
  assert.equal(delta.medianMs, -125)
  assert.equal(delta.durationMs, -350)
  assert.equal(delta.firstAfterRestMs, 100)
  assert.equal(delta.errors, 1)
  const expectedPoints = 25 - 100 / 7
  assert.ok(Math.abs(delta.errorPercentagePoints - expectedPoints) < 1e-10)
  assert.equal(delta.ease, 2)
})

test('identical results produce zero changes, including an unchanged ease rating', () => {
  const study = fixture('size')
  study.after.metrics = { ...study.before.metrics, condition: 'size' }
  study.after.feedback.ease = study.before.feedback.ease
  assert.deepEqual(differences(study), {
    medianMs: 0,
    durationMs: 0,
    firstAfterRestMs: 0,
    errors: 0,
    errorPercentagePoints: 0,
    ease: 0,
  })
})

test('missing ease ratings stay null in JSON without losing the recovery response', () => {
  for (const [before, after] of [
    [null, 4],
    [2, null],
    [null, null],
  ]) {
    const study = fixture()
    study.before.feedback.ease = before
    study.after.feedback.ease = after
    study.after.feedback.recovery = null
    const saved = JSON.parse(JSON.stringify(record(study)))
    assert.equal(saved.change.ease, null)
    assert.deepEqual(saved.before, study.before)
    assert.deepEqual(saved.after, study.after)
  }
})

test('each condition describes one change and the export retains the study context', () => {
  const baseline = { stiffness: 180, mass: 1, damping: 8, radiusScale: 1 }
  for (const condition of ['damping', 'size'] as const) {
    const study = fixture(condition)
    const saved = record(study)
    assert.deepEqual(saved.conditions.before, baseline)
    assert.deepEqual(saved.conditions.after, {
      ...baseline,
      ...(condition === 'damping' ? { damping: 18 } : { radiusScale: 1.4 }),
    })
    assert.match(changes[condition].setting, condition === 'damping' ? /8.*18/ : /radius.*40%/i)
    assert.equal(saved.source, 'Simulator')
    assert.match(saved.order, /before.*after/i)
    assert.deepEqual(saved.setup, study.setup)
    assert.deepEqual(saved.board, study.board)
    assert.equal(saved.practiced, true)
    assert.deepEqual(saved.before, study.before)
    assert.deepEqual(saved.after, study.after)
    assert.deepEqual(saved.change, differences(study))
    assert.match(saved.permission, /local/i)
  }
})
