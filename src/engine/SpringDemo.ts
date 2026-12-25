import { clamp } from '../adapters/SignalAdapter'
import type { Runtime } from './Runtime'

export const demoDuration = 10_000
const firstStep = 300
const interval = 1200
const lastStep = firstStep + 7 * interval

// Use the normal 200 Hz input, physics and selection pipeline, but never the
// user's simulator, event log, study window, or exportable runs.
export class SpringDemo {
  elapsed = 0
  readonly shifts: number[] = []
  constructor(
    host: Runtime,
    readonly view: Runtime,
    public start: number,
    width = host.width,
    height = host.height,
  ) {
    Object.assign(view.opts, { k: 60, sound: false, high: host.opts.high, reduce: host.opts.reduce })
    Object.assign(view.sim.settings, { jitter: 0, drift: 0, emi: 0 })
    view.layout(width, height)
    // Start at B with the latency queue primed. Each input travels the
    // same distance, alternating A and B, with only stiffness changing.
    const origin = (view.demoCursor = view.targets[1])
    view.engine.jump(origin)
    view.engine.begin(0)
    view.moved = true
    view.sim.pointer.x = origin.x / view.width
    view.sim.pointer.y = origin.y / view.height
    view.sim.sample(-view.sim.settings.latency)
  }
  get k() {
    return this.view.opts.k
  }
  get shift() {
    return this.shifts.at(-1) ?? null
  }
  get peak() {
    return this.shifts.length ? Math.max(...this.shifts) : null
  }
  advance(now: number) {
    const end = Math.min(demoDuration, now - this.start)
    // Replay every scripted input, even across a long render frame.
    while (this.elapsed + 5 <= end) this.step((this.elapsed += 5))
    return this.elapsed === demoDuration
  }
  private step(t: number) {
    const v = this.view
    // Hold the endpoints long enough to measure the first and last steps.
    v.opts.k = 60 + Math.round(220 * clamp((t - interval) / (lastStep - interval)))
    const active = v.active
    const target = v.targets[active]
    if (t <= lastStep && (t - firstStep) % interval === 0) v.point(target.x, target.y, t)
    v.advance(t)
    if (v.engine.arrival === t) {
      v.demoCursor = target
      v.trigger()
    }
    if (v.hitTime === t) {
      const shift = v.run.events.at(-1)!.decoder_label_alignment_error_ms
      if (shift !== null) this.shifts.push(shift)
      v.active = 1 - active
    }
  }
}
