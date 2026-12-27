import assert from 'node:assert/strict'
import test, { type TestContext } from 'node:test'
import { GanglionStream, staleMs } from '../src/adapters/GanglionStream'
import { ConstraintSim, GanglionWS } from '../src/adapters/SignalAdapter'
import { Runtime } from '../src/engine/Runtime'

function sample(i: number) {
  return {
    board: 'Ganglion',
    board_id: 1,
    hz: 200,
    t_ms: i * 5,
    brainflow_ms: i * 5,
    packet: Math.floor(i / 2) % 100,
    ch: [i % 2 ? 2 : -2, 0, 0, 0],
  }
}

test('validates individual and batched samples, preserves legacy raw input and never trusts remote commands', () => {
  const current = new GanglionStream()
  const rows = current.receive(
    JSON.stringify([{ ...sample(0), commit_pulse: true, intent_energy: 1 }, sample(1)]),
    10,
  )
  assert.equal(current.board, 'Ganglion')
  assert.equal(current.id, 1)
  assert.equal(current.legacy, false)
  assert.deepEqual(rows[0].ch, sample(0).ch)
  assert.ok(!('commit_pulse' in rows[0]) && !('intent_energy' in rows[0]))
  const legacy = new GanglionStream()
  legacy.receive(JSON.stringify({ board: 'Ganglion', ch: [1, 2, 3, 4] }), 0)
  assert.equal(legacy.legacy, true)
  const unknown = new GanglionStream()
  unknown.receive(JSON.stringify({ ch: [1, 2, 3, 4] }), 0)
  assert.equal(unknown.board, 'Unknown')
  const synthetic = new GanglionStream()
  synthetic.receive(
    JSON.stringify(
      [0, 1, 2, 3].map((i) => ({ ...sample(i), packet: 2 * i, board: 'Synthetic', board_id: -1 })),
    ),
    0,
  )
  assert.equal(synthetic.board, 'Synthetic')
})

test('rejects invalid samples, metadata conflicts and partial batches', () => {
  for (const data of [
    null,
    '',
    '{}',
    '..',
    ' '.repeat(65537),
    '[]',
    JSON.stringify(Array(71).fill(sample(0))),
  ])
    assert.throws(() => new GanglionStream().receive(data, 0), /Invalid/)
  for (const fields of [
    { ch: [1, 2, 3] },
    { ch: [0, 1, null, 2] },
    { ch: [1, 1e11, 1, 1] },
    { board_id: 2 },
    { board: 'Synthetic' },
    { packet: -1 },
    { packet: 201 },
    { hz: 250 },
    { t_ms: 10.5 },
    { brainflow_ms: -1 },
    { packet_dropped: true },
  ]) {
    const input = JSON.stringify([sample(0), { ...sample(1), ...fields }])
    assert.throws(() => new GanglionStream().receive(input, 0), /Invalid/)
  }
  for (const fields of [
    { t_ms: 0 },
    { t_ms: 10 },
    { brainflow_ms: 351 },
    { board_id: 46 },
    { packet: undefined },
    { packet: 20 },
    { board: 'Synthetic', board_id: -1 },
    { hz: undefined },
  ])
    assert.throws(
      () => new GanglionStream().receive(JSON.stringify([sample(0), { ...sample(1), ...fields }]), 0),
      /gap|changed/,
    )
})

test('handles paired BrainFlow packets and firmware rollovers, rejects triple repeats and incorrect arrival rates', () => {
  for (const ids of [
    [99, 99, 0, 0, 1],
    [199, 199, 100, 100, 101],
    [100, 100, 1, 1, 2],
    [200, 200, 0, 101, 101],
  ])
    new GanglionStream().receive(JSON.stringify(ids.map((packet, i) => ({ ...sample(i), packet }))), 0)
  assert.throws(
    () =>
      new GanglionStream().receive(
        JSON.stringify([sample(0), sample(1), { ...sample(2), packet: 0 }]),
        0,
      ),
    /Packet/,
  )
  for (const cadence of [1, 10]) {
    const stream = new GanglionStream()
    assert.throws(() => {
      for (let i = 0; i < 200; i++) stream.receive(JSON.stringify(sample(i)), i * cadence)
    }, /rate/)
  }
})

class Peer {
  onmessage?: (event: { data: string }) => void
  onclose?: () => void
  closed = false
  send(row: unknown) {
    this.onmessage?.({ data: JSON.stringify(row) })
  }
  close() {
    this.closed = true
    this.onclose?.()
  }
}

// Resolve socket callbacks and both clocks deterministically, without a real bridge.
function harness(t: TestContext) {
  let now = 100,
    id = 0
  const peers: Peer[] = []
  const timers = new Map<number, { at: number; run: () => void }>()
  function advance(ms: number) {
    const end = now + ms
    for (;;) {
      const next = [...timers].sort((a, b) => a[1].at - b[1].at)[0]
      if (!next || next[1].at > end) break
      timers.delete(next[0])
      now = next[1].at
      next[1].run()
    }
    return (now = end)
  }
  function stub(key: string, value: unknown) {
    const original = Object.getOwnPropertyDescriptor(globalThis, key)
    Object.defineProperty(globalThis, key, { value, configurable: true })
    t.after(() => {
      if (original) Object.defineProperty(globalThis, key, original)
      else Reflect.deleteProperty(globalThis, key)
    })
  }
  stub('performance', { now: () => now })
  stub('window', {
    isSecureContext: true,
    setTimeout(run: () => void, delay: number) {
      timers.set(++id, { at: now + delay, run })
      return id
    },
    clearTimeout(n: number) {
      timers.delete(n)
    },
  })
  stub(
    'WebSocket',
    class extends Peer {
      constructor() {
        super()
        peers.push(this)
      }
    },
  )
  return { advance, peers, timers }
}

test('watchdog covers startup and stalls, isolates old peers and stops retries after disposal', (t) => {
  const { advance, peers, timers } = harness(t)
  let status = ''
  const ws = new GanglionWS(new ConstraintSim(), (s) => (status = s))
  advance(7500)
  assert.ok(peers[0].closed)
  assert.match(status, /No samples/)
  assert.equal(ws.sample(0).source, 'Simulator')
  advance(3000)
  peers[1].send(sample(0))
  peers[0].send({ bad: 'stale' })
  peers[0].close()
  assert.equal(status, 'Ganglion · live')
  const f = ws.sample(advance(25))
  assert.equal(f.latencyMs, 25)
  f.intent_energy = 1
  f.commit_pulse = true
  f.trigger_state = 'commit'
  const held = ws.sample(advance(5))
  assert.ok(held.packet_dropped)
  assert.equal(held.intent_energy, 0)
  assert.equal(held.trigger_state, null)
  assert.equal(held.commit_pulse, false)
  assert.equal(held.confidence, 0)
  assert.equal(held.latencyMs, 30)
  advance(staleMs)
  assert.equal(ws.interruptions, 1)
  assert.equal(ws.board, '')
  assert.match(status, /Signal stalled.*simulator active/)
  advance(3000)
  peers[2].send({ ...sample(0), board: 'Synthetic', board_id: -1 })
  assert.equal(ws.sample(0).source, 'Synthetic')
  ws.dispose()
  advance(15000)
  assert.ok(peers[2].closed)
  assert.equal(peers.length, 3)
  assert.equal(timers.size, 0)
})

test('fresh packets cannot revive stale gestures and queue overflow cancels the whole batch', (t) => {
  const { advance, peers } = harness(t)
  const ws = new GanglionWS(new ConstraintSim(), () => {})
  peers[0].send(sample(0))
  advance(200)
  peers[0].send(sample(1))
  assert.equal(ws.sample(advance(151)).source, 'Simulator')
  assert.equal(ws.lastIssue, 'Studio fell behind')
  advance(3000)
  peers[1].send(Array.from({ length: 70 }, (_, i) => sample(i)))
  peers[1].send(sample(70))
  assert.equal(ws.sample(0).source, 'Simulator')
  assert.equal(ws.interruptions, 2)
  ws.dispose()
})

test('runtime rejects underflow duplicates, locked gestures and flat channels, waits for a fresh release', async (t) => {
  const { advance, peers } = harness(t)
  const r = new Runtime()
  r.opts.sound = false
  r.layout(700, 400)
  r.panel = true
  await r.source('Ganglion')
  let i = 0,
    rms = 50
  const tick = (flat = false) => {
    const row = sample(i++)
    if (flat) row.ch.fill(0)
    const now = advance(5)
    peers[0].send(row)
    r.advance(now)
  }
  r.kernel.dsp_rms = () => rms
  tick()
  r.advance(advance(25))
  assert.equal(r.monitor.length, 1)
  r.detector.status = 'Calibrated'
  r.detector.threshold = 20
  r.opts.locked = true
  tick()
  r.opts.locked = false
  tick()
  assert.equal(r.detector.pulses, 0)
  rms = 5
  tick()
  rms = 50
  tick()
  assert.equal(r.detector.pulses, 1)
  for (let n = 0; n < 200; n++) tick(true)
  assert.ok(r.flatChannel)
  assert.equal(r.detector.status, 'Uncalibrated')
  assert.equal((r.adapter as GanglionWS).incomingHz, 200)
  tick()
  assert.equal(r.flatChannel, false)
  r.detector.start()
  tick()
  assert.ok(r.detector.progress)
  r.opts.locked = true
  tick()
  assert.equal(r.detector.progress, null)
  r.adapter.dispose?.()
})

test('runtime cancels a trial on disruption, clears calibration and keeps simulation and hardware separate', async (t) => {
  const { advance, peers } = harness(t)
  const r = new Runtime()
  r.opts.sound = false
  r.layout(700, 400)
  await r.source('Ganglion')
  r.start()
  assert.equal(r.run.settings.source, 'Simulator')
  peers[0].send(sample(0))
  r.advance(advance(5))
  assert.equal(r.trial, undefined)
  r.detector.status = 'Calibrated'
  r.start()
  assert.equal(r.run.settings.source, 'Ganglion')
  assert.equal(r.run.settings.boardId, 1)
  peers[0].send(sample(2))
  assert.equal(r.run.settings.source, 'Simulator')
  assert.equal(r.trial, undefined)
  assert.equal(r.runs.length, 0)
  assert.equal(r.detector.status, 'Uncalibrated')
  assert.equal(r.monitor.length, 0)
  assert.match(r.sourceMessage, /Sample gap/)
  advance(3000)
  peers[1].send({ ...sample(0), board: 'Synthetic', board_id: -1, commit_pulse: true })
  r.advance(advance(5))
  assert.equal(r.frame.source, 'Synthetic')
  assert.equal(r.frame.commit_pulse, false)
  assert.equal(r.run.settings.source, 'Synthetic')
  assert.equal('thresholdUv' in r.run.settings, false)
  r.pause(true)
  assert.ok(peers[1].closed)
  assert.equal(r.monitor.length, 0)
  advance(10000)
  assert.equal(peers.length, 2)
  r.pause(false)
  peers[2].send({ ...sample(0), board_id: 46 })
  r.advance(advance(5))
  assert.equal(r.frame.source, 'Ganglion')
  assert.equal(r.run.settings.boardId, 46)
  assert.equal(r.detector.status, 'Uncalibrated')
  r.adapter.dispose?.()
})

test('a stalled bridge at the trial deadline cancels the run before the delayed watchdog callback', async (t) => {
  const { advance, peers, timers } = harness(t)
  const r = new Runtime()
  r.opts.sound = false
  r.layout(700, 400)
  await r.source('Ganglion')
  peers[0].send(sample(0))
  r.advance(advance(5))
  r.start()
  timers.clear() // Simulate a long main-thread stall with an animation callback arriving first.
  r.advance(advance(20000))
  assert.equal(r.trial, undefined)
  assert.equal(r.runs.length, 0)
  assert.equal(r.frame.source, 'Simulator')
  assert.match(r.sourceMessage, /Signal stalled/)
  r.adapter.dispose?.()
})
