import type { Channels } from './SignalAdapter'

export const channelsValid = (a: unknown): a is Channels =>
  Array.isArray(a) && a.length === 4 && a.every((n) => Number.isFinite(n) && Math.abs(n) <= 1e9)

// BrainFlow may unpack two samples from one BLE packet. Firmware 2 uses
// 0 as an uncompressed reference, then 1–100 or 101–200. Firmware 3
// cycles 0–99 or 100–199. Support either compression mode at rollover.
export function follows(previous: number, next: number) {
  if (next === previous + 1) return true
  if (previous === 0) return next === 101
  if (previous === 99) return next === 0
  if (previous === 100) return next === 0 || next === 1
  if (previous === 199) return next === 100
  if (previous === 200) return next === 0 || next === 101
  return false
}

export type Board = 'Ganglion' | 'Synthetic' | 'Unknown'
export interface BridgeRow {
  board: Board
  board_id?: number
  hz?: number
  packet?: number
  t_ms?: number
  brainflow_ms?: number
  ch: Channels
  x?: unknown
  y?: unknown
  confidence?: unknown
}

export const staleMs = 350
const invalid = 'Invalid bridge data'
const gap = 'Sample gap'
const packetError = 'Packet sequence changed'

function parse(value: unknown): BridgeRow {
  const p = value as Partial<BridgeRow> & { packet_dropped?: unknown }
  if (!p || !channelsValid(p.ch) || (p.packet_dropped !== undefined && p.packet_dropped !== false))
    throw Error(invalid)
  const board = p.board === 'Ganglion' || p.board === 'Synthetic' ? p.board : 'Unknown'
  if (
    (p.hz !== undefined && p.hz !== 200) ||
    (p.t_ms !== undefined && (!Number.isSafeInteger(p.t_ms) || p.t_ms < 0)) ||
    (p.board_id !== undefined &&
      ((board === 'Ganglion' && p.board_id !== 1 && p.board_id !== 46) ||
        (board === 'Synthetic' && p.board_id !== -1))) ||
    (p.packet !== undefined &&
      (!Number.isSafeInteger(p.packet) || p.packet < 0 || (board === 'Ganglion' && p.packet > 200))) ||
    (p.brainflow_ms !== undefined && (!Number.isFinite(p.brainflow_ms) || p.brainflow_ms < 0))
  )
    throw Error(invalid)
  // Only local DSP can produce intent. Never forward commands, pulses or arbitrary payload fields.
  return {
    board,
    board_id: board === 'Unknown' ? undefined : p.board_id,
    t_ms: p.t_ms,
    packet: p.packet,
    hz: p.hz,
    brainflow_ms: p.brainflow_ms,
    ch: p.ch,
    x: p.x,
    y: p.y,
    confidence: p.confidence,
  }
}

function sameStream(a: BridgeRow, b: BridgeRow) {
  return (
    a.board === b.board &&
    a.board_id === b.board_id &&
    (a.t_ms === undefined) === (b.t_ms === undefined) &&
    (a.packet === undefined) === (b.packet === undefined) &&
    (a.brainflow_ms === undefined) === (b.brainflow_ms === undefined) &&
    a.hz === b.hz
  )
}

// A guard lives for one WebSocket. A rejected message ends the stream, including
// all queued rows, so neither calibration nor a trial can cross a discontinuity.
export class GanglionStream {
  private previous?: BridgeRow
  private repeated = false
  private anchor = 0
  private count = 0

  get board() {
    return this.previous?.board
  }
  get id() {
    return this.previous?.board_id
  }
  get legacy() {
    const p = this.previous
    return (
      p?.board === 'Ganglion' && [p.board_id, p.packet, p.hz, p.t_ms, p.brainflow_ms].includes(undefined)
    )
  }

  receive(data: unknown, now: number) {
    if (typeof data !== 'string' || data.length > 65536) throw Error(invalid)
    let raw: unknown
    try {
      raw = JSON.parse(data)
    } catch {
      throw Error(invalid)
    }
    const batch = Array.isArray(raw) ? raw : [raw]
    if (!batch.length || batch.length > staleMs / 5) throw Error(invalid)
    // Legacy studio bridges may only supply board + ch, optionally t_ms.
    // Once a field is supplied, silently dropping it would skip a check.
    return batch.map((item) => {
      const row = parse(item)
      const prev = this.previous
      if (prev) {
        if (!sameStream(row, prev)) throw Error('Bridge source changed')
        if (row.t_ms !== undefined && prev.t_ms !== undefined && row.t_ms - prev.t_ms !== 5)
          throw Error(gap)
        if (
          row.brainflow_ms !== undefined &&
          prev.brainflow_ms !== undefined &&
          (row.brainflow_ms < prev.brainflow_ms - 5 || row.brainflow_ms > prev.brainflow_ms + staleMs)
        )
          throw Error(gap)
        // The 250 Hz synthetic input is resampled at 200 Hz, so skipped
        // synthetic packet numbers are expected. Only inspect hardware packets.
        if (row.board === 'Ganglion' && row.packet !== undefined && prev.packet !== undefined) {
          const repeated = row.packet === prev.packet
          if (repeated ? this.repeated : !follows(prev.packet, row.packet)) throw Error(packetError)
          this.repeated = repeated
        }
      }
      if (this.count === 0) this.anchor = now
      if (++this.count === 200) {
        const elapsed = now - this.anchor
        if (elapsed < 1000 - staleMs || elapsed > 1000 + staleMs) throw Error('Unexpected sample rate')
        this.count = 0
      }
      this.previous = row
      return row
    })
  }
}
