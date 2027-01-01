import { ContactCheck } from './contact'
import { openBridge } from '../recorder/bridge'
import type { Sample } from '../recorder/protocol'
import { Monitor } from './audio'
import { MidiOutput } from './midi'
import { Predictor, readModel } from './model'
import {
  Calibration,
  calibrationCue,
  indices,
  Instrument,
  practiceRow,
  sampleRate,
  voices,
  type Voice,
} from './instrument'
import { Capture, span, type Mode, type Source, type Take } from './take'

export const historyLength = 8 * sampleRate

// The transport owns sample-clock state. React redraws on actions, cue or
// voice changes. The scope reads its ring buffers directly once per paint.
export class LiveSession {
  source: Source
  board: 1 | 46 | null = null
  connection: 'offline' | 'waiting' | 'ready' = 'offline'
  readonly audio = new Monitor()
  readonly midi: MidiOutput
  instrument = new Instrument()
  settings: Voice[]
  mode: Mode = 'free'
  scripted = false
  readonly contact = new ContactCheck()
  inSetup = false
  pads: number[] = []
  calibration?: Calibration
  recording?: Capture
  result?: Take
  saved = false
  consent = false
  notice = ''
  error = ''
  hz = 0
  history = indices.map(() => new Float64Array(historyLength))
  roll = new Uint8Array(historyLength)
  count = 0
  held = 0
  private minimum = indices.map(() => 0)
  private close?: () => void
  private practiceEpoch = 0
  private allowAutoSound = true
  private clockOffset = 0

  constructor(
    readonly render: () => void,
    source: Source = 'Practice',
  ) {
    this.midi = new MidiOutput(render)
    this.source = source
    this.settings = voices(source === 'Practice')
  }
  get ready() {
    return this.source === 'Practice' || this.connection === 'ready'
  }
  get busy() {
    return !!this.recording || !!this.calibration || this.contact.running
  }
  get unsaved() {
    return !!this.recording || (!!this.result && !this.saved)
  }
  get auto() {
    return !!this.recording?.data.scripted
  }
  get progress() {
    return this.recording?.data.samples.length ?? this.calibration?.frames ?? 0
  }
  get cue() {
    return this.recording?.data.cues[Math.floor(Math.max(0, this.progress - 1) / span)]
  }
  get step() {
    return this.calibration ? calibrationCue(Math.max(0, this.calibration.frames - 1)) : undefined
  }
  get playable() {
    return this.settings.filter((s) => s.profile?.status === 'ready' && !s.muted).length
  }
  get physical() {
    return this.source === 'Ganglion'
  }
  present() {
    this.recording?.present(performance.now() - this.clockOffset)
  }

  async enableSound() {
    this.allowAutoSound = false
    try {
      await this.audio.enable()
      this.audio.play(this.instrument.mask, this.settings)
    } catch {
      this.error = 'Sound is unavailable. Check your Mac output and try Enable sound.'
    }
    this.render()
  }
  toggleSound() {
    if (!this.audio.active) void this.enableSound()
    else {
      this.audio.disable()
      this.render()
    }
  }
  down(i: number) {
    if (this.physical || this.auto || i < 0 || i > 3) return
    this.held |= 1 << i
    this.minimum[i] = this.count + 20
    if (this.allowAutoSound) void this.enableSound()
    this.render()
  }
  up(i: number) {
    this.held &= ~(1 << i)
    this.render()
  }
  release() {
    this.held = 0
    this.minimum.fill(0)
  }
  private silence() {
    this.release()
    this.instrument.disarm()
    this.audio.silence()
    this.midi.play(0, [])
  }
  panic(reason = 'Stopped with Escape. Sound off.') {
    this.allowAutoSound = false
    this.audio.disable()
    this.midi.close()
    this.stop(reason)
    this.notice = reason
    this.render()
  }
  setSetup(open: boolean) {
    if (open === this.inSetup) return
    if (this.busy) this.stop('Left the active session.')
    this.silence()
    this.audio.disable()
    this.midi.close()
    this.allowAutoSound = !this.physical
    this.inSetup = open
    if (open) this.notice = ''
    if (!open && this.contact.ready)
      this.notice = this.physical
        ? 'Four voices calibrated. Enable sound at low volume and release before playing.'
        : 'Simulation complete. Use A, S, D and F to play.'
    this.render()
  }
  markPads(next: number[]) {
    if (
      !this.inSetup ||
      this.busy ||
      (next.length === this.pads.length && next.every((p) => this.pads.includes(p)))
    )
      return
    this.pads = next
    if (this.contact.results.some(Boolean) || (this.physical && this.ready)) {
      this.contact.reset()
      this.resetProfiles()
      this.notice = 'Placement changed. Check all four channels again.'
    }
    this.render()
  }
  private resetProfiles() {
    this.silence()
    this.instrument.predictor = undefined
    this.error = this.notice = ''
    const defaults = voices(!this.physical)
    this.settings.forEach((v, j) => {
      v.profile = defaults[j].profile
      v.threshold = defaults[j].threshold
    })
  }
  testContacts(i?: number) {
    if (!this.inSetup || this.busy || !this.ready) return
    this.resetProfiles()
    this.contact.start(i)
    this.render()
  }
  private reset(notch = this.instrument.notch) {
    this.silence()
    this.contact.reset()
    this.instrument = new Instrument(notch)
    this.history.forEach((a) => a.fill(0))
    this.roll.fill(0)
    this.count = this.practiceEpoch = this.clockOffset = 0
    this.settings = voices(!this.physical).map((v, i) => ({
      ...v,
      midi: this.settings[i].midi,
      muted: this.settings[i].muted,
    }))
    this.calibration = undefined
    this.board = null
    this.hz = 0
    this.notice = ''
  }
  switchSource(source: Source) {
    if (this.busy || source === this.source) return
    this.disconnect()
    this.source = source
    this.consent = this.scripted = false
    this.audio.disable()
    this.allowAutoSound = true
    this.reset()
    this.render()
  }
  changeNotch(notch: 50 | 60) {
    if (this.busy || this.instrument.notch === notch) return
    this.silence()
    this.contact.reset()
    this.instrument = new Instrument(notch)
    const defaults = voices(!this.physical)
    this.settings.forEach((s, i) => {
      s.profile = defaults[i].profile
      s.threshold = defaults[i].threshold
    })
    this.notice = this.physical ? 'Line filter changed. Calibrate again.' : ''
    this.render()
  }
  adjust(change: (v: Voice, i: number) => void) {
    if (this.busy) return
    this.silence()
    this.settings.forEach(change)
    this.render()
  }
  useModel(json?: string) {
    if (this.busy || !this.ready) return
    const model =
      json === undefined ? undefined : new Predictor(readModel(json, this.source, this.instrument.notch))
    this.silence()
    this.instrument.predictor = model
    this.settings.forEach((v) => (v.threshold = model ? 0.5 : 0.45))
    this.render()
  }
  routeMidi(id: string) {
    if (this.busy || !this.ready) return
    this.silence()
    void this.midi.choose(id)
  }
  connect() {
    if (!this.physical || this.connection !== 'offline' || this.busy) return
    this.error = ''
    this.reset()
    this.connection = 'waiting'
    this.render()
    this.close = openBridge(
      (rows, stream) => {
        const previous = this.connection
        const rate = this.hz
        this.hz = stream.hz
        if (!this.count) this.clockOffset = performance.now() - rows[0].received_ms
        this.board = rows[0].board_id!
        if (stream.ready) this.connection = 'ready'
        for (const row of rows) this.input(row)
        if (previous !== this.connection || rate !== this.hz) this.render()
      },
      (reason) => this.disconnect(reason),
    )
  }
  disconnect(reason = '') {
    this.close?.()
    this.close = undefined
    if (this.busy) this.stop(reason || 'Disconnected during the take.')
    this.connection = 'offline'
    this.error = reason
    this.reset()
    this.audio.disable()
    this.midi.close()
    this.consent = false
    this.render()
  }
  calibrate() {
    if (this.busy || !this.ready) return
    this.silence()
    this.error = this.notice = ''
    this.contact.reset()
    this.calibration = new Calibration()
    this.render()
  }
  record() {
    if (!this.ready || this.busy || this.result || (this.physical && !this.consent)) return
    this.error = this.notice = ''
    this.silence()
    this.saved = false
    this.recording = new Capture(
      {
        source: this.source,
        board_id: this.board,
        mode: this.mode,
        notch_hz: this.instrument.notch,
        settings: this.settings,
        mapper: this.instrument.predictor ? 'torch' : 'rms',
        scripted: this.scripted && !this.physical && this.mode !== 'free',
      },
      crypto.randomUUID().slice(0, 12),
    )
    if (this.auto && this.allowAutoSound) void this.enableSound()
    this.render()
  }
  stop(reason = '') {
    this.silence()
    if (this.contact.running) {
      this.contact.stop()
      this.notice = reason || 'Check stopped. Repeat the unfinished channel.'
    }
    if (this.calibration) {
      this.calibration = undefined
      this.notice = 'Calibration stopped. The previous settings are unchanged.'
    }
    if (this.recording) {
      const take = this.recording.finish(reason)
      if (take.samples.length) this.result = take
      this.recording = undefined
      this.consent = false
    }
    this.render()
  }
  clear() {
    this.result = undefined
    this.saved = false
    this.render()
  }
  pause() {
    this.midi.close()
    if (this.physical && this.connection !== 'offline') {
      this.disconnect('Tab hidden. Reconnect and calibrate before playing again.')
    } else {
      if (this.busy) this.stop('Tab hidden during the take.')
      this.silence()
      this.audio.disable()
      this.allowAutoSound = !this.physical
      this.practiceEpoch = 0
      this.render()
    }
  }
  dispose() {
    this.close?.()
    this.midi.close()
    this.audio.dispose()
  }

  tick(now: number) {
    if (this.physical) return
    if (!this.practiceEpoch) this.practiceEpoch = now - this.count * 5
    let due = Math.floor((now - this.practiceEpoch) / 5) - this.count
    if (due > 70) {
      if (this.busy) this.stop('Practice clock interrupted.')
      this.silence()
      this.practiceEpoch = now - this.count * 5
      return
    }
    while (due-- > 0) {
      const cue = this.recording?.nextCue
      let keys = this.held
      for (const i of indices) if (this.minimum[i] > this.count) keys |= 1 << i
      if (this.auto && cue) {
        const age = this.progress - cue.start
        keys = age >= 45 && age < span - 20 ? cue.target_mask : 0
      }
      if (this.contact.running) {
        keys = this.contact.phase === 'hold' ? 1 << this.contact.channel : 0
      }
      this.input({ t_ms: this.count * 5, received_ms: now, ch: practiceRow(this.count, keys) })
    }
  }
  private input(row: Sample) {
    const inst = this.instrument
    const previous = inst.mask
    const oldFlat = inst.flatMask
    const mask = inst.step(row.ch, this.settings, !this.calibration && !this.inSetup)
    const index = this.count++ % historyLength
    for (const i of indices) this.history[i][index] = row.ch[i]
    this.roll[index] = mask
    let update = mask !== previous || oldFlat !== inst.flatMask
    if (previous !== mask) {
      this.audio.play(mask, this.settings)
      this.midi.play(mask, this.settings)
    }
    if (this.contact.running) {
      if (this.contact.add(inst.levels, inst.flatMask)) {
        update = true
        if (!this.contact.running) {
          const profiles = this.contact.profiles
          if (profiles && this.physical) {
            this.settings.forEach((v, i) => {
              v.profile = profiles[i]
            })
          }
          this.silence()
        }
      }
    } else if (this.calibration) {
      const before = this.step?.channel
      const profiles = this.calibration.add(inst.levels)
      if (profiles) {
        this.calibration = undefined
        profiles.forEach((profile, i) => {
          this.settings[i].profile = profile
          this.settings[i].threshold = this.instrument.predictor?.model ? 0.5 : 0.45
        })
        this.silence()
        const n = profiles.filter((p) => p.status === 'ready').length
        this.notice =
          n === 4
            ? 'Four voices calibrated. Release, then play.'
            : n +
              ' of 4 signals separated. Review the flagged leads below, rest and retry. Raw recording still captures all four.'
      }
      if (profiles || before !== this.step?.channel) update = true
    } else if (this.recording) {
      const prev = this.cue
      if (this.recording.append(row, mask)) {
        this.stop()
        return
      }
      if (this.cue !== prev || this.progress === 1) update = true
    }
    if (update) this.render()
  }
}
