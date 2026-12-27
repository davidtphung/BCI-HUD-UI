import { Fallback } from '../engine/dsp'
import { median } from '../engine/scoring'
import { protocol, type Sample, type Settings } from './protocol'

export const phases = ['Rest', 'Hold', 'Release'] as const
export const channelNumbers = [1, 2, 3, 4] as const
export const flatRangeUv = 0.1
const phaseFrames = 2 * protocol.hz

export type ChannelReading = {
  levels: number[]
  outcome: 'weak' | 'held' | 'released'
  flat: boolean
}
export type CheckResult = ChannelReading & { channels: ChannelReading[] }

function assess(levels: number[], flat: boolean): ChannelReading {
  const [rest, hold, release] = levels
  return {
    levels,
    flat,
    outcome:
      flat || hold <= rest * 1.5 + 1 ? 'weak' : release >= (hold + rest) / 2 ? 'held' : 'released',
  }
}

// An unscored preview. All four filters run on the same clock, one separate
// state per channel. No raw frames, routing decisions or learned thresholds
// are carried into a recording.
export class Rehearsal {
  private readonly filter = new Fallback()
  private readonly tracks = channelNumbers.map(() => ({
    windows: [] as number[],
    levels: [] as number[],
    min: Infinity,
    max: -Infinity,
  }))
  private readonly channel: number
  private frames = 0
  constructor(settings: Settings) {
    this.channel = settings.channel - 1
    this.filter.dsp_reset(settings.notch)
  }
  get levels() {
    return this.tracks[this.channel].levels
  }
  get rms() {
    return this.filter.dsp_rms(this.channel)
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
    const elapsed = ((this.frames % phaseFrames) + 1) * protocol.stepMs
    this.frames++
    for (let i = 0; i < 4; i++) {
      const track = this.tracks[i]
      track.min = Math.min(track.min, row.ch[i])
      track.max = Math.max(track.max, row.ch[i])
      this.filter.dsp_sample(i, row.ch[i])
      // Allow 500 ms to respond, then collect 15 non-overlapping 100 ms RMS
      // windows. A single spike should not count as a sustained gesture.
      if (elapsed > 500 && elapsed % 100 === 0) track.windows.push(this.filter.dsp_rms(i))
      if (this.progress === 0) {
        track.levels.push(median(track.windows))
        track.windows.length = 0
      }
    }
    if (this.phase !== phases.length) return
    const channels = this.tracks.map(({ levels, min, max }) => assess(levels, max - min < flatRangeUv))
    return { ...channels[this.channel], channels }
  }
}

export function recorderSettings(search: string): Settings {
  const params = new URLSearchParams(search)
  return {
    channel: channelNumbers.find((c) => String(c) === params.get('channel')) ?? 1,
    notch: params.get('notch') === '50' ? 50 : 60,
  }
}
