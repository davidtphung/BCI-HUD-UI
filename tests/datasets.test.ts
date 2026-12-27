import test from 'node:test'
import assert from 'node:assert/strict'
import { Playback } from '../src/adapters/SignalAdapter'
import { GanglionStream } from '../src/adapters/GanglionStream'
import { presets, simulate } from '../src/datasets/model'
import { recording, playback, samplesCsv, labelsCsv, wireLines } from '../src/datasets/formats'
import { runChecks } from '../src/datasets/checks'
import { createScope } from '../src/datasets/scope'
import { readRecording } from '../src/recorder/files'
import { expectedFrames, measure, midpoint, replayThreshold, emptyRound } from '../src/recorder/protocol'

const outcomes = {
  quiet: [5, 8, 0, 0, 6, 10, 0, 0],
  clean: [8, 8, 0, 0, 10, 10, 0, 0],
  artifacts: [8, 6, 0, 2, 10, 12, 0, 0],
  mains: [5, 8, 0, 0, 6, 10, 0, 0],
  repeat: [5, 7, 1, 1, 6, 10, 1, 1],
}

for (const config of presets)
  test('Simulated ' + config.id + ' · paired input and detector output', () => {
    const data = simulate(config)
    const { before: a, after: b, delta } = data.metrics
    assert.deepEqual(
      [a.correct, b.correct, a.extras, b.extras, a.notes, b.notes, a.repeats, b.repeats],
      outcomes[config.id],
    )
    assert.equal(data.durationMs, 71200)
    assert.equal(data.summary.source, 'Example')
    assert.equal(delta.fatigueChange, null)
    assert.deepEqual(
      [a.fatigueStart, a.fatigueEnd, b.fatigueStart, b.fatigueEnd],
      [null, null, null, null],
    )
    let i = 0
    const detected: number[] = []
    for (const segment of data.segments) {
      assert.equal(segment.frames.length, expectedFrames(segment.task))
      for (const f of segment.frames) {
        assert.equal(f.t_ms, i++ * 5)
        assert.equal(f.received_ms, f.t_ms)
        assert.ok(f.ch.length === 4 && f.ch.every(Number.isFinite))
        assert.equal(f.board_id, undefined)
        if (f.pulse) detected.push(f.t_ms)
      }
    }
    assert.equal(i, 14240)
    assert.deepEqual(
      data.annotations.filter((e) => e.kind === 'pulse').map((e) => e.start_ms),
      detected,
    )
    assert.equal(data.annotations.filter((e) => e.kind === 'note').length, a.notes + b.notes)
    for (const n of [0, 1]) {
      const left = data.segments[n],
        right = data.segments[n + 3]
      assert.deepEqual(
        left.frames.map((f) => f.ch),
        right.frames.map((f) => f.ch),
      )
      assert.deepEqual(replayThreshold(left, midpoint(data.summary.calibration)).pulses, right.pulses)
      assert.equal(
        data.annotations.filter((e) => e.segment === n + 1 && e.kind === 'gesture').length,
        n === 0 ? 6 : 10,
      )
    }
    const imported = readRecording(JSON.parse(JSON.stringify(recording(data))))
    assert.deepEqual(imported.summary, data.summary)
    assert.deepEqual(
      imported.segments?.map((s) => s.pulses),
      data.segments.map((s) => s.pulses),
    )
    assert.ok(runChecks(data).every((c) => c.ok))
  })

test('The two JSON readers, frame CSV, event CSV and simulated bridge share one clock', () => {
  const data = simulate(presets[2])
  const stream = new GanglionStream()
  const packets = wireLines(data)
    .trim()
    .split('\n')
    .flatMap((row, i) => stream.receive(row, i * 20))
  assert.equal(stream.board, 'Synthetic')
  const csv = samplesCsv(data).trim().split('\n').slice(1)
  const labels = labelsCsv(data).trim().split('\n').slice(1)
  const rows = data.segments.flatMap((s) => s.frames)
  assert.deepEqual(
    labels.filter((row) => row.split(',')[6] === 'artifact').map((row) => Number(row.split(',')[4])),
    data.annotations.filter((e) => e.kind === 'artifact').map((e) => e.start_ms),
  )
  assert.equal(labels.length, data.annotations.length)
  assert.equal(csv.length, 14240)
  const play = new Playback(playback(data).runs[0].frames)
  const match = rows.every((r, i) => {
    const f = play.sample(i * 5)
    const cols = csv[i].split(',')
    return (
      f.source === 'Playback' &&
      f.commit_pulse === r.pulse &&
      f.trigger_state === (r.pulse ? 'commit' : null) &&
      Number(cols[2]) === r.t_ms &&
      r.t_ms === packets[i].t_ms &&
      Number(cols[14]) === Number(r.pulse) &&
      r.ch.every((v, j) => v === Number(cols[7 + j]) && v === f.ch[j] && v === packets[i].ch[j])
    )
  })
  assert.ok(match)
  assert.deepEqual(play.sample(71200).ch, rows[0].ch)
  assert.equal(samplesCsv(simulate(presets[2])), samplesCsv(data))
})

test('A simulated recording rejects missing samples, invented fatigue, source changes and broken timing', () => {
  const raw = recording(simulate(presets[0]))
  const check = (mutate: (copy: typeof raw) => void) => {
    const copy = structuredClone(raw)
    mutate(copy)
    assert.throws(() => readRecording(copy))
  }
  check((v) => {
    v.summary.before.fatigueEnd = 2
  })
  check((v) => {
    v.segments[2].frames.pop()
  })
  check((v) => {
    v.segments[4].frames[10].t_ms += 5
  })
  check((v) => {
    v.summary.after.targetPulseMs.pop()
  })
  check((v) => {
    v.segments[0].frames[0].board_id = 1
  })
  check((v) => {
    v.summary.source = 'Ganglion'
  })
  check((v) => {
    v.segments[2].frames.forEach((f) => f.ch.fill(0))
  })
  assert.throws(() => readRecording({ ...raw, simulated: false }))
  assert.throws(() =>
    readRecording({ ...raw, source: 'Ganglion', summary: { ...raw.summary, source: 'Ganglion' } }),
  )
  const score = measure({ ...emptyRound(), targetPulseMs: raw.summary.before.targetPulseMs })
  raw.metrics.before.correct = 0
  raw.segments[0].frames[1].rms_uv = 999
  const { summary, segments } = readRecording(raw)
  assert.equal(measure(summary.before).correct, score.correct)
  assert.notEqual(segments![0].frames[1].rms_uv, 999)
})

test('The player maps seek times, calibration states, notes and pulse lockout to sample indices', () => {
  const data = simulate(presets[4])
  const scope = createScope(data)
  assert.equal(scope.end, 14239)
  assert.deepEqual(
    scope.starts.map((i) => i * 5),
    [0, 14800, 29600, 41600, 56400],
  )
  assert.equal(scope.at(0).label, 'Lead-in')
  assert.equal(scope.at(400).label, 'Select 1/8')
  assert.equal(scope.at(31600 / 5).label, 'Rest')
  assert.equal(scope.at(36600 / 5).label, 'Hold')
  assert.equal(scope.at(scope.end).block, 4)
  for (const note of scope.score) assert.match(scope.at(note.start_ms / 5).state, /^Note /)
  const expected = data.annotations.filter((e) => e.kind === 'artifact' && e.segment === 1)
  const fires = scope.frames.filter((f) => f.pulse && f.t_ms < 14800)
  assert.deepEqual(
    expected.map((e) => fires.some((f) => f.t_ms >= e.start_ms && f.t_ms < e.end_ms)),
    [false, true],
  )
  for (const w of [250, 620]) {
    assert.equal(scope.span(w, 0).first, 0)
    const { first, size } = scope.span(w, scope.end)
    assert.equal(first + size, scope.end)
  }
})

test('Studio links can start only a named, bundled playback preset', async () => {
  const { studioSample } = await import('../src/datasets/studio')
  for (const hash of [
    '#dataset/unknown',
    '#dataset/quiet?source=Ganglion',
    '#dataset/../clean',
    '#dataset/https://example.test',
    '#camera',
    '#openbci',
  ])
    assert.equal(studioSample(hash), undefined)
  const sample = studioSample('#dataset/mains')!
  assert.equal(sample.notch, 50)
  assert.equal(sample.length, 14240)
  assert.equal(sample.adapter.sample(0).source, 'Playback')
})
