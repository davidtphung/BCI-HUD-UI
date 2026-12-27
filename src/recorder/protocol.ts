import { Detector, Fallback } from '../engine/dsp'
import { median } from '../engine/scoring'
import type { Channels } from '../adapters/SignalAdapter'

// All phases use the same 5 ms bridge clock. In particular, neither rendering
// speed nor the time a browser took to deliver a packet changes a cue boundary.
export const protocol = {
  version: 'telepathy-ganglion/1',
  hz: 200,
  stepMs: 5,
  leadMs: 2000,
  targetMs: 1600,
  targets: [true, false, true, true, false, true, true, true],
  slotMs: 800,
  pitches: [0, 2, 3, 5], // C E G C′
  slots: 16,
  baselineUv: new Detector().threshold,
  calibrationMs: 10000,
} as const

const p = protocol
export const windows = {
  targets: p.targets.length * p.targetMs,
  music: p.slots * p.slotMs,
  calibration: p.calibrationMs,
}
export type Task = keyof typeof windows
export type Condition = 'before' | 'after'
export type Origin = 'Ganglion' | 'Practice' | 'Example'
export type Settings = { channel: 1 | 2 | 3 | 4; notch: 50 | 60 }
export type Sample = {
  t_ms: number
  ch: Channels
  received_ms: number
  board_id?: 1 | 46
  brainflow_ms?: number
  packet?: number
}
export type SampleLog = Sample & { rms_uv: number; pulse: boolean }
export type Calibration = { restUv: number; activeUv: number }
export type Round = {
  targetPulseMs: number[]
  musicPulseMs: number[]
  fatigueStart: number | null
  fatigueEnd: number | null
}
export type Summary = {
  version: typeof p.version
  source: Origin
  settings: Settings
  calibration: Calibration
  before: Round
  after: Round
}
export const emptyRound = (): Round => ({
  targetPulseMs: [],
  musicPulseMs: [],
  fatigueStart: null,
  fatigueEnd: null,
})
export const midpoint = (c: Calibration) => (c.restUv + c.activeUv) / 2
export const pitch = (slot: number) => p.pitches[slot % p.pitches.length]
export const expectedFrames = (task: Task) => (windows[task] + p.leadMs) / p.stepMs

export function position(task: Task, t: number) {
  if (t < 0) return -1
  return Math.floor(
    t / (task === 'calibration' ? p.calibrationMs / 2 : task === 'music' ? p.slotMs : p.targetMs),
  )
}

/** One uninterrupted segment, including the unscored lead-in. The detector
 * sees lead-in samples so a gesture already held at time zero cannot score. */
export class Segment {
  readonly frames: SampleLog[] = []
  readonly pulses: number[] = []
  // Approximate cue presentation on the browser clock, separate from the
  // sample-clock windows used for scoring. No display latency is inferred.
  readonly cues: { index: number; sample_ms: number; ui_ms: number }[] = []
  private readonly filter = new Fallback()
  private readonly detector = new Detector()
  constructor(
    readonly task: Task,
    readonly condition: Condition | 'calibration',
    readonly settings: Settings,
    readonly thresholdUv: number | null,
  ) {
    this.filter.dsp_reset(settings.notch)
    if (task !== 'calibration') {
      if (thresholdUv === null || !Number.isFinite(thresholdUv) || thresholdUv <= 0)
        throw Error('Invalid switch threshold')
      this.detector.threshold = thresholdUv
      this.detector.status = 'Calibrated'
    }
  }
  get elapsed() {
    return this.frames.length * p.stepMs - p.leadMs
  }
  get complete() {
    return this.frames.length === expectedFrames(this.task)
  }
  get calibration(): Calibration | null {
    if (!this.complete || this.task !== 'calibration' || this.detector.status !== 'Calibrated')
      return null
    return { restUv: this.detector.rest, activeUv: this.detector.active }
  }
  get levels() {
    return { restUv: this.detector.rest, activeUv: this.detector.active }
  }
  get rms() {
    return this.frames.at(-1)?.rms_uv ?? 0
  }
  markCue(index: number, ui_ms: number) {
    if (
      this.complete ||
      index < 0 ||
      position(this.task, this.elapsed) !== index ||
      this.cues.at(-1)?.index === index
    )
      return
    this.cues.push({ index, sample_ms: this.elapsed, ui_ms: Math.round(ui_ms * 100) / 100 })
  }
  push(row: Sample) {
    if (this.complete) throw Error('This segment has ended.')
    const i = this.settings.channel - 1
    const t = this.elapsed
    this.filter.dsp_sample(i, row.ch[i])
    const rms = this.filter.dsp_rms(i)
    if (this.task === 'calibration' && t === 0) this.detector.start()
    const pulse = this.detector.step(t, rms, 0) && t >= 0
    this.frames.push({ ...row, rms_uv: rms, pulse })
    if (!pulse) return
    this.pulses.push(t)
    // Only the first crossing in a slot creates a note. Preserve duplicates
    // in the raw event list, including selections during rest cues.
    if (this.task === 'music') {
      const slot = Math.floor(t / p.slotMs)
      if (Math.floor((this.pulses.at(-2) ?? -1) / p.slotMs) !== slot) return pitch(slot)
    }
  }
  log() {
    return {
      task: this.task,
      condition: this.condition,
      thresholdUv: this.thresholdUv,
      leadMs: p.leadMs,
      complete: this.complete,
      pulsesMs: this.pulses,
      displayCues: this.cues,
      frames: this.frames,
    }
  }
}

// Replay the same recorded contraction with only the threshold changed.
// Never add these modeled events to a measured take or synthesize ratings.
export function replayThreshold(input: Segment, thresholdUv: number) {
  if (!input.complete || input.task === 'calibration')
    throw Error('Choose a complete performance segment.')
  const replay = new Segment(input.task, input.condition, input.settings, thresholdUv)
  for (const sample of input.frames) replay.push(sample)
  return replay
}

export function measure(round: Round) {
  const cues = p.targets.map((go, index) => {
    const times = round.targetPulseMs.filter((t) => Math.floor(t / p.targetMs) === index)
    return { go, times, correct: times.length === Number(go) }
  })
  const hits = cues.filter((c) => c.go && c.times.length > 0)
  const steps = Array.from({ length: p.slots }, (_, i) =>
    round.musicPulseMs.some((t) => Math.floor(t / p.slotMs) === i) ? pitch(i) : -1,
  )
  const notes = steps.filter((n) => n !== -1)
  const correct = cues.filter((c) => c.correct).length
  return {
    cues,
    correct,
    accuracy: (100 * correct) / p.targets.length,
    hits: hits.length,
    misses: cues.filter((c) => c.go && !c.times.length).length,
    extras: round.targetPulseMs.length - hits.length,
    medianMs: hits.length ? median(hits.map((c) => c.times[0] % p.targetMs)) : null,
    fatigueStart: round.fatigueStart,
    fatigueEnd: round.fatigueEnd,
    fatigueChange:
      round.fatigueStart === null || round.fatigueEnd === null
        ? null
        : round.fatigueEnd - round.fatigueStart,
    steps,
    notes: notes.length,
    unique: new Set(notes).size,
    bars: Array.from({ length: 4 }, (_, i) =>
      steps.slice(i * 4, i * 4 + 4).some((n) => n !== -1),
    ).filter(Boolean).length,
    repeats: round.musicPulseMs.length - notes.length,
  }
}

export const difference = (before: number | null, after: number | null) =>
  before === null || after === null ? null : after - before

export function compare(summary: Summary) {
  const a = measure(summary.before),
    b = measure(summary.after)
  return {
    before: a,
    after: b,
    delta: {
      accuracyPoints: b.accuracy - a.accuracy,
      extras: b.extras - a.extras,
      medianMs: difference(a.medianMs, b.medianMs),
      fatigueChange: difference(a.fatigueChange, b.fatigueChange),
      fatigueEnd: difference(a.fatigueEnd, b.fatigueEnd),
      notes: b.notes - a.notes,
      bars: b.bars - a.bars,
      unique: b.unique - a.unique,
    },
  }
}
