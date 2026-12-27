import assert from 'node:assert/strict'
import test from 'node:test'
import {
  Calibration,
  calibrationCue,
  calibrationLength,
  indices,
  Instrument,
  practiceRow,
  thresholds,
  voices,
} from '../src/live/instrument'
import { Capture, duration, playedNotes, score, type Setup } from '../src/live/take'
import { Predictor, readModel } from '../src/live/model'
import { midiFile } from '../src/live/audio'
import { LiveSession } from '../src/live/Session'
import { MidiOutput } from '../src/live/midi'

const base: Setup = {
  source: 'Ganglion',
  board_id: 1,
  scripted: false,
  mode: 'free',
  notch_hz: 60,
  settings: voices(false),
  mapper: 'rms',
}
test('MIDI is opt-in, sends each gate once, releases old pitches and aborts pending access', async () => {
  const messages: number[][] = []
  let calls = 0
  const out = {
    id: 'test-bus',
    state: 'connected',
    open: async () => {},
    close: async () => {},
    send: (data: number[]) => messages.push(data),
  }
  const access = { outputs: new Map([[out.id, out]]) } as unknown as MIDIAccess
  const port = new MidiOutput(
    () => {},
    async () => {
      calls++
      return access
    },
  )
  const notes = voices(true)
  port.play(15, notes)
  assert.equal(calls, 0)
  const early = port.list()
  port.close()
  await early
  assert.equal(port.configured, false)
  await port.list()
  port.play(15, notes)
  assert.equal(messages.length, 0)
  await port.choose('test-bus')
  port.play(15, notes)
  port.play(15, notes)
  assert.deepEqual(messages, [
    [144, 60, 84],
    [145, 64, 84],
    [146, 67, 84],
    [147, 72, 84],
  ])
  notes[0].midi = 80
  port.play(5, notes)
  port.close()
  assert.deepEqual(messages.slice(4), [
    [129, 64, 0],
    [131, 72, 0],
    [128, 60, 0],
    [130, 67, 0],
  ])
  assert.equal(port.active, false)
})
function sample(n: number) {
  return {
    t_ms: 400 + n * 5,
    received_ms: 123.45 + 20 * Math.floor(n / 4),
    board_id: 1 as const,
    packet: Math.floor(n / 2) % 100,
    brainflow_ms: 1001.13 + 10 * Math.floor(n / 2),
    ch: practiceRow(n, n % 16),
  }
}
test('calibration separates the four gestures and suppresses weak, flat and overlapping leads', () => {
  const c = new Calibration()
  let profiles
  for (let n = 0; n < calibrationLength; n++) {
    const { channel } = calibrationCue(n)
    profiles = c.add([
      channel === 0 ? 56 : 2,
      channel === 1 ? 5 : 4,
      0,
      channel === 3 || channel === 2 ? 35 : 3,
    ])
  }
  assert.deepEqual(
    profiles?.map((p) => p.status),
    ['ready', 'weak', 'flat', 'overlap'],
  )
  for (const i of indices) {
    const v = { ...voices(false)[i], profile: profiles![i] }
    const gate = thresholds(v)
    if (i === 0) assert.ok(gate && gate.on > gate.off && gate.off > 2)
    else assert.equal(gate, null)
  }
})
test('both notch settings calibrate noisy input, sustain any subset and require a release', () => {
  for (const notch of [50, 60] as const) {
    const v = voices(false),
      ins = new Instrument(notch),
      c = new Calibration()
    let profiles
    for (let n = 0; n < calibrationLength; n++) {
      const { channel } = calibrationCue(n)
      ins.step(practiceRow(n, channel < 0 ? 0 : 1 << channel), v, false)
      profiles = c.add(ins.levels)
      assert.equal(ins.mask, 0)
    }
    assert.ok(profiles?.every((p) => p.status === 'ready'))
    v.forEach((voice, i) => (voice.profile = profiles![i]))
    let sampleIndex = calibrationLength
    function run(mask: number, n = 140) {
      for (let i = 0; i < n; i++) ins.step(practiceRow(sampleIndex++, mask), v)
      return ins.mask
    }
    for (let mask = 0; mask <= 15; mask++) assert.equal(run(mask), mask)
    ins.disarm()
    assert.equal(run(15), 0)
    assert.equal(run(0), 0)
    v[2].muted = true
    assert.equal(run(15), 11)
    assert.equal(run(0), 0)
    for (let i = 0; i < 120; i++) ins.step([0, 0, 0, 0], v)
    assert.deepEqual(ins.flat, [true, true, true, true])
    assert.equal(ins.mask, 0)
  }
})
test('a take snapshots settings, preserves all raw voltages, clocks and paired packet IDs', async () => {
  const setup = structuredClone(base)
  const cap = new Capture(setup, 'one')
  setup.settings[0].midi = 80
  const first = sample(0)
  for (let i = 0; i < 240; i++)
    cap.append(i ? sample(i) : first, i < 10 ? 0 : i < 100 ? 15 : i < 150 ? 1 : 0)
  first.ch[0] = 1e6
  const take = cap.finish()
  assert.equal(take.settings[0].midi, 60)
  for (const [n, frame] of take.samples.entries()) {
    const row = sample(n)
    assert.equal(frame.t_ms, n * 5)
    assert.equal(frame.received_ms, 20 * Math.floor(n / 4))
    assert.equal(frame.brainflow_ms, row.brainflow_ms)
    assert.equal(frame.packet, row.packet)
    assert.deepEqual(frame.ch, row.ch)
  }
  assert.deepEqual(
    playedNotes(take).map(({ channel, midi, start, end }) => [channel, midi, start, end]),
    [
      [1, 60, 10, 150],
      [2, 64, 10, 100],
      [3, 67, 10, 100],
      [4, 72, 10, 100],
    ],
  )
  const midi = new Uint8Array(await midiFile(take).arrayBuffer())
  assert.equal(new TextDecoder().decode(midi.slice(0, 4)), 'MThd')
  assert.equal(new DataView(midi.buffer).getUint32(18), midi.byteLength - 22)
  for (const i of indices) {
    assert.ok(midi.includes(0x90 + i))
    assert.ok(midi.includes(0x80 + i))
  }
})
test('no source splicing or missing time, interrupted prefix is retained', () => {
  assert.throws(() => new Capture({ ...base, scripted: true }, 'x'))
  assert.throws(() => new Capture({ ...base, source: 'Practice' }, 'x'))
  const cap = new Capture(base, 'x')
  cap.append(sample(0), 0)
  assert.throws(() => cap.append(sample(2), 3))
  assert.throws(() => cap.append({ ...sample(1), board_id: 46 }, 3))
  assert.throws(() => cap.append({ ...sample(1), packet: undefined }, 3))
  const partial = cap.finish('Signal dropped')
  assert.equal(partial.status, 'interrupted')
  assert.equal(partial.samples.length, 1)
  assert.equal(partial.source, 'Ganglion')
})
test('exact cue boundaries and rest labels are independent of voice decisions', () => {
  assert.equal(duration('free'), 60000)
  for (const mode of ['solo', 'chords'] as const) {
    const cap = new Capture({ ...base, mode }, 'test')
    const n = mode === 'solo' ? 9600 : 14400
    for (let i = 0; i < n; i++) {
      const done = cap.append(sample(i), 0)
      cap.present(sample(i).received_ms + 10)
      assert.equal(done, i === n - 1)
    }
    const take = cap.finish()
    assert.equal(take.status, 'complete')
    assert.equal(take.cues.length, n / 400)
    assert.equal(playedNotes(take).length, 0)
    for (const [i, c] of take.cues.entries()) {
      assert.equal(c.start, i * 400)
      assert.equal(c.end, (i + 1) * 400)
      assert.equal(c.presented_ms, c.start * 5 + 10)
      assert.equal(c.target_mask === 0, i % 2 === 0)
      if (i % 2) assert.equal(c.trial, take.cues[i - 1].trial)
    }
    for (let i = 1; i <= 3; i++) {
      const masks = score(mode)
        .filter((c) => c.round === i)
        .map((c) => c.target_mask)
      for (const mask of [0, 1, 2, 4, 8]) assert.ok(masks.includes(mask))
    }
  }
})
const numeric = {
  schema: 'telepathy-voice-model/1',
  source: 'Practice',
  channels: ['CH1', 'CH2', 'CH3', 'CH4'],
  notch_hz: 60,
  window_samples: 100,
  sample_rate_hz: 200,
  slope: [3, 3, 3, 3],
  bias: [-2, -2, -2, -2],
  scale: [1, 1, 1, 1],
  center: [1.7, 1.7, 1.7, 1.7],
}
test('portable numeric model rejects incompatible input and predicts each rolling half second', () => {
  const json = JSON.stringify(numeric)
  const predictor = new Predictor(readModel(json, 'Practice', 60))
  assert.throws(() => readModel(json, 'Ganglion', 60))
  assert.throws(() => readModel(json, 'Practice', 50))
  for (const change of [
    { window_samples: 50 },
    { slope: [1, 1, -1, 2] },
    { bias: [0, 0, 0] },
    { scale: [1, 0, 1, 1] },
    { channels: [] },
  ])
    assert.throws(() => readModel(JSON.stringify({ ...numeric, ...change }), 'Practice', 60))
  const ins = new Instrument()
  ins.predictor = predictor
  const settings = voices(true)
  for (let n = 0; n < 800; n++) {
    const held = n < 150 ? 0 : n < 350 ? 5 : n < 550 ? 15 : 0
    ins.step(practiceRow(n, held), settings)
    if (n === 98) assert.ok(!predictor.ready)
    if (n === 149 || n === 349 || n === 549 || n === 799) assert.equal(ins.mask, held)
  }
  ins.disarm()
  assert.ok(!predictor.ready)
})
test('practice cannot replace a board, record before consent, or resume into an interrupted take', () => {
  const s = new LiveSession(() => {}, 'Ganglion')
  s.down(0)
  s.tick(100)
  s.record()
  assert.equal(s.held, 0)
  assert.equal(s.count, 0)
  assert.ok(!s.recording)
  s.switchSource('Practice')
  s.tick(100)
  s.mode = 'solo'
  s.record()
  s.tick(150)
  s.switchSource('Ganglion')
  assert.equal(s.source, 'Practice')
  s.tick(800)
  assert.equal(s.result?.status, 'interrupted')
  s.record()
  assert.ok(!s.recording)
  assert.equal(s.result?.samples.length, 10)
  assert.equal(s.result?.samples[0].packet, undefined)
  assert.equal(s.result?.source, 'Practice')
  assert.ok(s.unsaved)
})
