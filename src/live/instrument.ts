import type { Channels } from '../adapters/SignalAdapter'
import { Fallback } from '../engine/dsp'
import type { Predictor } from './model'

export const indices = [0, 1, 2, 3] as const
export const keys = ['A', 'S', 'D', 'F']
export const sampleRate = 200
export const defaultNotes = [60, 64, 67, 72]
export const presets = {
  'C major': defaultNotes,
  'A minor': [57, 60, 64, 69],
  'Open fifths': [48, 55, 62, 69],
  'D minor 7': [50, 57, 60, 65],
}
export function noteName(midi: number) {
  return (
    ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'][midi % 12] +
    (Math.floor(midi / 12) - 1)
  )
}

export type Profile = {
  rest_uv: number
  active_uv: number
  spill_uv: number
  status: 'ready' | 'weak' | 'flat' | 'overlap'
}
export interface Voice {
  midi: number
  muted: boolean
  threshold: number // fraction between the measured floor and active RMS
  profile: Profile | null
}
export function voices(practice: boolean): Voice[] {
  return defaultNotes.map((midi) => ({
    midi,
    muted: false,
    threshold: 0.45,
    profile: practice ? { rest_uv: 2, active_uv: 48, spill_uv: 2, status: 'ready' } : null,
  }))
}

export function thresholds(voice: Voice, learned = false) {
  const p = voice.profile
  if (!p || p.status !== 'ready') return null
  if (learned) return { on: voice.threshold, off: voice.threshold * 0.55 }
  const floor = Math.max(p.rest_uv, p.spill_uv)
  const on = floor + (p.active_uv - floor) * voice.threshold
  return { on, off: p.rest_uv + (on - p.rest_uv) * 0.55 }
}

// One gesture at a time. Measure each muscle against the same lead at rest
// and during the other three gestures. Ignore cue transitions and settling.
const restLength = 3 * sampleRate
const gestureLength = 3 * sampleRate
export const calibrationLength = restLength + 4 * gestureLength
export function calibrationCue(n: number) {
  if (n < restLength) return { channel: -1, remaining: restLength - n, next: 0 }
  const step = Math.floor((n - restLength) / gestureLength)
  const offset = (n - restLength) % gestureLength
  if (offset < 2 * sampleRate) return { channel: step, remaining: 2 * sampleRate - offset, next: -1 }
  return { channel: -1, remaining: gestureLength - offset, next: step === 3 ? -1 : step + 1 }
}
function quantile(values: number[], p: number) {
  return values.sort((a, b) => a - b)[Math.floor(p * values.length)]
}
export class Calibration {
  frames = 0
  private quiet = indices.map(() => [] as number[])
  private holds = indices.map(() => indices.map(() => [] as number[]))
  add(levels: number[]): Profile[] | null {
    const n = this.frames++
    if (n >= sampleRate && n < restLength) indices.forEach((i) => this.quiet[i].push(levels[i]))
    const { channel, remaining } = calibrationCue(n)
    if (channel >= 0 && remaining <= 1.5 * sampleRate && remaining > sampleRate * 0.2)
      indices.forEach((i) => this.holds[channel][i].push(levels[i]))
    if (this.frames !== calibrationLength) return null
    return indices.map((i) => {
      const rest_uv = quantile(this.quiet[i], 0.9)
      const active_uv = quantile(this.holds[i][i], 0.5)
      const spill_uv = Math.max(
        ...indices.filter((j) => j !== i).map((j) => quantile(this.holds[j][i], 0.75)),
      )
      const status =
        Math.max(active_uv, rest_uv, spill_uv) < 0.1
          ? 'flat'
          : active_uv < rest_uv * 1.5 + 1
            ? 'weak'
            : active_uv < spill_uv * 1.15 + 0.5
              ? 'overlap'
              : 'ready'
      return { rest_uv, active_uv, spill_uv, status }
    })
  }
}

// 100 ms rolling RMS. Independent Schmitt gates permit chords. Require
// a release following calibration, any route change, or a flat lead.
export class Instrument {
  predictor?: Predictor
  private dsp = new Fallback()
  private open = indices.map(() => false)
  private armed = indices.map(() => false)
  private dwell = indices.map(() => 0)
  private last = indices.map(() => NaN)
  private unchanged = indices.map(() => 0)
  levels = indices.map(() => 0)
  flat = indices.map(() => false)
  flatMask = 0
  mask = 0
  constructor(public notch: 50 | 60 = 60) {
    this.dsp.dsp_reset(notch)
  }
  disarm() {
    this.predictor?.reset()
    this.open.fill(false)
    this.armed.fill(false)
    this.dwell.fill(0)
    this.mask = 0
  }
  step(ch: Channels, settings: Voice[], play = true) {
    this.predictor?.push(ch)
    let mask = 0
    this.flatMask = 0
    for (const i of indices) {
      this.dsp.dsp_sample(i, ch[i])
      this.levels[i] = this.dsp.dsp_rms(i)
      const value = this.predictor?.probability[i] ?? this.levels[i]
      this.unchanged[i] = this.last[i] === ch[i] ? this.unchanged[i] + 1 : 0
      this.last[i] = ch[i]
      this.flat[i] = this.unchanged[i] >= sampleRate / 2
      if (this.flat[i]) this.flatMask |= 1 << i
      const limits = thresholds(settings[i], !!this.predictor)
      if (
        !play ||
        !limits ||
        settings[i].muted ||
        this.flat[i] ||
        (this.predictor && !this.predictor.ready)
      ) {
        this.armed[i] = this.open[i] = false
        this.dwell[i] = 0
        continue
      }
      const active = this.open[i]
      if (!this.armed[i]) {
        if (value <= limits.off) this.armed[i] = true
        continue
      }
      const sustained = active ? value <= limits.off : value >= limits.on
      this.dwell[i] = sustained ? this.dwell[i] + 1 : 0
      if (this.dwell[i] >= (active ? 10 : 6)) {
        this.open[i] = !active
        this.dwell[i] = 0
      }
      if (this.open[i]) mask |= 1 << i
    }
    return (this.mask = mask)
  }
}

// Keyboard/touch rehearsal is a separate source. It never fills in a real
// frame. Generate a deterministic AC signal with a different phase per lead.
export function practiceRow(n: number, held: number): Channels {
  return indices.map((i) => {
    const phase = (n * 2 * Math.PI) / sampleRate
    const level = held & (1 << i) ? 92 + 9 * Math.sin(phase * 1.5 + i) : 2
    return (
      level * (Math.sin(phase * (29 + i * 4) + i) + 0.3 * Math.sin(phase * (68 + i * 3))) +
      0.8 * Math.sin(phase * (7 + i)) +
      0.5 * Math.sin(phase * 60)
    )
  }) as Channels
}
