import {
  Segment,
  emptyRound,
  midpoint,
  protocol as p,
  type Calibration,
  type Condition,
  type Round,
  type Sample,
  type Settings,
  type Summary,
  type Task,
} from './protocol'

type Screen = 'brief' | 'musicIntro' | 'rate' | 'calibrate' | 'results' | 'interrupted' | Task

/** One fixed-order, within-person comparison. No navigation method can skip
 * the baseline, reuse a weak calibration or change the input between rounds. */
export class Session {
  screen: Screen = 'brief'
  condition: Condition = 'before'
  active?: Segment
  segments: Segment[] = []
  calibration?: Calibration
  rejected: Calibration[] = []
  reason = ''
  private first = emptyRound()
  private last = emptyRound()
  constructor(
    readonly source: 'Practice' | 'Ganglion',
    readonly settings: Settings,
  ) {}
  get round(): Round {
    return this.condition === 'before' ? this.first : this.last
  }
  get threshold() {
    return this.condition === 'before' ? p.baselineUv : midpoint(this.calibration!)
  }
  get finished() {
    return this.screen === 'results' || this.screen === 'interrupted'
  }
  private begin(task: Task) {
    const calibrating = task === 'calibration'
    this.active = new Segment(
      task,
      calibrating ? 'calibration' : this.condition,
      this.settings,
      calibrating ? null : this.threshold,
    )
    this.screen = task
  }
  advance(fatigue: number | null = null) {
    if (fatigue !== null && (!Number.isInteger(fatigue) || fatigue < 0 || fatigue > 10))
      throw Error('Invalid fatigue rating')
    switch (this.screen) {
      case 'brief':
        this.round.fatigueStart = fatigue
        this.begin('targets')
        break
      case 'musicIntro':
        this.begin('music')
        break
      case 'rate':
        this.round.fatigueEnd = fatigue
        this.screen = this.condition === 'before' ? 'calibrate' : 'results'
        break
      case 'calibrate':
        this.begin('calibration')
        break
    }
  }
  push(row: Sample) {
    const segment = this.active
    if (!segment) return
    const note = segment.push(row)
    if (segment.complete) {
      this.active = undefined
      if (segment.task === 'calibration') {
        if (!segment.calibration) {
          this.rejected.push(segment.levels)
          this.screen = 'calibrate'
          return
        }
        this.calibration = segment.calibration
        this.condition = 'after'
        this.screen = 'brief'
      } else if (segment.task === 'targets') {
        this.round.targetPulseMs = segment.pulses
        this.screen = 'musicIntro'
      } else {
        this.round.musicPulseMs = segment.pulses
        this.screen = 'rate'
      }
      this.segments.push(segment)
    }
    return note
  }
  interrupt(reason: string) {
    if (this.finished) return
    if (this.active) this.segments.push(this.active)
    this.active = undefined
    this.reason = reason
    this.screen = 'interrupted'
  }
  get summary(): Summary | null {
    if (this.screen !== 'results' || !this.calibration) return null
    return {
      source: this.source,
      version: p.version,
      settings: this.settings,
      calibration: this.calibration,
      before: this.first,
      after: this.last,
    }
  }
  recording() {
    return {
      version: p.version,
      source: this.source,
      settings: this.settings,
      protocol: p,
      complete: !!this.summary,
      summary: this.summary,
      reason: this.reason || null,
      ratings: {
        before: [this.first.fatigueStart, this.first.fatigueEnd],
        after: [this.last.fatigueStart, this.last.fatigueEnd],
      },
      rejectedCalibrations: this.rejected,
      segments: this.segments.map((s) => s.log()),
    }
  }
}
