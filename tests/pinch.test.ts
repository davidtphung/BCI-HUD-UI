import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Pinch, pinchGap } from '../src/adapters/Pinch'

function hand(gap: number, scale = 0.2, aspect = 1) {
  const points = Array.from({ length: 21 }, () => ({ x: 0.5, y: 0.5 }))
  points[9].y -= scale
  points[8].y = points[4].y = 0.3
  points[4].x += (gap * scale) / aspect
  return points
}
test('landmark gap compensates for video aspect and distance', () => {
  for (const aspect of [4 / 3, 16 / 9, 9 / 16])
    for (const scale of [0.1, 0.22]) {
      const ratio = pinchGap(hand(0.24, scale, aspect), aspect)
      assert.ok(ratio !== null && Math.abs(ratio - 0.24) < 1e-5)
    }
  assert.equal(pinchGap([], 1), null)
  assert.equal(pinchGap(hand(0.2, 0.01), 1), null)
  assert.equal(pinchGap(hand(NaN), 1), null)
})
test('one click per open-to-closed transition, with hysteresis and a stable target', () => {
  const p = new Pinch()
  for (const t of [0, 40, 80]) p.track(hand(0.7), 1, t, { x: 0.2, y: 0.6 })
  for (const t of [120, 160, 200, 240, 280, 320, 360, 400, 440, 480, 520]) {
    const point = p.track(hand(t === 360 ? 0.37 : 0.1), 1, t, { x: 0.8, y: 0.1 })
    assert.deepEqual(point, { x: 0.2, y: 0.6, click: t === 200 })
  }
  for (const t of [560, 600, 640]) p.track(hand(0.6), 1, t)
  for (const t of [680, 720, 760]) p.track(hand(0.18), 1, t)
  assert.equal(p.clicks, 2)
})
test('a closed hand at entry, a short spike, or tracking loss cannot commit', () => {
  const p = new Pinch()
  for (const t of [0, 50, 100]) p.track(hand(0.1), 1, t)
  for (const t of [150, 200, 250]) p.track(hand(0.7), 1, t)
  p.track(hand(0.1), 1, 300)
  p.track(hand(0.32), 1, 350)
  p.track(hand(0.1), 1, 400)
  p.track(undefined, 1, 420)
  for (const t of [450, 500, 550]) p.track(hand(0.1), 1, t)
  for (const t of [600, 650, 700]) p.track(hand(0.7), 1, t)
  for (const t of [1200, 1250, 1300]) p.track(hand(0.12), 1, t)
  assert.equal(p.clicks, 0)
})
