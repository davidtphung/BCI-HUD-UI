import assert from 'node:assert/strict'
import test from 'node:test'
import { ContactCheck, checkSamples, phaseSamples } from '../src/live/contact'
import { Instrument, practiceRow, voices } from '../src/live/instrument'

function normal(check: ContactCheck) {
  const rms = [2, 2, 2, 2]
  if (check.phase === 'hold') rms[check.channel] = 40
  return rms
}

test('four sample-clock checks prompt rest, hold and release and supply working gates', () => {
  for (const line of [50, 60] as const) {
    const c = new ContactCheck()
    const ins = new Instrument(line)
    const settings = voices(false)
    assert.equal(c.profiles, null)
    c.start()
    let n = 0
    for (let lead = 0; lead < 4; lead++) {
      for (const phase of ['rest', 'hold', 'release']) {
        for (let k = 0; k < 400; k++) {
          assert.equal(c.channel, lead)
          assert.equal(c.phase, phase)
          assert.equal(c.remaining, 400 - k)
          const mask = phase === 'hold' && k > 45 ? 1 << lead : 0
          assert.equal(ins.step(practiceRow(n++, mask), settings, false), 0)
          assert.equal(c.add(ins.levels, ins.flatMask), k === 399)
        }
      }
      assert.equal(c.results[lead]?.status, 'ready')
      assert.equal(c.complete, lead === 3)
      assert.equal(c.running, lead !== 3)
      if (lead < 3) assert.equal(c.profiles, null)
    }
    assert.equal(n, 4800)
    assert.equal(c.frames, 1200)
    assert.equal(c.remaining, 0)
    assert.equal(c.add([0, 0, 0, 0]), false)
    const profiles = c.profiles
    assert.ok(profiles)
    settings.forEach((voice, i) => (voice.profile = profiles[i]))
    ins.disarm()
    for (const mask of [0, 1, 2, 4, 8, 15, 0]) {
      for (let i = 0; i < 180; i++) ins.step(practiceRow(n++, mask), settings)
      assert.equal(ins.mask, mask)
    }
  }
})

test('settling and brief spikes cannot masquerade as a held gesture or prevent release', () => {
  const c = new ContactCheck()
  c.start()
  while (c.running) {
    const row = normal(c)
    if (c.channel === 1) row[1] = 2
    const offset = c.frames % phaseSamples
    if (offset < 100 || offset > 380 || offset === 220) row.fill(1000)
    c.add(row)
  }
  assert.deepEqual(
    c.results.map((r) => r?.status),
    ['ready', 'weak', 'ready', 'ready'],
  )
  assert.equal(c.profiles, null)
  assert.equal(c.results[1]?.active_uv, 2)
  assert.equal(c.results[3]?.release_uv, 2)
})

test('flat raw leads, quiet traces, weak rise and incomplete release block handoff', () => {
  const c = new ContactCheck()
  c.start()
  while (c.running) {
    const row = normal(c)
    row[0] = 0
    row[1] = c.phase === 'hold' ? 5 : 4
    if (c.channel === 2 && c.phase === 'release') row[2] = 16
    c.add(row, 8)
  }
  assert.deepEqual(
    c.results.map((r) => r?.status),
    ['flat', 'weak', 'release', 'flat'],
  )
  assert.equal(c.complete, true)
  assert.equal(c.ready, false)
  assert.equal(c.profiles, null)
})

test('a later cross-response updates earlier results and retesting one gesture replaces its spill', () => {
  const c = new ContactCheck()
  c.start()
  while (c.running) {
    const row = normal(c)
    if (c.channel === 3 && c.phase === 'hold') row[0] = 38
    c.add(row)
  }
  assert.equal(c.results[0]?.status, 'overlap')
  assert.equal(c.results[0]?.overlapChannel, 3)
  assert.equal(c.results[0]?.spill_uv, 38)
  assert.equal(c.ready, false)
  c.start(3)
  assert.equal(c.complete, false)
  for (let n = 0; n < checkSamples; n++) c.add(normal(c))
  assert.equal(c.running, false)
  assert.ok(c.ready)
  assert.equal(c.profiles?.[0].spill_uv, 2)
  assert.equal(c.results[0]?.overlapChannel, null)
  c.start(2)
  for (let n = 0; n < checkSamples - 1; n++) c.add(normal(c))
  c.stop()
  assert.equal(c.results[2], null)
  assert.equal(c.profiles, null)
  assert.equal(c.results.filter(Boolean).length, 3)
  c.reset()
  assert.deepEqual(c.results, [null, null, null, null])
  assert.equal(c.channel, 0)
  assert.equal(c.frames, 0)
})

test('previously verified leads that go flat during a later check require a fresh pass', () => {
  const c = new ContactCheck()
  c.start()
  while (c.running) c.add(normal(c), c.channel === 2 ? 1 : 0)
  assert.equal(c.results[0]?.status, 'flat')
  assert.equal(c.ready, false)
  c.start(0)
  while (c.running) c.add(normal(c))
  assert.equal(c.ready, true)
  c.start()
  assert.deepEqual(c.results, [null, null, null, null])
  assert.equal(c.profiles, null)
})

test('a malformed RMS vector cannot produce a passing profile', () => {
  const c = new ContactCheck()
  for (const row of [
    [1, 2, 3],
    [1, -1, 0, 1],
    [NaN, 2, 2, 4],
    [2, 3, 4, Infinity],
  ]) {
    c.start(0)
    while (c.running) c.add(c.frames === 250 ? row : normal(c))
    assert.equal(c.results[0]?.status, 'invalid')
    assert.equal(c.profiles, null)
  }
  assert.throws(() => c.start(4), RangeError)
  assert.throws(() => c.start(-1), RangeError)
  assert.throws(() => c.start(0.5), RangeError)
})
