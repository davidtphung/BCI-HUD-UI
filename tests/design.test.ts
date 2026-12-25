import assert from 'node:assert/strict'
import test from 'node:test'
import { IntentMachine } from '../src/engine/CustomSpringAnimator'
import { FrameMeter } from '../src/engine/FrameMeter'
import { defaultOptions } from '../src/engine/Runtime'
import { nearest, SpringAndIntentEngine } from '../src/engine/SpringAndIntentEngine'

test('three perfect holds require 2.4 s of dwell while a switch can confirm immediately', () => {
  assert.equal(defaultOptions.dwell, false)
  function waits(useSwitch: boolean) {
    const intent = new IntentMachine()
    let start = 0
    return [0, 4, 2].map((focus) => {
      for (let wait = 0; wait <= defaultOptions.speed; wait += 5) {
        if (intent.tick(start + wait, focus, useSwitch && wait === 0, defaultOptions.speed)) {
          start += wait + 250 // Allow recovery before the next target receives focus.
          return wait
        }
      }
      assert.fail('Target did not commit')
    })
  }
  assert.deepEqual(waits(false), [800, 800, 800])
  assert.deepEqual(waits(true), [0, 0, 0])
})

test('a 100 px step overshoots by 37 px at damping 8 and 5 px at the default of 18', () => {
  const target = { x: 100, y: 0, r: 27, label: 'A' }
  function step(c: number) {
    const engine = new SpringAndIntentEngine()
    const physics = { ...defaultOptions, c }
    engine.begin(0)
    const exits: number[] = []
    let inside = false
    for (let t = 5; t <= 2000; t += 5) {
      engine.move(t, target, target, target, physics, false)
      const onTarget = nearest(engine.pos, [target]) === 0
      if (inside && !onTarget) exits.push(t)
      inside = onTarget
    }
    assert.ok(inside)
    return { overshoot: engine.record(2000, true).overshoot_px, exits }
  }
  assert.equal(defaultOptions.c, 18)
  assert.deepEqual(step(8), { overshoot: 37, exits: [205] })
  assert.deepEqual(step(defaultOptions.c), { overshoot: 5, exits: [] })
})

test('the frame meter reports mean interval, rate and nearest-rank p95 in display order', () => {
  const meter = new FrameMeter()
  const samples = [40, 20, ...Array<number>(18).fill(10)]
  let t = 0
  meter.tick(t)
  assert.equal(meter.read(), null)
  for (const ms of samples) {
    t += ms
    meter.tick(t)
  }
  assert.deepEqual(meter.read(), { samples, mean: 12, fps: 1000 / 12, p95: 20 })
})

test('the frame meter keeps the most recent second and discards pauses on reset', () => {
  const meter = new FrameMeter()
  meter.tick(0)
  for (let i = 1; i <= 150; i++) meter.tick(i * 20)
  for (let i = 1; i <= 100; i++) meter.tick(3000 + i * 10)
  assert.deepEqual(meter.read()?.samples, Array(100).fill(10))
  meter.reset()
  meter.tick(10000)
  assert.equal(meter.read(), null)
  meter.tick(10008)
  assert.deepEqual(meter.read(), { samples: [8], mean: 8, fps: 125, p95: 8 })
})
