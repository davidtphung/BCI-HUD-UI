export type Channels = [number, number, number, number]
export type Source = 'Simulator' | 'Webcam' | 'Ganglion' | 'Playback'
export type Pulse = 'commit' | 'undo' | 'cancel' | null
export interface Frame {
  t_ms: number
  x: number
  y: number
  intent_energy: number
  commit_pulse: boolean
  trigger_state: Pulse
  packet_dropped: boolean
  ch: Channels
  source: Source
  confidence: number
  latencyMs: number
  noiseLevel: number
}
export interface InputAdapter {
  sample(t: number): Frame
  dispose?(): void
}
export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x))
export const defaults = { jitter: 1.5, drift: 0.6, latency: 45, drop: 0, spikes: 0, emi: 2 }
export const blank = (source: Source, t = 0): Frame => ({
  t_ms: t,
  x: 0.485,
  y: 0.51,
  ch: [0, 0, 0, 0],
  source,
  confidence: 1,
  noiseLevel: 0,
  latencyMs: 0,
  packet_dropped: false,
  intent_energy: 0,
  commit_pulse: false,
  trigger_state: null,
})

// Fixed 5 ms decoder ticks. Rendering never determines the integration step.
export class Clock200 {
  time = -1
  advance(now: number, step: (t: number) => void) {
    if (this.time < 0 || now - this.time > 250) this.time = now - 5
    while (this.time + 5 <= now) step((this.time += 5))
  }
}
export class ConstraintSim implements InputAdapter {
  settings = { ...defaults }
  pointer = { x: 0.485, y: 0.51, down: false, active: false }
  pulse: Pulse = null
  private queue: Frame[] = []
  private last = blank('Simulator')
  constructor(private random = Math.random) {}
  private gaussian() {
    return Math.sqrt(-2 * Math.log(1 - this.random())) * Math.cos(2 * Math.PI * this.random())
  }
  reset() {
    this.queue = []
    this.pulse = null
    this.pointer.down = false
    this.last = blank('Simulator')
  }
  sample(t: number): Frame {
    const s = this.settings,
      p = this.pointer
    const noise = () => this.gaussian() * s.jitter
    const buzz = s.emi * Math.sin(t * Math.PI * 0.12)
    const pulse = this.pulse ?? (this.random() < s.spikes / 12000 ? 'commit' : null)
    this.pulse = null
    const energy = p.down || pulse === 'commit' ? 1 : Math.abs(noise()) * 0.015
    const ch = [0, 1, 2, 3].map(
      (i) =>
        noise() * 2 +
        buzz +
        Math.sin(t * (0.058 + i * 0.01) + i) * 5 +
        Math.sin(t * 0.003 + i) * s.drift * 3 +
        (i === 2 ? energy * 60 : 0),
    ) as Channels
    const f: Frame = {
      t_ms: t,
      source: 'Simulator',
      ch,
      packet_dropped: this.random() * 100 < s.drop,
      x: clamp(p.x + (noise() + buzz * 0.18) / 900 + Math.sin(t * 0.001) * s.drift * 0.01),
      y: clamp(p.y + (noise() + buzz * 0.18) / 500 + Math.cos(t * 0.0008) * s.drift * 0.01),
      intent_energy: clamp(energy),
      trigger_state: pulse,
      commit_pulse: pulse === 'commit',
      latencyMs: s.latency,
      confidence: clamp(1 - s.jitter * 0.018 - s.drop * 0.022),
      noiseLevel: s.jitter,
    }
    this.queue.push(f)
    // Shorter decoder windows may release several samples. Preserve their pulses.
    let out: Frame | undefined,
      edge: Pulse = null
    while (this.queue.length && this.queue[0].t_ms <= t - s.latency) {
      out = this.queue.shift()!
      if (!out.packet_dropped) edge = out.trigger_state ?? edge
    }
    if (!out || out.packet_dropped)
      return {
        ...this.last,
        t_ms: t,
        packet_dropped: !!out,
        intent_energy: 0,
        confidence: 0,
        trigger_state: null,
        commit_pulse: false,
      }
    return (this.last = { ...out, t_ms: t, trigger_state: edge, commit_pulse: edge === 'commit' })
  }
}
export { ConstraintSim as MouseNoiseSim }

export const channelsValid = (a: unknown): a is Channels =>
  Array.isArray(a) && a.length === 4 && a.every((n) => Number.isFinite(n) && Math.abs(n) <= 1e9)

// Files are untrusted. Copy only fields used for playback, never arbitrary
// metadata that could otherwise end up in a later session export.
function playbackFrame(value: unknown): Frame {
  const f = value as Partial<Frame> | null
  const unit = (v: unknown): v is number => typeof v === 'number' && v >= 0 && v <= 1
  if (
    !f ||
    !channelsValid(f.ch) ||
    !unit(f.x) ||
    !unit(f.y) ||
    !unit(f.confidence) ||
    !unit(f.intent_energy) ||
    ![f.noiseLevel, f.latencyMs].every((v) => v === undefined || (Number.isFinite(v) && v >= 0)) ||
    ![f.commit_pulse, f.packet_dropped].every((v) => v === undefined || typeof v === 'boolean') ||
    ![undefined, null, 'commit', 'cancel', 'undo'].includes(f.trigger_state)
  )
    throw new Error('Choose a session with valid four-channel frames.')
  return {
    ...blank('Playback'),
    x: f.x,
    y: f.y,
    ch: [...f.ch],
    intent_energy: f.intent_energy,
    confidence: f.confidence,
    latencyMs: f.latencyMs ?? 0,
    noiseLevel: f.noiseLevel ?? 0,
    packet_dropped: f.packet_dropped ?? false,
    trigger_state: f.trigger_state ?? null,
    commit_pulse: f.commit_pulse ?? false,
  }
}

export class Playback implements InputAdapter {
  index = 0
  private rows?: Frame[]
  constructor(rows?: unknown) {
    if (rows === undefined) return
    if (!Array.isArray(rows) || !rows.length) throw new Error('Choose a nonempty recording.')
    this.rows = rows.map(playbackFrame)
  }
  sample(t: number): Frame {
    const i = this.index++
    if (this.rows) return { ...this.rows[i % this.rows.length], source: 'Playback', t_ms: t }
    const a = i / 200
    return {
      ...blank('Playback', t),
      x: 0.5 + 0.34 * Math.sin(a * 1.9),
      y: 0.5 + 0.31 * Math.cos(a * 2.5),
      ch: [1, 2, 3, 4].map(
        (k) => Math.sin(a * 2 * Math.PI * (7 + k)) * 12 + Math.cos(a * k) * 3,
      ) as Channels,
      intent_energy: i % 360 < 20 ? 1 : 0,
      commit_pulse: i % 360 === 19,
      trigger_state: i % 360 === 19 ? 'commit' : null,
    }
  }
}

type Packet = Partial<Frame> & { board?: string }
export class GanglionWS implements InputAdapter {
  private ws?: WebSocket
  private retry = 0
  private stopped = false
  private buffer: Packet[] = []
  private latest = blank('Ganglion')
  private lastData = -Infinity
  board = ''
  private arrivals: number[] = []
  private started = -Infinity
  get live() {
    return performance.now() - this.lastData <= 350
  }
  get incomingHz() {
    if (!this.live || performance.now() - this.started < 1000) return null
    return this.arrivals.filter((t) => performance.now() - t < 1000).length
  }
  constructor(
    readonly sim: ConstraintSim,
    private status: (s: string) => void,
    readonly url = 'ws://localhost:8765',
  ) {
    this.connect()
  }
  private connect() {
    this.status('Waiting for BrainFlow · simulator active')
    let socket: WebSocket
    try {
      socket = this.ws = new WebSocket(this.url)
    } catch {
      this.schedule()
      return
    }
    socket.onmessage = ({ data }) => {
      if (this.stopped || socket !== this.ws || typeof data !== 'string' || data.length > 65536) return
      let msg
      try {
        msg = JSON.parse(data)
      } catch {
        return
      }
      for (const p of Array.isArray(msg) ? msg : [msg]) {
        if (!p || !channelsValid(p.ch)) continue
        const now = performance.now()
        const identity = p.board === 'Ganglion' || p.board === 'Synthetic' ? p.board : 'Unknown'
        if (!this.live || this.board !== identity) {
          this.buffer = []
          this.arrivals = []
          this.started = now
          this.latest = blank('Ganglion')
          this.board = identity
          this.status(identity === 'Synthetic' ? 'Synthetic board · live' : identity + ' · live')
        }
        this.lastData = now
        this.arrivals.push(now)
        while (this.arrivals.length > 1000 || now - this.arrivals[0] >= 1000) this.arrivals.shift()
        this.buffer.push(p)
        if (this.buffer.length > 48) this.buffer.shift()
      }
    }
    socket.onclose = () => {
      if (socket === this.ws) this.schedule()
    }
    socket.onerror = () => socket.close()
  }
  private schedule() {
    if (this.stopped) return
    this.ws = undefined
    this.lastData = -Infinity
    this.board = ''
    this.buffer = []
    this.status('Disconnected · simulator active · retrying')
    this.retry = window.setTimeout(() => this.connect(), 3000)
  }
  sample(t: number) {
    if (!this.live) {
      if (this.lastData !== -Infinity) {
        // A stalled peer may never finish its closing handshake.
        const stale = this.ws
        this.schedule()
        stale?.close()
      }
      return this.sim.sample(t)
    }
    const p = this.buffer.shift()
    if (!p)
      return {
        ...this.latest,
        t_ms: t,
        trigger_state: null,
        commit_pulse: false,
        packet_dropped: true,
      } as Frame
    const axis = (v: unknown, fallback: number) =>
      typeof v === 'number' && Number.isFinite(v) ? clamp(v) : fallback
    const row: Frame = {
      ...blank('Ganglion', t),
      ch: p.ch!,
      x: axis(p.x, this.sim.pointer.x),
      y: axis(p.y, this.sim.pointer.y),
      intent_energy: axis(p.intent_energy, 0),
      confidence: axis(p.confidence, 0.8),
      packet_dropped: !!p.packet_dropped,
      latencyMs: Math.max(0, performance.now() - this.lastData),
    }
    return (this.latest = row)
  }
  dispose() {
    this.stopped = true
    clearTimeout(this.retry)
    this.ws?.close()
  }
}
export { GanglionWS as GanglionWebSocket }
