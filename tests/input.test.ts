import test from 'node:test'
import assert from 'node:assert/strict'
import { ConstraintSim, Clock200, Playback } from '../src/adapters/SignalAdapter'
test('200 Hz independent of display', () => {
  const c = new Clock200(),
    times: number[] = []
  for (let i = 0; i <= 60; i++) c.advance((i * 1000) / 60, (t) => times.push(t))
  assert.equal(times.length, 201)
  assert.equal(times[100] - times[0], 500)
})
test('commit delayed exactly once and packet loss cannot repeat it', () => {
  const s = new ConstraintSim(() => 0.5)
  s.settings.latency = 45
  s.pulse = 'commit'
  for (let i = 0; i < 45; i += 5) assert.equal(s.sample(i).commit_pulse, false)
  assert.equal(s.sample(45).commit_pulse, true)
  s.settings.drop = 100
  for (let i = 50; i <= 100; i += 5) assert.equal(s.sample(i).commit_pulse, false)
  assert.equal(s.sample(105).packet_dropped, true)
})
test('playback validates and loops four channels', () => {
  const p = new Playback()
  const f = p.sample(0)
  assert.throws(() => new Playback([]))
  assert.equal(new Playback([f]).sample(25).t_ms, 25)
  assert.equal(f.ch.length, 4)
})

test('playback rejects malformed controls and strips unrelated metadata', () => {
  const frame = new Playback().sample(50)
  for (const invalid of [
    { x: -0.1 },
    { y: 1.2 },
    { ch: [1, 2, 3, Infinity] },
    { confidence: null },
    { latencyMs: 'slow' },
    { noiseLevel: -1 },
    { packet_dropped: 0 },
    { trigger_state: 'invalid' },
    { commit_pulse: 'false' },
  ]) {
    assert.throws(() => new Playback([frame, { ...frame, ...invalid }]))
  }
  const replay = new Playback([{ ...frame, extra: 'private' }])
  assert.deepEqual(replay.sample(50), frame)
})
