import test from 'node:test'
import assert from 'node:assert/strict'
import { phraseHash, readPhrase } from '../src/engine/phrase'
import { count, melody, modelGesture, onset, quietCalibration } from '../src/kit/gesture'
import { example, interpret } from '../src/kit/setupReport'
import { protocol } from '../src/recorder/protocol'

test('switch preview derives the selection time from the filtered 200 Hz gesture', () => {
  const clear = modelGesture(76)
  assert.equal(count, protocol.hz * 0.6)
  assert.equal(clear.points.length, count)
  assert.equal(clear.threshold, protocol.baselineUv)
  assert.equal(
    clear.hit,
    clear.points.findIndex(({ rms }) => rms > clear.threshold),
  )
  assert.equal(clear.lag, (clear.hit! - onset) * protocol.stepMs)
  assert.equal(clear.lag, 60)
  assert.ok(clear.peak > 50 && clear.peak < 53)
  assert.deepEqual(modelGesture(76), clear)
  const soft = modelGesture(34)
  assert.equal(soft.hit, null)
  assert.equal(soft.lag, null)
  assert.ok(soft.peak > 20 && soft.peak < soft.threshold)
  // Isolate the detector from the waveform by changing just its threshold.
  assert.ok(modelGesture(34, 20).hit)
  assert.equal(modelGesture(76, 60).hit, null)
})

test('simulated calibration changes the trigger and preserves every quiet sample', () => {
  const calibration = quietCalibration()!
  assert.equal(calibration.signal.threshold, (calibration.restUv + calibration.activeUv) / 2)
  assert.deepEqual(calibration.signal.points, modelGesture(34).points)
  assert.ok(calibration.signal.lag !== null && calibration.signal.lag > 0)
  assert.equal(modelGesture(0, calibration.signal.threshold).hit, null)
})

test('links encode at most eight pitches with rests padded in the editor', () => {
  assert.deepEqual(readPhrase(phraseHash(melody)), melody)
  assert.deepEqual(readPhrase(phraseHash([0, 7])), [0, 7, -1, -1, -1, -1, -1, -1])
  assert.equal(phraseHash([7, 7]), '#music/77')
  for (const path of [
    '#music',
    '#music/',
    '#music/8',
    '#music/001122334',
    '#music/-1',
    '#music/2?x=3',
    '#music/2/3',
    'music/012',
    '#music/0%20',
    '#music/1\n',
  ])
    assert.equal(readPhrase(path), null)
  for (const invalid of [[], [8], [-1], [0.1], [NaN], Array(9).fill(1), Array(4)])
    assert.throws(() => phraseHash(invalid))
})

test('the guide distinguishes first run, a software fault and a busy bridge', () => {
  const ready = example.replace('busy', 'free')
  const ok = interpret(
    ready.replace('ready', 'install').replace('3.12', '3.11').replace('serial=1', 'serial=0') + '\n',
  )!
  assert.ok(ok.installation)
  assert.equal(ok.fixes.length, 0)
  assert.match(ok.usb!, /without a dongle/)
  assert.match(interpret(ready)!.usb!, /cannot confirm a board/)
  assert.match(interpret(example)!.fixes[0], /8765 is in use/)
  assert.match(interpret(example.replace('free', 'busy'))!.fixes[0], /4173 and 8765 are in use/)
  assert.match(interpret(ready.replace('ready', 'repair'))!.fixes[0], /repair/)
  assert.match(interpret(ready.replace('ready', 'unknown'))!.fixes[0], /package list/)
  assert.match(interpret(ready.replace('3.12', 'broken'))!.fixes[0], /damaged/)
  assert.match(interpret(ready.replace('3.12', 'missing'))!.fixes[0], /Install Python/)
  assert.match(interpret(ready.replace('files=ok', 'files=incomplete'))!.fixes[0], /Unzip/)
  assert.match(interpret(ready.replace('serial=1', 'serial=unknown'))!.fixes[0], /serial device/)
  assert.match(interpret(ready.replace('4173=free', '4173=unknown'))!.fixes[0], /permissions/)
})

test('only the redacted launcher format can trigger advice', () => {
  for (const input of [
    '',
    'Ganglion kit',
    'Terminal log\n' + example,
    example + ' | port=/dev/cu.x',
    example + ' <script>',
    example.replace('ready', '?'),
    example.replace('3.12', '3.9'),
    example.replace('serial=1', 'serial=-1'),
    example.repeat(2),
  ]) {
    assert.equal(interpret(input), null)
  }
})
