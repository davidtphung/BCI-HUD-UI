import type { Runtime } from './Runtime'
import { median } from './scoring'

export const armDuration = 15_000
export type Arm = 'Raw' | 'Elastic'
export interface ComparisonScore {
  hits: number
  misses: number
  medianMs: number | null
  errorRate: number | null
}
export type ComparisonResult = { raw: ComparisonScore; elastic: ComparisonScore }

export class Comparison {
  elapsed = 0
  view: Runtime
  private raw?: ComparisonScore
  constructor(
    host: Runtime,
    private makeView: () => Runtime,
    public start: number,
  ) {
    this.view = this.begin(host)
  }
  get arm(): Arm {
    return this.raw ? 'Elastic' : 'Raw'
  }
  get armTime() {
    return this.elapsed - (this.raw ? armDuration : 0)
  }
  get seconds() {
    return Math.ceil((armDuration - this.armTime) / 1000)
  }
  get live(): ComparisonScore {
    const times: number[] = []
    const events = this.view.run.events
    let previousHit = 0
    for (const event of events) {
      if (event.false_clicks) continue
      // The target stays active after a miss, so retries count towards time.
      times.push(event.commit_ms - previousHit)
      previousHit = event.commit_ms
    }
    const misses = events.length - times.length
    return {
      hits: times.length,
      misses,
      medianMs: times.length ? median(times) : null,
      errorRate: events.length ? misses / events.length : null,
    }
  }
  private begin(previous: Runtime) {
    const v = this.makeView()
    v.comparisonArm = this.arm
    const { high, reduce } = previous.opts
    Object.assign(v.opts, { high, reduce, sound: false, magnetic: false, teleport: false })
    Object.assign(v.sim.settings, { jitter: 0, drift: 0, emi: 0, latency: 0 })
    v.layout(previous.width, previous.height)
    v.engine.begin(0)
    return v
  }
  advance(now: number): ComparisonResult | undefined {
    const end = Math.min(2 * armDuration, now - this.start)
    while (this.elapsed + 5 <= end) {
      this.elapsed += 5
      this.view.advance(this.armTime)
      if (this.armTime !== armDuration) continue
      if (this.raw) return { raw: this.raw, elastic: this.live }
      this.raw = this.live
      this.view = this.begin(this.view)
    }
  }
}
