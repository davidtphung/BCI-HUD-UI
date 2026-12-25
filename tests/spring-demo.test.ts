import assert from 'node:assert/strict'
import test from 'node:test'
import { Runtime } from '../src/engine/Runtime'
import { springBench } from '../src/engine/springBench'
import { Playback } from '../src/adapters/SignalAdapter'

function lab(width = 720) {
  const r = new Runtime()
  r.layout(width, 420)
  r.opts.sound = false
  return r
}

test('the published 720 × 420 chart pairs stiffness at onset with measured label shift', () => {
  const r = lab()
  r.startDemo(0)
  const { view } = r.demo!
  assert.equal(view.opts.c, 18)
  assert.equal(view.opts.m, 1)
  assert.equal(view.magnetic, true)
  assert.equal(view.sim.settings.latency, 45)
  const stiffness = new Map<number, number>()
  for (let t = 0; t <= 10000; t += 5) {
    r.advance(t)
    if (view.engine.onset === t) stiffness.set(t, view.opts.k)
  }
  const samples = view.run.events.map((event) => ({
    k: stiffness.get(event.intent_onset_ms),
    ms: event.visual_arrival_ms! - event.intent_onset_ms,
  }))
  assert.deepEqual(samples, springBench)
})

test('the ten-second sweep reports actual step arrivals from k = 60 through k = 280', () => {
  const r = lab()
  r.startDemo(100)
  const demo = r.demo!
  assert.equal(demo.k, 60)
  assert.equal(demo.shift, null)
  const shifts: number[] = []
  let k = demo.k
  for (let t = 100; t < 10100; t += 17) {
    r.advance(t)
    assert.ok(demo.k >= k && demo.k <= 280)
    k = demo.k
    if (demo.view.run.events.length === shifts.length) continue
    const event = demo.view.run.events.at(-1)!
    assert.equal(event.false_clicks, 0)
    assert.equal(event.target, shifts.length % 2 ? 'B' : 'A')
    assert.equal(event.intent_onset_ms, 300 + shifts.length * 1200)
    assert.equal(demo.shift, event.visual_arrival_ms! - event.intent_onset_ms)
    assert.equal(demo.shift, event.decoder_label_alignment_error_ms)
    shifts.push(demo.shift!)
  }
  assert.equal(shifts.length, 8)
  assert.ok(shifts.every((x, i) => i === 0 || x < shifts[i - 1]))
  assert.equal(k, 280)
  assert.equal(r.demo, demo)
  r.advance(10100)
  assert.equal(r.demo, undefined)
  assert.deepEqual(r.demoResult, { peak: shifts[0], shift: shifts.at(-1), k: 280, shifts })
  assert.deepEqual(r.allRuns, [])
})

test('frame gaps, visibility pauses, resizing, and reduced motion preserve the measurements', () => {
  const reference = lab(330)
  reference.startDemo(0)
  for (let i = 0; i <= 10000; i += 5) reference.advance(i)
  const r = lab()
  r.opts.reduce = true
  r.startDemo(0)
  r.advance(500)
  assert.equal(r.display.opts.reduce, true)
  assert.equal(r.display.demoCursor, r.display.targets[1])
  r.pause(true, 500)
  r.advance(5300)
  assert.equal(r.demo?.elapsed, 500)
  r.pause(false, 5500)
  r.layout(330, 420)
  r.advance(6300)
  assert.equal(r.display.demoCursor, r.display.targets[0])
  r.advance(14999)
  assert.equal(r.demo?.elapsed, 9995)
  r.advance(15000)
  assert.deepEqual(r.demoResult, reference.demoResult)
  assert.ok(r.opts.reduce)
})

test('cancellation and completion leave manual input, recorded hits and signal history separate', () => {
  const r = lab()
  Object.assign(r.sim.settings, { jitter: 0, drift: 0, emi: 0 })
  r.advance(100)
  r.point(r.targets[0].x, r.targets[0].y, 105)
  r.trigger()
  for (let t = 105; t <= 700; t += 5) r.advance(t)
  assert.equal(r.selected, 1)
  Object.assign(r.opts, { k: 30, m: 2, c: 39, magnetic: false, scan: true, dwell: true })
  r.sim.settings.drop = 100
  const state = () => ({
    opts: r.opts,
    pointer: r.sim.pointer,
    settings: r.sim.settings,
    frame: r.frame,
    history: r.history,
    runs: r.allRuns,
    selected: r.selected,
    active: r.active,
    pos: r.engine.pos,
  })
  const saved = structuredClone(state())
  r.startDemo(700)
  r.advance(3700)
  r.point(300, 230)
  r.trigger()
  r.teleport()
  r.undo()
  assert.equal(r.sim.pulse, null)
  assert.deepEqual(state(), saved)
  r.stopDemo()
  assert.equal(r.display, r)
  assert.equal(r.demoResult, undefined)
  r.startDemo(3700)
  r.advance(13700)
  assert.ok(r.demoResult)
  assert.deepEqual(state(), saved)
})

test('time spent in the demo does not inflate an in-flight manual selection', () => {
  function move(pause: number) {
    const r = lab()
    Object.assign(r.sim.settings, { jitter: 0, drift: 0, emi: 0 })
    r.advance(100)
    r.point(r.targets[0].x, r.targets[0].y, 105)
    r.advance(115)
    if (pause) {
      r.startDemo(115)
      r.advance(115 + pause)
      if (r.demo) r.stopDemo()
    }
    r.trigger()
    for (let t = 120; t <= 700; t += 5) r.advance(t + pause)
    const event = r.run.events[0]
    assert.equal(r.demoResult, undefined)
    return [r.run.duration, event.selection_ms, event.decoder_label_alignment_error_ms]
  }
  const reference = move(0)
  assert.deepEqual(move(1500), reference)
  assert.deepEqual(move(10000), reference)
})

test('a demo cannot replace a trial or another input and stops on context changes', async (t) => {
  Object.defineProperty(globalThis, 'window', { value: { isSecureContext: true }, configurable: true })
  t.after(() => {
    Reflect.deleteProperty(globalThis, 'window')
  })
  const r = lab()
  r.startDemo()
  r.start()
  assert.equal(r.demo, undefined)
  const trial = r.trial
  r.startDemo()
  assert.ok(trial && r.trial === trial)
  assert.equal(r.demo, undefined)
  r.cancel()
  r.startDemo()
  await r.source('Playback', new Playback())
  r.startDemo()
  assert.equal(r.demo, undefined)
  await r.source('Simulator')
  r.startDemo()
  r.opts.locked = true
  r.advance(performance.now())
  assert.equal(r.demo, undefined)
  assert.equal(r.canDemo, false)
  r.opts.locked = false
  r.startDemo()
  r.setMode('WebGrid')
  assert.equal(r.demo, undefined)
  assert.equal(r.canDemo, false)
})
