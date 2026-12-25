import { CustomSpringAnimator, type Physics } from './CustomSpringAnimator'
import { distance, type Point, type Target } from './SpringAndIntentEngine'
import { median } from './scoring'

export const notes = ['C', 'D', 'E', 'G', 'A', 'C′'] as const
export const sequence = [0, 3, 1, 4, 2, 5] as const
export type Condition = 'before' | 'damping' | 'size'
export type RoundState = 'running' | 'rest' | 'paused' | 'complete' | 'discarded'
export interface RoundSummary {
  condition: Condition
  notes: string[]
  attempts: number[]
  acquisitionMs: number[]
  medianMs: number
  errors: number
  errorRate: number
  durationMs: number
}

export class UsabilityRound {
  readonly physics: Physics
  state: RoundState = 'running'
  targets: Target[] = []
  aim: Point = { x: 0, y: 0 }
  elapsed = 0
  errors = 0
  summary?: RoundSummary
  private sx = new CustomSpringAnimator()
  private sy = new CustomSpringAnimator()
  private origin: number
  private integrated = 0
  private previousHit = 0
  private attempts = sequence.map(() => 0)
  private times: number[] = []

  constructor(
    readonly condition: Condition,
    public width: number,
    public height: number,
    now = performance.now(),
  ) {
    this.physics = { k: 180, c: condition === 'damping' ? 18 : 8, m: 1 }
    this.origin = now
    this.layout(width, height, now)
    this.center()
  }
  get hits() {
    return this.times.length
  }
  get active(): number {
    return this.state === 'discarded' ? -1 : (sequence[this.hits] ?? -1)
  }
  get pos(): Point {
    return { x: this.sx.axis.position, y: this.sy.axis.position }
  }
  get radius() {
    const base = Math.min(32, 0.08 * Math.min(this.width, this.height))
    return this.condition === 'size' ? base * 1.4 : base
  }
  private center() {
    this.aim = { x: this.width / 2, y: this.height / 2 }
    this.sx.snap(this.aim.x)
    this.sy.snap(this.aim.y)
    this.integrated = this.elapsed
  }
  layout(width: number, height: number, now = performance.now()) {
    if (!(width > 0 && height > 0)) return
    this.advance(now)
    const dx = this.width ? width / this.width : 1
    const dy = this.height ? height / this.height : 1
    this.sx.axis.position *= dx
    this.sx.axis.velocity *= dx
    this.sy.axis.position *= dy
    this.sy.axis.velocity *= dy
    this.aim = { x: this.aim.x * dx, y: this.aim.y * dy }
    this.width = width
    this.height = height
    const orbit = 0.34 * Math.min(width, height)
    this.targets = notes.map((label, i) => {
      const angle = (i * Math.PI) / 3
      return {
        label,
        x: width / 2 + orbit * Math.sin(angle),
        y: height / 2 - orbit * Math.cos(angle),
        r: this.radius,
      }
    })
  }
  advance(now = performance.now()) {
    if (this.state !== 'running' || !Number.isFinite(now)) return
    // Keep fractional time between renders. A delayed frame must not lose
    // spring steps, and a late frame timestamp must never rewind the clock.
    this.elapsed = Math.max(this.elapsed, now - this.origin)
    while (this.integrated + 5 <= this.elapsed) {
      this.sx.next(this.aim.x, this.physics)
      this.sy.next(this.aim.y, this.physics)
      this.integrated += 5
    }
  }
  point(x: number, y: number, now = performance.now()) {
    if (this.state !== 'running' || !Number.isFinite(x) || !Number.isFinite(y)) return
    this.advance(now)
    this.aim = { x: Math.max(0, Math.min(x, this.width)), y: Math.max(0, Math.min(y, this.height)) }
  }
  trigger(now = performance.now()): 'hit' | 'miss' | null {
    if (this.state !== 'running' || !this.targets.length) return null
    this.advance(now)
    this.attempts[this.hits]++
    const target = this.targets[this.active]
    if (distance(this.pos, target) > target.r) {
      this.errors++
      return 'miss'
    }
    // Round cumulative timestamps so all six acquisition times, including
    // retries, sum exactly to the displayed active duration.
    const end = Math.round(this.elapsed)
    this.times.push(end - this.previousHit)
    this.previousHit = end
    if (this.hits === 3) {
      this.state = 'rest'
      this.center()
    } else if (this.hits === sequence.length) {
      this.state = 'complete'
      this.summary = {
        condition: this.condition,
        notes: sequence.map((i) => notes[i]),
        attempts: [...this.attempts],
        acquisitionMs: [...this.times],
        medianMs: median(this.times),
        errors: this.errors,
        errorRate: this.errors / (this.hits + this.errors),
        durationMs: end,
      }
    }
    return 'hit'
  }
  pause(now = performance.now()) {
    if (this.state !== 'running') return
    this.advance(now)
    this.state = 'paused'
  }
  resume(now = performance.now()) {
    if (this.state !== 'rest' && this.state !== 'paused') return
    this.origin = now - this.elapsed
    this.state = 'running'
  }
  discard() {
    this.state = 'discarded'
    this.summary = undefined
    this.times = []
    this.attempts.fill(0)
    this.elapsed = this.errors = this.previousHit = 0
    this.center()
  }
}
