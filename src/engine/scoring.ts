import type { SpringAndIntentEngine } from './SpringAndIntentEngine'
import type { Frame } from '../adapters/SignalAdapter'

export type EventLog = ReturnType<SpringAndIntentEngine['record']> & {
  target: string
  selected: string
  undone?: boolean
  correction_ms?: number
  confidence: number
}
export interface Run {
  mode: string
  label: string
  grid: number
  start: number
  duration: number
  events: EventLog[]
  frames: Frame[]
  settings: Record<string, unknown>
  guided: boolean
  complete: boolean
  missed: number
}
export const bps = (correct: number, incorrect: number, grid: number, nClick = 1) =>
  (Math.log2(nClick * grid ** 2 - 1) * Math.max(correct - incorrect, 0)) / 60
export function median(list: number[]) {
  const a = list.slice().sort((a, b) => a - b)
  return a.length ? (a[Math.floor((a.length - 1) / 2)] + a[Math.floor(a.length / 2)]) / 2 : 0
}
export function stats(r: Run) {
  const hits = r.events.filter((e) => !e.false_clicks && !e.undone)
  const errors = r.events.reduce((n, e) => n + e.false_clicks, 0)
  const selections = r.events.length
  const shift = r.events.flatMap((e) => e.decoder_label_alignment_error_ms ?? [])
  const raw = bps(hits.length, errors, r.grid)
  const scale = 60000 / Math.max(1, r.duration)
  return {
    correct: hits.length,
    errors,
    webGridBPS: raw,
    effectiveBPS: raw * scale,
    falsePerMinute: errors * scale,
    medianMs: median(hits.map((e) => e.selection_ms)),
    correctionMs: median(r.events.flatMap((e) => e.correction_ms ?? [])),
    travel: r.events.reduce((v, e) => v + e.travel_distance_px, 0),
    shiftMs: shift.length ? median(shift) : null,
    errorRate: selections ? errors / selections : 0,
    dropped: r.frames.filter((f) => f.packet_dropped).length,
    missed: r.missed,
  }
}
export function undo(r: Run, time: number) {
  const last = r.events.at(-1)
  if (!last || last.undone || time - last.commit_ms > 3000) return false
  last.undone = true
  last.correction_ms = Math.round(time - last.commit_ms)
  return !last.false_clicks
}
