import assert from 'node:assert/strict'
import test from 'node:test'
import { Controller } from '../src/recorder/Controller'
import { Rehearsal, type CheckResult } from '../src/recorder/Rehearsal'
import { simulatedFrame } from '../src/recorder/practice'
import { protocol, type Settings } from '../src/recorder/protocol'

const defaults: Settings = { channel: 1, notch: 60 }
function run(amplitude: (i: number) => number, settings = defaults, source = settings.channel) {
  const check = new Rehearsal(settings)
  let result: CheckResult | undefined
  for (let i = 0; i < 1200; i++) {
    assert.equal(check.phase, Math.floor(i / 400))
    assert.equal(check.levels.length, check.phase)
    assert.equal(check.progress, (i % 400) / 400)
    result = check.push(simulatedFrame(i, source, amplitude(i)))
    if (i < 1199) assert.equal(result, undefined)
  }
  assert.ok(result)
  assert.equal(result.levels.length, 3)
  assert.throws(() => check.push(simulatedFrame(1200, source, 0)), /complete/)
  return result
}

test('six seconds of filtered frames distinguish a comfortable hold and release on the selected channel', () => {
  for (const channel of [1, 2, 3, 4] as const) {
    for (const notch of [50, 60] as const) {
      const response = run((i) => (i >= 475 && i < 865 ? 76 : 0), { channel, notch })
      assert.equal(response.outcome, 'released')
      const [rest, hold, release] = response.levels
      assert.ok(rest < 5 && release < 5)
      assert.ok(hold > protocol.baselineUv)
    }
  }
  const quiet = run((i) => (i >= 400 && i < 800 ? 22 : 0))
  assert.equal(quiet.outcome, 'released')
  assert.ok(quiet.levels[1] < protocol.baselineUv)
})

test('no hold, wrong channel, a single spike, early activation or no release have distinct outcomes', () => {
  assert.equal(run(() => 0).outcome, 'weak')
  assert.equal(run((i) => (i >= 400 && i < 800 ? 76 : 0), defaults, 3).outcome, 'weak')
  assert.equal(run((i) => (i === 600 ? 500 : 0)).outcome, 'weak')
  assert.equal(run((i) => (i < 800 ? 76 : 0)).outcome, 'weak')
  assert.equal(run((i) => (i >= 400 ? 76 : 0)).outcome, 'held')
})

test('all four channels share the six-second clock without switching to the largest signal', () => {
  const check = new Rehearsal({ channel: 2, notch: 60 })
  let result: CheckResult | undefined
  for (let i = 0; i < 1200; i++) {
    const a = Math.sin((i * Math.PI) / 4)
    const burst = i >= 400 && i < 800
    result = check.push({
      t_ms: i * 5,
      received_ms: i * 5,
      ch: [0, a * 3, (burst ? 80 : 2) * a, (i >= 400 ? 64 : 2) * a],
    })
  }
  assert.ok(result)
  assert.deepEqual(
    result.channels.map((c) => c.outcome),
    ['weak', 'weak', 'released', 'held'],
  )
  assert.deepEqual(
    result.channels.map((c) => c.flat),
    [true, false, false, false],
  )
  assert.equal(result.outcome, 'weak')
  assert.deepEqual(result.levels, result.channels[1].levels)
  assert.ok(result.channels[2].levels[1] > 40)
})

test('the selected notch suppresses a mains-only burst on the selected channel', () => {
  for (const notch of [50, 60] as const) {
    const check = new Rehearsal({ channel: 4, notch })
    let result: CheckResult | undefined
    for (let i = 0; i < 1200; i++) {
      const level = i >= 400 && i < 800 ? 100 * Math.sin((2 * Math.PI * notch * i) / 200) : 0
      result = check.push({ t_ms: i * 5, received_ms: i * 5, ch: [0, 0, 0, level] })
    }
    assert.equal(result?.outcome, 'weak')
    assert.ok(result.levels[1] < 1)
  }
})

test('settings and visibility abort the preview, with no rehearsal data or learned threshold in a session', () => {
  const c = new Controller(() => {})
  c.beginCheck()
  assert.equal(c.check, undefined)
  c.mode = 'Practice'
  c.beginCheck()
  assert.ok(c.check)
  c.press(true)
  c.create()
  assert.ok(!Boolean(c.session))
  c.setSettings({ channel: 3 })
  assert.equal(c.held, false)
  assert.equal(c.check, undefined)
  c.beginCheck()
  c.hide()
  assert.match(c.checkNotice, /hidden/)
  assert.equal(c.check, undefined)
  c.checkResult = run((i) => (i >= 400 && i < 800 ? 66 : 0))
  c.setSettings({ notch: 50 })
  assert.equal(c.checkResult, undefined)
  c.checkResult = run((i) => (i >= 400 && i < 800 ? 68 : 0))
  c.create()
  assert.equal(c.checkResult, undefined)
  const session = c.session
  assert.ok(session)
  assert.equal(session.threshold, 40)
  assert.deepEqual(session.settings, { channel: 3, notch: 50 })
  assert.equal(session.calibration, undefined)
  assert.deepEqual(session.recording().segments, [])
  c.beginCheck()
  assert.equal(c.check, undefined)
})
