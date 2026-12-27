import { Fallback } from '../engine/dsp'
import { median } from '../engine/scoring'
import { protocol, type Sample, type Settings } from './protocol'

export const phases = ['Rest', 'Hold', 'Release'] as const
const phaseFrames = 2 * protocol.hz

export type CheckResult = {
  levels: number[]
  outcome: 'weak' | 'held' | 'released'
}

// An unscored preview. The filter belongs to this run only. No raw frames,
// channel choices or suggested threshold are carried into a recording.
export class Rehearsal {
  private readonly filter = new Fallback()
  private readonly windows: number[] = []
  private readonly channel: number
  private frames = 0
  readonly levels: number[] = []
  rms = 0
  constructor(settings: Settings) {
    this.channel = settings.channel - 1
    this.filter.dsp_reset(settings.notch)
  }
  get phase() {
    return Math.floor(this.frames / phaseFrames)
  }
  get progress() {
    return (this.frames % phaseFrames) / phaseFrames
  }

  // The caller supplies a contiguous, validated 5 ms stream or explicit practice data.
  push(row: Sample): CheckResult | undefined {
    if (this.phase === phases.length) throw Error('Signal check is complete.')
    this.filter.dsp_sample(this.channel, row.ch[this.channel])
    this.rms = this.filter.dsp_rms(this.channel)
    this.frames++
    // Allow 500 ms for responding and settling, then take 15 non-overlapping
    // 100 ms RMS windows. A single spike shouldn't stand in for a held gesture.
    const elapsed = (((this.frames - 1) % phaseFrames) + 1) * protocol.stepMs
    if (elapsed > 500 && elapsed % 100 === 0) this.windows.push(this.rms)
    if (this.progress !== 0) return
    this.levels.push(median(this.windows))
    this.windows.length = 0
    if (this.phase !== phases.length) return
    const [rest, hold, release] = this.levels
    return {
      levels: this.levels,
      outcome: hold <= rest * 1.5 + 1 ? 'weak' : release >= (hold + rest) / 2 ? 'held' : 'released',
    }
  }
}
