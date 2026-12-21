import { CustomSpringAnimator, IntentMachine, Predictor, type Physics } from './CustomSpringAnimator'
export interface Point {
  x: number
  y: number
}
export type Target = Point & { r: number; label: string; w?: number; h?: number }
export const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y)
export function nearest(p: Point, targets: Target[], snap = false) {
  let best = Infinity,
    id = -1
  targets.forEach((q, i) => {
    const d = distance(p, q)
    const inside =
      q.w && q.h ? Math.abs(p.x - q.x) <= q.w / 2 && Math.abs(p.y - q.y) <= q.h / 2 : d <= q.r + 5
    if ((inside || snap) && d < best) {
      id = i
      best = d
    }
  })
  return id
}
export class SpringAndIntentEngine {
  sx = new CustomSpringAnimator()
  sy = new CustomSpringAnimator()
  machine = new IntentMachine()
  prediction = new Predictor()
  pos: Point = { x: 0, y: 0 }
  ghost: Point = this.pos
  travel = 0
  overshoot = 0
  onset: number | null = null
  arrival: number | null = null
  start = 0
  private origin: Point = this.pos
  begin(t: number) {
    this.start = t
    this.onset = this.arrival = null
    this.overshoot = this.travel = 0
    this.origin = this.pos
  }
  jump(p: Point) {
    this.sx.snap(p.x)
    this.sy.snap(p.y)
    this.pos = { x: p.x, y: p.y }
  }
  move(t: number, raw: Point, aim: Point, target: Target, params: Physics, instant: boolean) {
    const last = this.pos
    if (instant) this.jump(aim)
    else this.pos = { x: this.sx.next(aim.x, params), y: this.sy.next(aim.y, params) }
    this.travel += distance(this.pos, last)
    if (this.onset === null && distance(raw, this.origin) > 10) this.onset = t
    if (this.arrival === null && nearest(this.pos, [target]) === 0) this.arrival = t
    const dx = target.x - this.origin.x,
      dy = target.y - this.origin.y
    const extra =
      ((this.pos.x - target.x) * dx + (this.pos.y - target.y) * dy) / Math.max(1, Math.hypot(dx, dy))
    this.overshoot = Math.max(this.overshoot, extra)
  }
  record(t: number, ok: boolean) {
    const onset = Math.min(this.onset ?? t, this.arrival ?? t, t)
    const shift = this.arrival === null ? null : Math.round(this.arrival - onset)
    return {
      intent_onset_ms: Math.round(onset),
      visual_arrival_ms: this.arrival === null ? null : Math.round(this.arrival),
      commit_ms: Math.round(t),
      decoder_label_alignment_error_ms: shift,
      label_alignment_error_ms: shift,
      overshoot_px: Math.round(this.overshoot),
      false_clicks: +!ok,
      false_activations: +!ok,
      travel_distance_px: Math.round(this.travel),
      selection_ms: Math.round(t - this.start),
    }
  }
}
