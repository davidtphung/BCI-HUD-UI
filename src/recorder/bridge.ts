import { channelsValid } from '../adapters/SignalAdapter'
import type { Sample } from './protocol'

// Unlike the interactive simulator adapter, a recorder must never fill in
// missing frames or reconnect and splice a second stream into a measurement.
const signalError = 'Invalid bridge data. Use the supplied four-channel Ganglion bridge.'
const gapError = 'The bridge stream was interrupted. Check the signal and start a fresh session.'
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
export class VerifiedStream {
  private first?: number
  private connectedAt = 0
  private lastTime?: number
  private lastArrival?: number
  private board?: number
  private rows = 0
  private anchor = 0
  private anchorTime = 0
  private lastBrainflow?: number
  private packet?: number
  private repeated = false
  hz = 0
  get ready() {
    return this.rows >= 200 && this.hz >= 160 && this.hz <= 240
  }
  receive(message: unknown, now: number) {
    if (typeof message !== 'string' || message.length > 65536) throw Error(signalError)
    let batch: unknown
    try {
      batch = JSON.parse(message)
    } catch {
      throw Error(signalError)
    }
    if (!Array.isArray(batch) || !batch.length || batch.length > 70) throw Error(signalError)
    if (this.lastArrival !== undefined && (now < this.lastArrival || now - this.lastArrival > 350))
      throw Error(gapError)
    this.lastArrival = now
    return batch.map((packet): Sample => {
      if (packet?.board === 'Synthetic')
        throw Error(
          'Synthetic bridge detected. Use USB or native BLE for a board session, or choose Practice.',
        )
      if (
        !packet ||
        packet.board !== 'Ganglion' ||
        !channelsValid(packet.ch) ||
        !Number.isSafeInteger(packet.t_ms) ||
        packet.t_ms < 0 ||
        packet.packet_dropped
      )
        throw Error(signalError)
      if (
        packet.hz !== 200 ||
        (packet.board_id !== 1 && packet.board_id !== 46) ||
        !Number.isSafeInteger(packet.packet) ||
        packet.packet < 0 ||
        packet.packet > 200 ||
        !Number.isFinite(packet.brainflow_ms) ||
        packet.brainflow_ms < 0
      )
        throw Error(
          'Missing or invalid Ganglion metadata. Update the project and restart the local bridge.',
        )
      if (this.first === undefined) {
        this.first = packet.t_ms as number
        this.connectedAt = this.anchorTime = now
        this.board = packet.board_id
      }
      if (
        this.board !== packet.board_id ||
        (this.lastTime !== undefined && packet.t_ms - this.lastTime !== 5)
      )
        throw Error(gapError)
      this.lastTime = packet.t_ms
      const frame: Sample = {
        t_ms: packet.t_ms - this.first,
        received_ms: Math.round((now - this.connectedAt) * 100) / 100,
        ch: [packet.ch[0], packet.ch[1], packet.ch[2], packet.ch[3]],
      }
      frame.board_id = packet.board_id
      const stamp = packet.brainflow_ms
      if (
        this.lastBrainflow !== undefined &&
        (stamp < this.lastBrainflow - 5 || stamp - this.lastBrainflow > 350)
      )
        throw Error(gapError)
      this.lastBrainflow = frame.brainflow_ms = stamp
      if (
        this.packet !== undefined &&
        (this.packet === packet.packet ? this.repeated : !follows(this.packet, packet.packet))
      )
        throw Error(
          'Ganglion packet sequence changed. Move closer to the receiver and start a fresh session.',
        )
      this.repeated = this.packet === packet.packet
      this.packet = frame.packet = packet.packet
      this.rows++
      // Check a sliding sequence of one-second windows against the arrival clock.
      // Batch delivery is expected. Do not accept replay at arbitrary speed.
      if (Math.abs(frame.t_ms - this.anchor * 5 - (now - this.anchorTime)) > 350) throw Error(gapError)
      if (this.rows - this.anchor >= 200) {
        this.hz = Math.round(((this.rows - this.anchor) * 1000) / Math.max(1, now - this.anchorTime))
        if (this.hz < 160 || this.hz > 240)
          throw Error('The stream is far from 200 Hz. Check the Ganglion connection.')
        this.anchor = this.rows
        this.anchorTime = now
      }
      return frame
    })
  }
}

export function openBridge(
  onRows: (frames: Sample[], stream: VerifiedStream) => void,
  onStop: (message: string) => void,
) {
  let stopped = false
  let timeout = 0
  let socket: WebSocket | undefined
  const stream = new VerifiedStream()
  function close() {
    stopped = true
    window.clearTimeout(timeout)
    socket?.close()
  }
  function fail(reason: string) {
    if (stopped) return
    close()
    onStop(reason)
  }
  try {
    if (!window.isSecureContext) throw Error()
    socket = new WebSocket('ws://localhost:8765')
    timeout = window.setTimeout(
      () => fail('No samples arrived. Start the bridge and check local network permission.'),
      7500,
    )
    socket.onmessage = (e) => {
      if (stopped) return
      try {
        const rows = stream.receive(e.data, performance.now())
        clearTimeout(timeout)
        timeout = window.setTimeout(() => fail(gapError), 400)
        onRows(rows, stream)
      } catch (error) {
        fail(error instanceof Error ? error.message : signalError)
      }
    }
    socket.onclose = () =>
      fail(
        stream.ready
          ? gapError
          : 'Could not reach the bridge. Check the command, allowed origin and local network permission.',
      )
    socket.onerror = () =>
      fail('Bridge unavailable. Check localhost:8765 and the allowed browser origin.')
  } catch {
    fail('Open the secure HTTPS site or run locally to access the Ganglion.')
  }
  return close
}
