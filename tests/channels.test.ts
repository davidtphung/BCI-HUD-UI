import test from 'node:test'
import assert from 'node:assert/strict'
import { channelNumbers, recorderSettings } from '../src/recorder/Rehearsal'
import { makeTrace, cases, windowSignals, type Scenario } from '../src/channels/model'
import { guiText } from '../src/datasets/openbci'
import { readGui } from '../src/channels/readGui'
import { routingSweep } from '../src/channels/sweep'
import { batchSizes, sampleCounts, firstLabels } from '../src/channels/batch'
import { audioRate, levels, renderNotes } from '../src/channels/notes'

test('sonification follows the active lead, including a misrouted or silent input', () => {
  for (const channel of channelNumbers) {
    const read = (name: Scenario) =>
      windowSignals(makeTrace({ channel, notch: 60 }, name).frames, 60).raw
    const trace = read('clean')
    const out = renderNotes(trace, (channel - 1) * 6)
    assert.equal(out.length, 6 * audioRate)
    assert.ok(!out.subarray(0, 2 * audioRate).some(Boolean))
    assert.ok(!out.subarray(5 * audioRate).some(Boolean))
    assert.ok(out.every((v) => Math.abs(v) < 0.25))
    const tone = out.subarray(2.5 * audioRate, 3.5 * audioRate)
    let cycles = 0
    for (let i = 1; i < tone.length; i++) if (tone[i - 1] <= 0 && tone[i] > 0) cycles++
    assert.ok(Math.abs(cycles - [261.63, 329.63, 392, 523.25][channel - 1]) < 1)
    assert.equal(levels(trace[channel - 1]).findIndex(Boolean), 21)
    assert.equal(
      read('swapped').findIndex((v) => levels(v).some(Boolean)),
      channel % 4,
    )
    assert.ok(!renderNotes(read('flat')).some(Boolean))
  }
})

test('each interactive batch matches the 16 reference tensors from PyTorch', () => {
  assert.deepEqual(
    sampleCounts.map((width) =>
      batchSizes.map((count) => firstLabels(width, count).filter(Boolean).length),
    ),
    [
      [2, 4, 4, 4],
      [2, 2, 2, 6],
      [1, 1, 3, 6],
      [0, 0, 0, 0],
    ],
  )
})

test('all 48 combinations preserve 1,200 frames and distinguish adjacent response, mains, flat and swapped leads', () => {
  for (const channel of channelNumbers) {
    for (const notch of [50, 60] as const) {
      for (const name of Object.keys(cases) as Scenario[]) {
        const { frames, result } = makeTrace({ channel, notch }, name)
        const traces = windowSignals(frames, notch)
        assert.equal(frames.length, 1200)
        assert.equal(frames[1199].t_ms, 5995)
        assert.ok(traces.raw.every((x) => x.length === 1200))
        assert.ok(traces.rms.every((x) => x.every(Number.isFinite)))
        assert.equal(
          result.outcome,
          name === 'held' ? 'held' : name === 'flat' || name === 'swapped' ? 'weak' : 'released',
        )
        assert.equal(result.flat, name === 'flat')
        assert.equal(
          result.channels[channel % 4].outcome,
          name === 'adjacent' || name === 'swapped' ? 'released' : 'weak',
        )
        assert.deepEqual(result.levels, result.channels[channel - 1].levels)
        assert.ok(result.levels[0] < 5)
        if (name === 'mains') assert.ok(Math.max(...traces.raw[channel % 4]) > 50)
        if (name === 'clean') assert.ok(result.levels[1] > 40 && result.levels[2] < 5)
      }
    }
  }
})

test('only a channel number and a supported notch reach the recorder', () => {
  assert.deepEqual(recorderSettings('?channel=3&notch=50&calibration=0&connect=true&threshold=1'), {
    channel: 3,
    notch: 50,
  })
  for (const s of [
    '',
    '?channel=NaN&notch=51',
    '?channel=5&notch=5e1',
    '?channel=0&notch=0',
    '?channel=-1',
  ]) {
    assert.deepEqual(recorderSettings(s), { channel: 1, notch: 60 })
  }
})

test('the four-route GUI playback preserves cue markers and full isolated holds at both frequencies', () => {
  for (const notch of [50, 60] as const) {
    const { txt, csv } = routingSweep(notch)
    const trace = readGui(txt)
    assert.equal(trace.frames.length, 4800)
    assert.equal(trace.warnings.length, 0)
    assert.deepEqual(
      trace.markers,
      channelNumbers.map((value) => ({ sample: (value - 1) * 1200 + 400, value })),
    )
    const events = csv.trim().split('\n')
    assert.equal(events.length, 13)
    for (const n of channelNumbers) {
      const base = (n - 1) * 1200
      const rows = trace.frames.slice(base, base + 1200)
      assert.deepEqual(
        rows.map((f) => f.ch),
        makeTrace({ notch, channel: n }, 'clean').frames.map((f) => f.ch),
      )
      assert.equal(
        events[(n - 1) * 3 + 2],
        [1, n, n - 1, 'Hold', base * 5 + 2000, base * 5 + 4000, n].join(','),
      )
    }
  }
})

const frames = makeTrace({ channel: 2, notch: 50 }, 'adjacent').frames
const sample = guiText(frames, 'test')
test('synthetic GUI file round-trips all channels with a 200 Hz UTC clock and the correct BrainFlow layout', () => {
  const rows = sample.trim().split('\n')
  assert.equal(rows[3], '%Board = OpenBCI_GUI$BoardBrainFlowSynthetic')
  assert.match(rows[4], /^%SIMULATED /)
  assert.equal(rows.length, 1206)
  for (const [i, line] of rows.slice(6).entries()) {
    const columns = line.split(', ')
    assert.equal(columns.length, 33)
    assert.equal(Number(columns[0]), i % 256)
    assert.equal(Number(columns[30]), 946684800 + i / 200)
    assert.equal(
      columns[32],
      new Date(Date.UTC(2000, 0, 1) + 5 * i).toISOString().slice(0, -1).replace('T', ' '),
    )
  }
  const trace = readGui('\uFEFF' + sample.replaceAll('\n', '\r\n'))
  assert.ok(trace.synthetic)
  assert.deepEqual(
    trace.frames,
    frames.map((f) => ({ ch: f.ch })),
  )
  assert.deepEqual(trace.warnings, [])
  assert.throws(() => guiText([], 'bad'))
  assert.throws(() => guiText(frames, 'bad\n%Board='))
  assert.throws(() => guiText([{ ch: [1, 2, 3, NaN] }], 'test'))
})

// Generated in memory. Never send Ganglion-shaped file fixtures to the recorder.
function fixture(name: string) {
  const names = [
    'Sample Index',
    ...channelNumbers.map((n) => 'EXG Channel ' + (n - 1)),
    'Accel Channel 0',
    'Accel Channel 1',
    'Accel Channel 2',
    ...Array(5).fill('Other'),
    'Timestamp',
    'Marker Channel',
    'Timestamp (Formatted)',
  ]
  const rows = [
    '%OpenBCI Raw EXG Data',
    '%Number of channels = 4',
    '%Sample Rate = 200 Hz',
    '%Board = OpenBCI_GUI$' + name,
    '%TEST ONLY',
    names.join(', '),
  ]
  frames.forEach(({ ch }, i) =>
    rows.push(
      [
        Math.floor(i / 2) % 100,
        ...ch,
        ...Array(8).fill(0),
        1755550000 + Math.floor(i / 2) * 0.01,
        0,
        '00:00:00.000',
      ].join(', '),
    ),
  )
  return rows.join('\n')
}
test('both GUI Ganglion board types keep paired packets and report discontinuities without filling them', () => {
  for (const board of ['BoardGanglionBLE', 'BoardGanglionNative']) {
    const text = fixture(board)
    const data = readGui(text)
    assert.equal(data.board, board)
    assert.equal(data.synthetic, false)
    assert.deepEqual(data.warnings, [])
    assert.deepEqual(
      data.frames,
      frames.map(({ ch }) => ({ ch })),
    )
    const lines = text.split('\n')
    lines[11] = lines[10].replace(/^2, /, '5, ')
    const altered = readGui(lines.join('\n'))
    assert.deepEqual(altered.warnings, [5, 6])
    assert.equal(altered.frames.length, 1200)
  }
})
test('GUI preview rejects malformed files, a Cyton sample, bad columns, extra fields and nonfinite values', () => {
  for (const invalid of [
    '',
    sample.replace('200 Hz', '250 Hz'),
    sample.replace('EXG Channel 0', 'EXG Channel 1'),
    sample.replace('BoardBrainFlowSynthetic', 'BoardCytonSerial'),
    sample.replace('%SIMULATED', '%Board = fake\n%SIMULATED'),
    sample.replace('Marker Channel', 'Timestamp'),
    sample.split('\n').slice(0, 1205).join('\n'),
    sample.replace('946684800.000', 'NaN'),
    sample.replace('946684800.000', ''),
    sample.replace('946684800.000', '3, 4'),
    sample.replace('946684800.000', '0x33'),
    sample.replace('946684800.000', '1e999'),
    sample.replace('946684800.000', '-1'),
  ]) {
    assert.throws(() => readGui(invalid))
  }
})
