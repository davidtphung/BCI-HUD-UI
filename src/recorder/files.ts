import { channelsValid } from '../adapters/SignalAdapter'
import { follows } from './bridge'
import {
  compare,
  expectedFrames,
  midpoint,
  protocol as p,
  Segment,
  windows,
  type Round,
  type Sample,
  type Settings,
  type Summary,
} from './protocol'

const key = 'telepathy:ganglion:handoff:v1'
const invalid = 'Choose a complete Telepathy Ganglion summary or recording.'
function check(value: unknown): asserts value {
  if (!value) throw Error(invalid)
}
function timed(values: unknown, limit: number) {
  check(Array.isArray(values) && values.length <= limit / 350 + 1)
  return values.map((v, i) => {
    check(
      Number.isSafeInteger(v) &&
        v >= 0 &&
        v < limit &&
        v % p.stepMs === 0 &&
        (i === 0 || v - values[i - 1] >= 350),
    )
    return v as number
  })
}
function rating(value: unknown) {
  check(
    value === null ||
      (typeof value === 'number' && Number.isInteger(value) && value >= 0 && value <= 10),
  )
  return value
}
function parseRound(value: unknown): Round {
  const r = value as Partial<Round>
  check(r)
  return {
    targetPulseMs: timed(r.targetPulseMs, windows.targets),
    musicPulseMs: timed(r.musicPulseMs, windows.music),
    fatigueStart: rating(r.fatigueStart),
    fatigueEnd: rating(r.fatigueEnd),
  }
}

// Only extract the minimum summary. Never trust file-provided scores, captions,
// participant details or arbitrary metadata, including in a full raw recording.
export function readSummary(value: unknown): Summary {
  const file = value as { complete?: boolean; summary?: unknown }
  check(file && file.complete !== false)
  const r = (file.summary ?? value) as Partial<Summary>
  check(
    r.version === p.version &&
      (r.source === 'Ganglion' || r.source === 'Example' || r.source === 'Practice'),
  )
  const s = r.settings as Settings
  check(s && [1, 2, 3, 4].includes(s.channel) && [50, 60].includes(s.notch))
  check(r.calibration)
  const { restUv, activeUv } = r.calibration
  check(
    Number.isFinite(restUv) &&
      restUv >= 0 &&
      Number.isFinite(activeUv) &&
      activeUv <= 1e10 &&
      activeUv > restUv * 1.5 + 1,
  )
  const before = parseRound(r.before),
    after = parseRound(r.after)
  if (r.source === 'Example')
    check([before, after].every((s) => s.fatigueStart === null && s.fatigueEnd === null))
  return {
    version: r.version,
    source: r.source,
    settings: { channel: s.channel, notch: s.notch },
    calibration: { restUv, activeUv },
    before,
    after,
  }
}
export type Review = { summary: Summary; segments?: Segment[] }

// On a raw import, recompute the complete signal path from the four channels.
// A summary alone can only be rescored from the switch times it contains.
export function readRecording(value: unknown): Review {
  const summary = readSummary(value)
  const raw = value as { segments?: unknown; source?: unknown; complete?: unknown; simulated?: unknown }
  if (raw.segments === undefined) return { summary }
  check(
    Array.isArray(raw.segments) &&
      raw.segments.length === 5 &&
      raw.complete === true &&
      raw.source === summary.source &&
      (summary.source === 'Example' ? raw.simulated === true : raw.simulated === undefined),
  )
  const { settings } = summary
  const order = ['targets', 'music', 'calibration', 'targets', 'music'] as const
  let last: Sample | undefined
  const segments = raw.segments.map((log, i) => {
    const condition = i < 2 ? 'before' : i === 2 ? 'calibration' : 'after'
    const task = order[i]
    check(
      log?.condition === condition &&
        log.task === task &&
        log.complete === true &&
        Array.isArray(log.frames) &&
        log.frames.length === expectedFrames(task),
    )
    const uv = i < 2 ? p.baselineUv : i === 2 ? null : midpoint(summary.calibration)
    const segment = new Segment(task, condition, settings, uv)
    for (const entry of log.frames) {
      check(
        entry &&
          channelsValid(entry.ch) &&
          Number.isSafeInteger(entry.t_ms) &&
          entry.t_ms >= 0 &&
          Number.isFinite(entry.received_ms) &&
          entry.received_ms >= 0,
      )
      const { t_ms, received_ms, ch, board_id, packet, brainflow_ms } = entry
      if (summary.source === 'Example') {
        check(
          board_id === undefined &&
            packet === undefined &&
            brainflow_ms === undefined &&
            t_ms === (last ? last.t_ms + p.stepMs : 0) &&
            received_ms === t_ms,
        )
      }
      const row: Sample = { t_ms, received_ms, ch: [ch[0], ch[1], ch[2], ch[3]] }
      const within = segment.frames.length > 0
      if (last) {
        check(last.t_ms < t_ms && last.received_ms <= received_ms)
        if (within) check(t_ms - last.t_ms === p.stepMs)
      }
      if (summary.source === 'Ganglion') {
        check(
          (board_id === 1 || board_id === 46) &&
            Number.isSafeInteger(packet) &&
            packet >= 0 &&
            packet <= 200 &&
            Number.isFinite(brainflow_ms) &&
            brainflow_ms >= 0,
        )
        if (last) {
          check(last.board_id === board_id)
          if (within) {
            check(
              received_ms - last.received_ms <= 350 &&
                (packet === last.packet
                  ? segment.frames.at(-2)?.packet !== packet
                  : follows(last.packet!, packet)),
            )
          }
        }
        row.board_id = board_id
        row.brainflow_ms = brainflow_ms
        row.packet = packet
      }
      segment.push(row)
      last = row
    }
    if (condition === 'calibration') {
      check(
        segment.calibration &&
          Math.abs(segment.calibration.restUv - summary.calibration.restUv) < 1e-6 &&
          Math.abs(segment.calibration.activeUv - summary.calibration.activeUv) < 1e-6,
      )
    } else {
      const times =
        task === 'targets' ? summary[condition].targetPulseMs : summary[condition].musicPulseMs
      check(times.length === segment.pulses.length && times.every((t, j) => t === segment.pulses[j]))
    }
    return segment
  })
  return { summary, segments }
}
export async function openSummary(file: File) {
  if (!window.isSecureContext) throw Error('Use HTTPS or localhost to open a session.')
  if (file.size > 12 * 1024 * 1024) throw Error('Choose a session file smaller than 12 MB.')
  try {
    return readRecording(JSON.parse(await file.text()))
  } catch {
    throw Error(invalid)
  }
}
export function saveJson(data: unknown, name: string) {
  const url = URL.createObjectURL(new Blob([JSON.stringify(data)], { type: 'application/json' }))
  const a = document.createElement('a')
  a.download = 'telepathy-ganglion-' + name + '.json'
  a.href = url
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 3000)
}
export function reportData(summary: Summary) {
  return { summary, protocol: p, metrics: compare(summary) }
}

// Explicit same-tab handoff only. Never put samples, ratings or IDs in URLs.
export function sendSummary(summary: Summary) {
  sessionStorage.setItem(key, JSON.stringify({ expires: Date.now() + 60000, summary }))
  location.assign('../case-study/#session')
}
export function takeSummary(): Summary | null {
  try {
    const text = sessionStorage.getItem(key)
    if (!text) return null
    sessionStorage.removeItem(key)
    const entry = JSON.parse(text)
    if (Number.isFinite(entry.expires) && entry.expires > Date.now()) return readSummary(entry)
  } catch {
    /* Storage may be disabled. Opening a local summary still works. */
  }
  return null
}
