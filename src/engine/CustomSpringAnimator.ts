export type Physics = { k: number; c: number; m: number }
export type Axis = { position: number; velocity: number }
export type Step = (a: Axis, target: number, physics: Physics, seconds: number) => void
export const integrate: Step = (a, target, { k, c, m }, dt) => {
  a.velocity += (((target - a.position) * k - c * a.velocity) * dt) / m
  a.position += a.velocity * dt
}
export class CustomSpringAnimator {
  axis: Axis = { position: 0, velocity: 0 }
  static step: Step = integrate
  snap(value: number) {
    this.axis = { position: value, velocity: 0 }
  }
  next(goal: number, params: Physics) {
    CustomSpringAnimator.step(this.axis, goal, params, 0.005)
    return this.axis.position
  }
}

export class IntentMachine {
  state: 'IDLE' | 'ARMED' | 'TENSION_DWELL' | 'COMMIT' | 'REFRACTORY' | 'UNDO_WINDOW' = 'IDLE'
  since = 0
  last = -Infinity
  progress = 0
  focus = -1
  private blocked = -1
  reset() {
    this.focus = this.blocked = -1
    this.progress = 0
    this.state = 'IDLE'
    this.last = -Infinity
  }
  tick(t: number, focus: number, pulse: boolean, dwell: number, locked = false) {
    if (locked) {
      this.reset()
      return false
    }
    if (this.state === 'COMMIT') this.state = 'REFRACTORY'
    if (this.state === 'REFRACTORY') {
      if (t - this.last < 210) return false
      this.state = 'UNDO_WINDOW'
    }
    if (focus !== this.blocked) this.blocked = -1
    if (
      this.state === 'UNDO_WINDOW' &&
      !pulse &&
      (focus === this.blocked || focus < 0) &&
      t - this.last < 1800
    )
      return false
    if (this.state === 'UNDO_WINDOW') {
      this.focus = -1
      this.state = 'IDLE'
    }
    if (focus !== this.focus || this.state === 'IDLE') {
      this.focus = focus
      this.since = t
      this.progress = 0
      this.state = focus < 0 ? 'IDLE' : 'ARMED'
    }
    if (focus >= 0 && (t > this.since || pulse)) {
      this.state = 'TENSION_DWELL'
      this.progress = Math.min(1, (t - this.since) / dwell)
    }
    if (!pulse && (focus < 0 || this.progress < 1 || this.blocked === focus)) return false
    this.state = 'COMMIT'
    this.last = t
    this.blocked = focus
    this.progress = 0
    return true
  }
}

// Constant-velocity alpha-beta tracker (steady-state Kalman approximation).
// A large innovation suppresses projection instead of guessing through jumps.
export class Predictor {
  x = 0
  y = 0
  vx = 0
  vy = 0
  confidence = 0
  update(x: number, y: number, quality: number) {
    const dx = x - this.x - this.vx,
      dy = y - this.y - this.vy
    this.x += this.vx + dx * 0.35
    this.y += this.vy + dy * 0.35
    this.vx += dx * 0.045
    this.vy += dy * 0.045
    this.confidence += 0.1 * (quality * Math.exp(-Math.hypot(dx, dy) / 45) - this.confidence)
    const lead = this.confidence > 0.65 ? 10 : 0
    return { x: this.x + lead * this.vx, y: this.y + lead * this.vy }
  }
}
