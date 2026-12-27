import { clamp } from './SignalAdapter'

export type CameraMode = 'face' | 'head-pinch' | 'hand-pinch'
export type Landmark = { x: number; y: number }
export type Hand = readonly Landmark[]
export const cameraLabels = {
  face: 'Face gestures',
  'head-pinch': 'Head + pinch',
  'hand-pinch': 'Finger + pinch',
} as const

// The same physical gesture should work at different distances from the camera.
// Correct for non-square pixels in normalized video coordinates before measuring.
export function pinchGap(hand: Hand, aspect: number) {
  if (
    hand.length !== 21 ||
    !Number.isFinite(aspect) ||
    aspect <= 0 ||
    !hand.every((p) => p && Number.isFinite(p.x) && Number.isFinite(p.y))
  )
    return null
  const d = (a: number, b: number) => Math.hypot((hand[a].x - hand[b].x) * aspect, hand[a].y - hand[b].y)
  const palm = Math.max(d(0, 9), d(5, 17))
  if (
    palm < 0.065 ||
    [4, 8].some((i) => hand[i].x < 0 || hand[i].x > 1 || hand[i].y < 0 || hand[i].y > 1)
  )
    return null
  return d(4, 8) / palm
}

// Advance only on fresh camera frames, never on repeated 200 Hz decoder ticks.
export class Pinch {
  gap: number | null = null
  armed = false
  clicks = 0
  private previous = -Infinity
  private lastClick = -Infinity
  private openAt?: number
  private closedAt?: number
  private aim?: Landmark
  private latched = false
  status = 'Show one hand'
  get progress() {
    return this.gap === null ? 0 : clamp((0.6 - this.gap) / 0.34)
  }
  reset(message = 'Show one hand') {
    this.gap = null
    this.armed = this.latched = false
    this.closedAt = this.openAt = this.aim = undefined
    this.status = message
  }
  track(hand: Hand | undefined, aspect: number, t: number, head?: Landmark) {
    if (t <= this.previous) return null
    if (t - this.previous > 280) this.reset()
    this.previous = t
    const gap = hand ? pinchGap(hand, aspect) : null
    if (!hand || gap === null) {
      this.reset(hand ? 'Center your hand' : 'Show one hand')
      return null
    }
    this.gap = gap
    const tip = hand[8]
    const point = head ?? { x: clamp((0.88 - tip.x) / 0.76), y: clamp((tip.y - 0.09) / 0.72) }
    // Hold the last open position. Moving the fingertips together should not drag
    // the aiming point off the target during confirmation.
    if (!this.aim) this.aim = point
    else if (gap >= 0.46) {
      this.aim = {
        x: this.aim.x + (point.x - this.aim.x) * 0.68,
        y: this.aim.y + (point.y - this.aim.y) * 0.68,
      }
    }
    let click = false
    if (gap >= 0.46) {
      this.openAt ??= t
      if (t - this.openAt >= 60 && t - this.lastClick >= 320) {
        this.armed = true
        this.latched = false
      }
    } else this.openAt = undefined
    if (gap <= 0.26 && this.armed) {
      this.closedAt ??= t
      if (t - this.closedAt >= 55) {
        click = true
        this.clicks++
        this.lastClick = t
        this.armed = false
        this.latched = true
      }
    } else this.closedAt = undefined
    this.status = this.latched
      ? 'Clicked · release'
      : !this.armed
        ? 'Open fingers'
        : this.closedAt !== undefined
          ? 'Pinching'
          : 'Ready to pinch'
    return { ...this.aim, click }
  }
}
