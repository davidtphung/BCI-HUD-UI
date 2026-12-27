import { blank, type Frame } from '../adapters/SignalAdapter'
import { protocol as p } from '../recorder/protocol'
import { format, type Dataset } from './model'
import { openBCI } from './openbci'

const identity = ({ config }: Dataset) => ({
  format,
  simulated: true as const,
  scenario: config.id,
  seed: config.seed,
  sample_rate_hz: p.hz,
  units: 'µV' as const,
})

export function recording(data: Dataset) {
  return {
    ...identity(data),
    source: 'Example' as const,
    complete: true as const,
    protocol: p,
    summary: data.summary,
    metrics: data.metrics,
    segments: data.segments.map((s) => s.log()),
    annotations: data.annotations,
  }
}

// Spring Lab takes normalized cursor coordinates. The path is an illustration,
// independent of EXG. Only events from the recorder's detector can commit.
export function playback(data: Dataset) {
  const frames: Frame[] = data.segments.flatMap((s) =>
    s.frames.map((f) => {
      const t = f.t_ms / 1000
      const x = 0.5 + 0.33 * Math.cos(1.3 * t)
      const y = 0.5 + 0.28 * Math.sin(2.6 * t)
      return {
        ...blank('Playback', f.t_ms),
        x: +x.toFixed(5),
        y: +y.toFixed(5),
        ch: f.ch,
        intent_energy: s.thresholdUv ? +Math.min(1, f.rms_uv / s.thresholdUv).toFixed(5) : 0,
        commit_pulse: f.pulse,
        trigger_state: f.pulse ? ('commit' as const) : null,
      }
    }),
  )
  return { ...identity(data), synthetic: true, runs: [{ complete: true, frames }] }
}

export function samplesCsv(data: Dataset) {
  const rows = [
    'scenario,simulated,t_ms,segment,condition,task,local_ms,ch1_uv,ch2_uv,ch3_uv,ch4_uv,switch_ch,rms_uv,threshold_uv,pulse',
  ]
  data.segments.forEach((s, i) => {
    s.frames.forEach((f, j) =>
      rows.push(
        [
          data.config.id,
          1,
          f.t_ms,
          i + 1,
          s.condition,
          s.task,
          j * p.stepMs - p.leadMs,
          ...f.ch,
          s.settings.channel,
          f.rms_uv.toFixed(6),
          s.thresholdUv?.toFixed(6) ?? '',
          +f.pulse,
        ].join(','),
      ),
    )
  })
  return rows.join('\n') + '\n'
}

export function labelsCsv(data: Dataset) {
  const rows = data.annotations.map((e) =>
    [data.config.id, 1, e.segment, e.index, e.start_ms, e.end_ms, e.kind, e.amplitude_uv, e.pitch].join(
      ',',
    ),
  )
  return (
    'scenario,simulated,segment,index,start_ms,end_ms,kind,amplitude_uv,pitch\n' + rows.join('\n') + '\n'
  )
}

export function wire(data: Dataset) {
  // 4 samples per 20 ms message. This is a synthetic transport fixture only.
  return data.segments.flatMap((s) =>
    s.frames.map(({ t_ms, ch }) => ({
      board: 'Synthetic' as const,
      board_id: -1 as const,
      hz: p.hz,
      t_ms,
      packet: (t_ms / p.stepMs) % 256,
      brainflow_ms: t_ms,
      ch,
    })),
  )
}

export function wireLines(data: Dataset) {
  const rows = wire(data)
  const messages = []
  for (let i = 0; i < rows.length; i += 4) messages.push(JSON.stringify(rows.slice(i, i + 4)))
  return messages.join('\n') + '\n'
}

export const exportsByName = {
  'recording.json': {
    title: 'Recorder JSON',
    hint: 'All five blocks and the session report',
    make: (d: Dataset) => JSON.stringify(recording(d)),
  },
  'playback.json': {
    title: 'Spring Lab JSON',
    hint: 'Cursor animation and switch events',
    make: (d: Dataset) => JSON.stringify(playback(d)),
  },
  'samples.csv': { title: 'Samples CSV', hint: 'Raw µV, filtered RMS and pulses', make: samplesCsv },
  'events.csv': {
    title: 'Events CSV',
    hint: 'Cues, intended gestures, artifacts and notes',
    make: labelsCsv,
  },
  'bridge.jsonl': { title: 'Bridge JSONL', hint: 'Synthetic WebSocket messages', make: wireLines },
  'openbci.txt': {
    title: 'OpenBCI GUI',
    hint: 'Synthetic playback · 4 channels at 200 Hz',
    make: openBCI,
  },
} as const
