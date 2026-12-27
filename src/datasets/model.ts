import type { Channels } from '../adapters/SignalAdapter'
import {
  compare,
  emptyRound,
  midpoint,
  pitch,
  position,
  protocol as p,
  Segment,
  type Settings,
  type Summary,
  type Task,
} from '../recorder/protocol'

export const format = 'telepathy-simulation/1' as const
export const presets = [
  {
    id: 'quiet',
    title: 'Quiet gestures',
    description: 'Some gestures fall below 40 µV. Lower the threshold to recover the missing notes.',
    seed: 143,
    channel: 1,
    notch: 60,
    mains: 3,
    hold: 68,
    strong: 96,
    soft: 51,
  },
  {
    id: 'clean',
    title: 'Clean reference',
    description: 'Strong, isolated gestures provide a control. Both thresholds should catch every cue.',
    seed: 211,
    channel: 3,
    notch: 60,
    mains: 2,
    hold: 88,
    strong: 106,
    soft: 87,
  },
  {
    id: 'artifacts',
    title: 'Unwanted clicks',
    description:
      'Small disturbances land in rests. A lower threshold also lets those movements through.',
    seed: 307,
    channel: 2,
    notch: 50,
    mains: 6,
    hold: 68,
    strong: 106,
    soft: 91,
  },
  {
    id: 'mains',
    title: 'Mains hum',
    description:
      'A 50 Hz tone runs through all four channels. Compare the raw trace with the filtered RMS.',
    seed: 401,
    channel: 4,
    notch: 50,
    mains: 72,
    hold: 82,
    strong: 119,
    soft: 54,
  },
  {
    id: 'repeat',
    title: 'Double taps',
    description:
      'Two bursts arrive in one cue. Watch the 350 ms lockout suppress close taps and admit late ones.',
    seed: 509,
    channel: 1,
    notch: 60,
    mains: 5,
    hold: 76,
    strong: 103,
    soft: 58,
  },
] as const satisfies readonly (Settings & {
  id: string
  title: string
  description: string
  seed: number
  mains: number
  hold: number
  strong: number
  soft: number
})[]
export type Preset = (typeof presets)[number]
export const blockNames = [
  'Before · cues',
  'Before · music',
  'Calibration',
  'After · cues',
  'After · music',
]
const tasks = ['targets', 'music', 'calibration', 'targets', 'music'] as const
export type Annotation = {
  segment: number
  start_ms: number
  end_ms: number
  index: number
  kind: 'select' | 'rest' | 'slot' | 'hold' | 'gesture' | 'artifact' | 'pulse' | 'note'
  amplitude_uv: number | null
  pitch: number | null
}

// The schedule is independent of threshold crossings. "gesture" marks intended
// selections. Deliberately unwanted bursts have their own ground-truth label.
export function schedule(config: Preset, segment: number, start: number, task: Task) {
  const events: Annotation[] = []
  const add = (
    index: number,
    kind: Annotation['kind'],
    t: number,
    length: number,
    amplitude_uv: number | null = null,
  ) =>
    events.push({
      segment,
      index: index + 1,
      kind,
      start_ms: start + t,
      end_ms: start + t + length,
      amplitude_uv,
      pitch: task === 'music' ? pitch(index) : null,
    })
  if (task === 'calibration') {
    add(0, 'rest', 0, p.calibrationMs / 2)
    add(1, 'hold', p.calibrationMs / 2, p.calibrationMs / 2, config.hold)
  } else if (task === 'targets') {
    p.targets.forEach((go, i) => {
      const t = i * p.targetMs
      add(i, go ? 'select' : 'rest', t, p.targetMs)
      const onset = t + [295, 380, 515, 360, 435, 310, 490, 420][i]
      if (go) add(i, 'gesture', onset, 190, [2, 5, 7].includes(i) ? config.soft : config.strong)
      if (!go && config.id === 'artifacts') add(i, 'artifact', onset, 170, 48)
      if (config.id === 'repeat' && (i === 0 || i === 3))
        add(i, 'artifact', onset + (i === 0 ? 275 : 520), 190, config.strong)
    })
  } else {
    for (let i = 0; i < p.slots; i++) {
      const t = i * p.slotMs
      add(i, 'slot', t, p.slotMs)
      if ([0, 1, 2, 5, 7, 8, 10, 11, 13, 15].includes(i))
        add(i, 'gesture', t + 130, 180, [1, 5, 8, 13].includes(i) ? config.soft : config.strong)
      if (config.id === 'artifacts' && (i === 3 || i === 12)) add(i, 'artifact', t + 255, 150, 49)
      if (config.id === 'repeat' && (i === 0 || i === 7))
        add(i, 'artifact', t + (i === 0 ? 405 : 590), 170, config.strong)
    }
  }
  return events
}

const tau = 2 * Math.PI
function waveform(config: Preset, task: Task, events: Annotation[]) {
  let state = config.seed + tasks.indexOf(task)
  const random = () => {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0
    return state / 4294967296 - 0.5
  }
  const bursts = events.filter((e) => e.amplitude_uv !== null)
  let next = 0
  return (local: number, time: number): Channels => {
    const t = local / p.hz
    while (next < bursts.length && time >= bursts[next].end_ms) next++
    const burst = bursts[next]
    const envelope =
      burst && time >= burst.start_ms
        ? burst.amplitude_uv! * Math.min(1, (time - burst.start_ms) / 20, (burst.end_ms - time) / 25)
        : 0
    const carrier = Math.sin(tau * 25 * t) + 0.24 * Math.sin(tau * 37 * t)
    function sample(c: number) {
      const signal = envelope * carrier * (c === config.channel ? 1 : 0.035)
      const hum = config.mains * Math.sin(tau * config.notch * t + c)
      const drift = 4 * Math.sin(tau * 0.23 * t + c)
      const noise = 3 * Math.sin(tau * (7 + c) * t) + 2.5 * (random() + random() + random())
      return Math.round((signal + hum + drift + noise) * 1000) / 1000
    }
    return [sample(1), sample(2), sample(3), sample(4)]
  }
}

// Rewind the signal generator for the matching after blocks and preserve the
// global clock. Both conditions see bit-identical inputs, including noise.
export function simulate(config: Preset) {
  const settings: Settings = { channel: config.channel, notch: config.notch }
  const segments: Segment[] = []
  const annotations: Annotation[] = []
  let t_ms = 0
  for (const [i, task] of tasks.entries()) {
    const condition = i < 2 ? 'before' : i === 2 ? 'calibration' : 'after'
    const threshold = i < 2 ? p.baselineUv : i === 2 ? null : midpoint(segments[2].calibration!)
    const segment = new Segment(task, condition, settings, threshold)
    const events = schedule(config, i + 1, t_ms + p.leadMs, task)
    const sample = waveform(config, task, events)
    while (!segment.complete) {
      const index = position(task, segment.elapsed)
      const note = segment.push({ t_ms, received_ms: t_ms, ch: sample(segment.frames.length, t_ms) })
      if (segment.frames.at(-1)!.pulse) {
        const pulse: Annotation = {
          segment: i + 1,
          index: index + 1,
          start_ms: t_ms,
          end_ms: t_ms + p.stepMs,
          kind: 'pulse',
          amplitude_uv: null,
          pitch: null,
        }
        events.push(pulse)
        if (note !== undefined) events.push({ ...pulse, kind: 'note', pitch: note })
      }
      t_ms += p.stepMs
    }
    if (task === 'calibration' && !segment.calibration) throw Error('Simulated calibration failed.')
    segments.push(segment)
    annotations.push(...events.sort((a, b) => a.start_ms - b.start_ms))
  }
  const round = (i: number) => ({
    ...emptyRound(),
    targetPulseMs: segments[i].pulses,
    musicPulseMs: segments[i + 1].pulses,
  })
  const summary: Summary = {
    version: p.version,
    source: 'Example',
    settings,
    calibration: segments[2].calibration!,
    before: round(0),
    after: round(3),
  }
  return { config, segments, annotations, summary, metrics: compare(summary), durationMs: t_ms }
}

export type Dataset = ReturnType<typeof simulate>
