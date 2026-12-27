import { playNote } from '../engine/audio'
import { openBridge } from './bridge'
import { simulatedFrame } from './practice'
import { flatRangeUv, Rehearsal, type CheckResult } from './Rehearsal'
import { Session } from './Session'
import { position, type Sample, type Settings } from './protocol'

export class Controller {
  settings: Settings = { channel: 1, notch: 60 }
  session?: Session
  mode: 'Ganglion' | 'Practice' = 'Ganglion'
  connection: 'offline' | 'waiting' | 'connected' = 'offline'
  hz = 0
  message = ''
  check?: Rehearsal
  checkResult?: CheckResult
  checkNotice = ''
  held = false
  private pulseUntil = -Infinity
  press(down: boolean) {
    if (down && !this.held && !this.check) this.pulseUntil = performance.now() + 160
    this.held = down
    this.draw()
  }
  sound = true
  preview: Sample[] = []
  private stop?: () => void
  private lastPaint = -Infinity
  private startAt = 0
  constructor(readonly draw: () => void) {}
  get flat() {
    if (this.preview.length < 200) return true
    const samples = this.preview.map((s) => s.ch[this.settings.channel - 1])
    return Math.max(...samples) - Math.min(...samples) < flatRangeUv
  }
  get ready() {
    return this.mode === 'Practice' || (this.connection === 'connected' && !this.flat)
  }
  private clearCheck(notice = '') {
    this.check = this.checkResult = undefined
    this.checkNotice = notice
    this.held = false
    this.pulseUntil = -Infinity
  }
  setSettings(change: Partial<Settings>) {
    if (this.session) return
    const settings = { ...this.settings, ...change }
    if (settings.channel === this.settings.channel && settings.notch === this.settings.notch) return
    this.clearCheck()
    this.settings = settings
    this.draw()
  }
  beginCheck() {
    if (!this.ready || this.session || this.check) return
    this.clearCheck()
    this.check = new Rehearsal(this.settings)
    this.draw()
  }
  stopCheck() {
    if (this.session) return
    this.clearCheck()
    this.draw()
  }
  disconnect() {
    this.stop?.()
    this.stop = undefined
    this.connection = 'offline'
    this.preview = []
    this.clearCheck()
    this.hz = 0
  }
  clear() {
    this.disconnect()
    this.session = undefined
    this.message = ''
    this.mode = 'Ganglion'
    this.draw()
  }
  private interrupt(reason: string) {
    const checking = !!this.check
    this.disconnect()
    if (checking) this.checkNotice = 'Check stopped. Reconnect the board to try again.'
    this.message = reason
    this.session?.interrupt(reason)
    this.draw()
  }
  hide() {
    this.held = false
    if (this.check || this.checkResult) {
      this.clearCheck('The page was hidden. Keep this tab visible and try again.')
      this.draw()
    }
    if (this.session?.active)
      this.interrupt(
        'The page was hidden during a timed task. The incomplete recording has no comparison.',
      )
  }
  connect() {
    if (this.session) return
    this.disconnect()
    this.message = ''
    this.connection = 'waiting'
    this.stop = openBridge(
      (rows, stream) => {
        this.hz = stream.hz
        if (stream.ready) this.connection = 'connected'
        this.ingest(rows)
      },
      (reason) => this.interrupt(reason),
    )
    this.draw()
  }
  setMode(mode: Controller['mode']) {
    if (this.session) return
    this.disconnect()
    this.message = ''
    this.mode = mode
    if (mode === 'Practice') {
      let i = 0,
        last = performance.now()
      const timer = window.setInterval(() => {
        const now = performance.now()
        const count = Math.min(50, Math.floor((now - last) / 5))
        if (count <= 0) return
        last = now - last > 250 ? now : last + count * 5
        const frames = Array.from({ length: count }, () =>
          simulatedFrame(i++, this.settings.channel, this.held || now < this.pulseUntil ? 76 : 0),
        )
        this.ingest(frames)
      }, 15)
      this.stop = () => window.clearInterval(timer)
    }
    this.draw()
  }
  create() {
    if (!this.ready || this.session || this.check) return
    this.clearCheck()
    this.session = new Session(this.mode, { ...this.settings })
    this.draw()
  }
  advance(rating: number | null = null) {
    this.held = false
    this.pulseUntil = -Infinity
    this.session?.advance(rating)
    this.startAt = performance.now()
    this.draw()
  }
  markCue(index: number) {
    this.session?.active?.markCue(index, performance.now() - this.startAt)
  }
  private ingest(rows: Sample[]) {
    const session = this.session
    const phase = this.check?.phase
    const previous = session?.screen
    const cue = () => (session?.active ? position(session.active.task, session.active.elapsed) : -1)
    const previousCue = cue()
    this.preview.push(...rows)
    if (this.preview.length > 240) this.preview.splice(0, this.preview.length - 240)
    if ((this.check || this.checkResult) && this.mode === 'Ganglion' && this.flat)
      this.clearCheck('The selected channel went flat. Verify the signal before retrying.')
    if (this.check) {
      for (const row of rows) {
        const result = this.check.push(row)
        if (result) {
          this.checkResult = result
          this.check = undefined
          this.held = false
          break
        }
      }
    }
    if (session?.active) {
      if (session.source === 'Ganglion' && this.flat) {
        this.interrupt(
          'The selected channel went flat. Check the signal in OpenBCI GUI before retrying.',
        )
        return
      }
      for (const row of rows) {
        const note = session.push(row)
        if (note !== undefined && this.sound) playNote(note, 0)
      }
      if (!session.active) {
        this.held = false
        // The final rating doesn't need any more EXG data.
        if (session.screen === 'rate' && session.condition === 'after') this.disconnect()
      }
    }
    const now = performance.now()
    if (
      phase !== this.check?.phase ||
      previous !== session?.screen ||
      previousCue !== cue() ||
      now - this.lastPaint >= (session?.active ? 50 : this.check ? 100 : 180)
    ) {
      this.draw()
      this.lastPaint = now
    }
  }
}
