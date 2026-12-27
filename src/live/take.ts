import type { Channels } from '../adapters/SignalAdapter'
import type { Sample } from '../recorder/protocol'
import { indices, sampleRate, type Voice } from './instrument'

export type Mode = 'free' | 'solo' | 'chords'
export type Source = 'Ganglion' | 'Practice'
export const limit = 5 * 60 * sampleRate
export const span = 2 * sampleRate
export const programs: Record<Mode, number[][]> = {
  free: [],
  solo: [
    [1, 2, 4, 8],
    [4, 1, 8, 2],
    [8, 4, 2, 1],
  ],
  chords: [
    [1, 2, 3, 4, 8, 12],
    [4, 1, 5, 8, 2, 10],
    [8, 4, 6, 2, 1, 9],
  ],
}
export type Cue = {
  round: number
  trial: number
  start: number
  end: number
  target_mask: number
  presented_ms: number | null
}
export function score(mode: Mode): Cue[] {
  const cues: Cue[] = []
  programs[mode].forEach((order, round) => {
    order.forEach((target) => {
      const trial = cues.length / 2 + 1
      for (const target_mask of [0, target]) {
        const start = cues.length * span
        cues.push({ round: round + 1, trial, start, end: start + span, target_mask, presented_ms: null })
      }
    })
  })
  return cues
}
export function duration(mode: Mode) {
  return mode === 'free' ? limit : programs[mode].flat().length * 2 * span
}

export type LiveFrame = {
  t_ms: number
  received_ms: number
  ch: Channels
  packet?: number
  brainflow_ms?: number
  voices: number
}
export interface Take {
  schema: 'telepathy-ganglion-live/1'
  id: string
  source: Source
  scripted: boolean
  board_id: 1 | 46 | null
  sample_rate_hz: 200
  channels: ['CH1', 'CH2', 'CH3', 'CH4']
  unit: 'µV'
  mode: Mode
  status: 'complete' | 'partial' | 'interrupted'
  reason: string
  notch_hz: 50 | 60
  mapper: 'rms' | 'torch'
  settings: Voice[]
  cues: Cue[]
  excluded_trials: number[]
  samples: LiveFrame[]
}
export type Setup = Pick<
  Take,
  'source' | 'board_id' | 'scripted' | 'mode' | 'notch_hz' | 'settings' | 'mapper'
>

export class Capture {
  data: Take
  length: number
  private firstArrival?: number
  private firstTick?: number
  constructor(setup: Setup, id: string) {
    if (
      (setup.source === 'Ganglion') !== (setup.board_id === 1 || setup.board_id === 46) ||
      (setup.scripted && (setup.source !== 'Practice' || setup.mode === 'free'))
    )
      throw Error('Invalid source')
    this.length = duration(setup.mode)
    this.data = {
      ...structuredClone(setup),
      schema: 'telepathy-ganglion-live/1',
      id,
      sample_rate_hz: 200,
      channels: ['CH1', 'CH2', 'CH3', 'CH4'],
      unit: 'µV',
      cues: score(setup.mode),
      excluded_trials: [],
      samples: [],
      status: 'partial',
      reason: 'In progress',
    }
  }
  get nextCue() {
    return this.data.cues[Math.floor(this.data.samples.length / span)]
  }
  // Browser presentation is approximate. Samples have their own immutable
  // 5 ms clock, independent of wall-clock latency and presentation frames.
  present(receivedNow: number) {
    const cue = this.data.cues[Math.floor((this.data.samples.length - 1) / span)]
    if (cue && cue.presented_ms === null && this.firstArrival !== undefined) {
      cue.presented_ms = Math.round((receivedNow - this.firstArrival) * 100) / 100
    }
  }
  append(row: Sample, voices: number) {
    const take = this.data
    const n = take.samples.length
    this.firstTick ??= row.t_ms
    this.firstArrival ??= row.received_ms
    if (
      n >= this.length ||
      row.t_ms - this.firstTick !== n * 5 ||
      (row.board_id ?? null) !== take.board_id ||
      (take.source === 'Ganglion' && (row.packet === undefined || row.brainflow_ms === undefined))
    )
      throw Error('The stream changed during the recording.')
    const frame: LiveFrame = {
      t_ms: n * 5,
      received_ms: Math.round((row.received_ms - this.firstArrival) * 100) / 100,
      ch: [...row.ch],
      voices,
    }
    if (take.source === 'Ganglion') {
      frame.packet = row.packet
      frame.brainflow_ms = row.brainflow_ms
    }
    take.samples.push(frame)
    return n + 1 === this.length
  }
  finish(interruption = '') {
    const take = this.data
    const n = take.samples.length
    take.status = interruption
      ? 'interrupted'
      : n === this.length || take.mode === 'free'
        ? 'complete'
        : 'partial'
    take.reason = interruption || (n === this.length ? 'End of take' : 'Stopped by player')
    take.cues = take.cues.filter((c) => c.start < n).map((c) => ({ ...c, end: Math.min(n, c.end) }))
    return take
  }
}

export type PlayedNote = { channel: number; midi: number; start: number; end: number }
// Notes are the actual gate decisions. They are never used as training labels.
export function playedNotes(take: Take) {
  const notes: PlayedNote[] = []
  for (const i of indices) {
    let start = -1
    for (let n = 0; n <= take.samples.length; n++) {
      if ((take.samples[n]?.voices ?? 0) & (1 << i)) {
        if (start < 0) start = n
      } else if (start >= 0) {
        notes.push({ channel: i + 1, midi: take.settings[i].midi, start, end: n })
        start = -1
      }
    }
  }
  return notes.sort((a, b) => a.start - b.start)
}

export function filename(take: Take) {
  return 'telepathy-ganglion-live-' + take.source.toLowerCase() + '-' + take.mode + '-' + take.id
}
