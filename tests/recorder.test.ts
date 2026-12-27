import assert from 'node:assert/strict'
import test from 'node:test'
import { VerifiedStream } from '../src/recorder/bridge'
import { readSummary, readRecording, reportData } from '../src/recorder/files'
import { example, simulatedFrame } from '../src/recorder/practice'
import {
  compare,
  expectedFrames,
  measure,
  protocol as p,
  emptyRound,
  replayThreshold,
  Segment,
} from '../src/recorder/protocol'
import { Session } from '../src/recorder/Session'

test('replaying an identical gesture at another threshold isolates the detector without mutating the original', () => {
  const segment = new Segment('music', 'before', { channel: 2, notch: 60 }, 40)
  assert.throws(() => replayThreshold(segment, 15))
  while (!segment.complete) {
    const t = segment.elapsed
    segment.push(simulatedFrame(segment.frames.length, 2, t >= 100 && t < 380 ? 36 : 0))
  }
  const replay = replayThreshold(segment, 15)
  assert.equal(replay.pulses.length, 1)
  assert.deepEqual(
    replay.frames.map((s) => s.rms_uv),
    segment.frames.map((s) => s.rms_uv),
  )
  assert.equal(segment.pulses.length, 0)
  assert.equal(
    segment.frames.some((s) => s.pulse),
    false,
  )
  assert.equal(segment.thresholdUv, 40)
})

function wire(i: number) {
  return {
    ch: [1, 2, 3, 4],
    t_ms: i * 5,
    board_id: 46,
    hz: 200,
    packet: i % 256,
    brainflow_ms: 1700 + 5 * i,
    board: 'Ganglion',
    commit_pulse: true,
  }
}
test('a recorder accepts four raw channels in batches without trusting incoming switch flags', () => {
  const w = new VerifiedStream()
  for (let i = 0; i < 200; i += 4) {
    const rows = w.receive(JSON.stringify([wire(i), wire(i + 1), wire(i + 2), wire(i + 3)]), 18 + i * 5)
    assert.equal(rows.length, 4)
    assert.deepEqual(rows[1], {
      ch: [1, 2, 3, 4],
      board_id: 46,
      t_ms: 5 * (i + 1),
      received_ms: i * 5,
      packet: i + 1,
      brainflow_ms: 1700 + 5 * (i + 1),
    })
  }
  assert.equal(w.ready, true)
  assert.equal(w.hz, 204)
})
test('two samples in a Ganglion packet and both firmware rollovers preserve continuity', () => {
  for (const series of [
    [98, 98, 99, 99, 0, 0, 1, 1],
    [199, 199, 100, 100, 101],
    [100, 100, 0, 1, 1],
    [200, 200, 0, 101, 101],
  ]) {
    const w = new VerifiedStream()
    series.forEach((packet, i) =>
      w.receive(JSON.stringify([{ ...wire(i), packet, brainflow_ms: 0 }]), i * 5),
    )
  }
  const w = new VerifiedStream()
  for (const i of [0, 1]) w.receive(JSON.stringify([{ ...wire(i), packet: 11 }]), i * 5)
  assert.throws(() => w.receive(JSON.stringify([{ ...wire(2), packet: 11 }]), 10))
})
test('a hardware recording will not splice streams, accept synthetic data or interpolate a gap', () => {
  for (const bad of [
    null,
    {},
    [],
    [wire(0)],
    [wire(2)],
    [{ ...wire(1), board_id: 1 }],
    [{ ...wire(1), board: 'Synthetic' }],
    [{ ...wire(1), board: 'Unknown' }],
    [{ ...wire(1), ch: [0, 1] }],
    [{ ...wire(1), ch: [0, 1, 2, 1e20] }],
    [{ ...wire(1), packet_dropped: true }],
    [{ ...wire(1), hz: 250 }],
    [{ ...wire(1), brainflow_ms: 999 }],
    [{ ...wire(1), packet: 3 }],
    [{ ...wire(1), packet: undefined }],
    [{ ...wire(1), board_id: undefined }],
  ]) {
    const w = new VerifiedStream()
    w.receive(JSON.stringify([wire(0)]), 0)
    assert.throws(() => w.receive(JSON.stringify(bad), 5))
  }
  const w = new VerifiedStream()
  w.receive(JSON.stringify([wire(0)]), 0)
  assert.throws(() => w.receive(JSON.stringify([wire(1)]), 800))
  assert.throws(() => w.receive('not JSON', 805))
  const fast = new VerifiedStream()
  assert.throws(() => {
    for (let i = 0; i < 200; i++) fast.receive(JSON.stringify([wire(i)]), i)
  })
})
test('cue scoring separates hit, missed, duplicate and rest events with defined boundary rules', () => {
  const r = measure({
    ...emptyRound(),
    targetPulseMs: [0, 500, 1600, 3200],
    musicPulseMs: [0, 350, 800, 12795],
  })
  assert.equal(r.hits, 2)
  assert.equal(r.misses, 4)
  assert.equal(r.extras, 2)
  assert.equal(r.medianMs, 0)
  assert.equal(r.correct, 2)
  assert.equal(r.accuracy, 25)
  assert.equal(r.notes, 3)
  assert.equal(r.repeats, 1)
  assert.equal(r.bars, 2)
  assert.equal(r.unique, 3)
  assert.equal(r.fatigueChange, null)
  assert.equal(measure(emptyRound()).medianMs, null)
})
test('matched rounds retain all samples, reject weak calibration and compare optional ratings', () => {
  const s = new Session('Practice', { channel: 3, notch: 50 })
  let index = 0
  const feed = (signal: (ms: number) => number) => {
    while (s.active) {
      s.push(simulatedFrame(index++, 3, signal(s.active.elapsed)))
    }
  }
  function round() {
    feed((t) =>
      t >= 0 && p.targets[Math.floor(t / p.targetMs)] && t % p.targetMs > 200 && t % p.targetMs < 550
        ? 86
        : 0,
    )
    assert.equal(s.screen, 'musicIntro')
    s.advance()
    feed((t) => (t >= 0 && t % p.slotMs > 220 && t % p.slotMs < 460 ? 82 : 0))
    assert.equal(s.screen, 'rate')
  }
  s.advance(0)
  round()
  s.advance(4)
  assert.equal(s.summary, null)
  assert.equal(s.screen, 'calibrate')
  s.advance()
  feed(() => 0)
  assert.equal(s.screen, 'calibrate')
  assert.equal(s.rejected.length, 1)
  assert.equal(s.segments.length, 2)
  s.advance()
  feed((t) => (t >= 5000 ? 80 : 0))
  assert.equal(s.screen, 'brief')
  assert.equal(s.condition, 'after')
  assert.ok(s.threshold > 20 && s.threshold < 40)
  s.advance(2)
  round()
  s.advance(3)
  const summary = s.summary!
  const m = compare(summary)
  assert.equal(m.before.accuracy, 100)
  assert.equal(m.after.accuracy, 100)
  assert.equal(m.before.notes, 16)
  assert.equal(m.after.notes, 16)
  assert.equal(m.delta.fatigueChange, -3)
  assert.equal(m.delta.fatigueEnd, -1)
  const log = s.recording()
  assert.equal(log.complete, true)
  assert.equal(log.segments.length, 5)
  for (const segment of log.segments) assert.equal(segment.frames.length, expectedFrames(segment.task))
  assert.equal(log.segments.flatMap((seg) => seg.frames).length, 14240)
  assert.deepEqual(readSummary(JSON.parse(JSON.stringify(log))), summary)
  const replay = readRecording(JSON.parse(JSON.stringify(log)))
  assert.deepEqual(replay.summary, summary)
  assert.equal(replay.segments!.length, 5)
  assert.deepEqual(replay.segments![1].pulses, summary.before.musicPulseMs)
  // Supplied labels and computed RMS values cannot override the raw inputs.
  const modified = structuredClone(log)
  modified.segments[0].frames[0].rms_uv = 54321
  assert.notEqual(readRecording(modified).segments![0].frames[0].rms_uv, 54321)
  modified.summary!.after.targetPulseMs.pop()
  assert.throws(() => readRecording(modified))
  const missing = structuredClone(log)
  missing.segments[1].frames.pop()
  assert.throws(() => readRecording(missing))
  const wrong = structuredClone(log)
  wrong.segments[2].frames.forEach((f) => (f.ch[2] = 0))
  assert.throws(() => readRecording(wrong))
  const mislabeled = structuredClone(log)
  mislabeled.source = 'Ganglion'
  mislabeled.summary!.source = 'Ganglion'
  assert.throws(() => readRecording(mislabeled))
})
test('partial sessions cannot generate a paired result or be imported as complete', () => {
  const s = new Session('Ganglion', { channel: 1, notch: 60 })
  assert.throws(() => s.advance(11))
  s.advance(null)
  s.push(simulatedFrame(0, 1, 0))
  s.interrupt('Signal lost')
  s.advance()
  assert.equal(s.screen, 'interrupted')
  assert.equal(s.summary, null)
  assert.equal(s.recording().segments[0].frames.length, 1)
  assert.throws(() => readSummary(s.recording()))
})
test('demonstration outcomes are calculated, marked simulated and never impute fatigue', () => {
  const a = example()
  const report = reportData(a)
  assert.equal(a.source, 'Example')
  assert.equal(report.metrics.before.correct, 5)
  assert.equal(report.metrics.after.correct, 6)
  assert.equal(report.metrics.after.extras, 1)
  assert.equal(report.metrics.delta.notes, 3)
  assert.equal(report.metrics.delta.fatigueChange, null)
  assert.deepEqual(readSummary({ ...report, metrics: { injected: true } }), a)
  for (const wrong of [
    { ...a, source: 'Raw' },
    { ...a, settings: { channel: 5, notch: 60 } },
    { ...a, before: { ...a.before, fatigueEnd: 9 } },
    { ...a, version: 'unknown' },
    { ...a, before: { ...a.before, targetPulseMs: [0, 5] } },
    { ...a, after: { ...a.after, musicPulseMs: [12800] } },
    { ...a, calibration: { restUv: 4, activeUv: 3 } },
  ])
    assert.throws(() => readSummary(wrong))
})
