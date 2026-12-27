import { readFileSync, existsSync } from 'node:fs'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Detector, Fallback, type Kernel } from '../src/engine/dsp'
test('calibration, blink debounce and sustained clench', () => {
  const d = new Detector()
  d.start()
  for (let i = 0; i < 2000; i++) d.step(i * 5, i < 1000 ? 4 : 24, 0)
  assert.equal(d.threshold, 14)
  assert.ok(!d.step(10500, 18, 0))
  assert.ok(!d.step(10700, 4, 0))
  assert.ok(d.step(11000, 18, 0))
  assert.ok(!d.step(12000, 18, 0))
  d.step(12300, 2, 0)
  assert.ok(d.step(12500, 1, 110))
})
test('weak calibration and uncalibrated blinks never generate selections', () => {
  const d = new Detector()
  assert.equal(d.step(0, 80, 200), false)
  d.start()
  for (let i = 0; i < 2000; i++) assert.equal(d.step(i * 5, 5, 200), false)
  assert.match(d.status, /Weak/)
  assert.equal(d.step(12000, 80, 200), false)
  assert.equal(d.pulses, 0)
})
test('200 Hz filter rejects mains interference', () => {
  const k = new Fallback()
  for (let i = 0; i < 1500; i++) k.dsp_sample(0, Math.sin(i * 0.6 * Math.PI))
  assert.ok(k.dsp_rms(0) < 0.001)
})
test('C++/WASM and TS parity', { skip: !existsSync('public/bci_dsp.wasm') }, async () => {
  const { instance } = await WebAssembly.instantiate(readFileSync('public/bci_dsp.wasm'))
  const w = instance.exports as unknown as Kernel,
    k = new Fallback()
  for (const hz of [50, 60]) {
    w.dsp_reset(hz)
    k.dsp_reset(hz)
    for (let i = 0; i < 2000; i++) {
      const x = 100 * Math.sin(0.45 * i),
        c = i % 4
      assert.ok(Math.abs(w.dsp_sample(c, x) - k.dsp_sample(c, x)) < 1e-9)
      assert.ok(Math.abs(w.dsp_rms(c) - k.dsp_rms(c)) < 1e-9)
    }
    assert.equal(
      w.spring_velocity(0, 4, 20, 125, 8, 0.9, 0.005),
      k.spring_velocity(0, 4, 20, 125, 8, 0.9, 0.005),
    )
  }
})
