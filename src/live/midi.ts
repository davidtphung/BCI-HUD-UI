import { indices, type Voice } from './instrument'

// A MIDI destination receives note numbers and on/off messages only, never
// voltage samples, board identifiers, calibration parameters or file paths.
export class MidiOutput {
  private access?: MIDIAccess
  private port?: MIDIOutput
  private held = new Map<number, number>()
  private generation = 0
  busy = false
  error = ''
  constructor(
    private render: () => void,
    private request = () => navigator.requestMIDIAccess({ sysex: false }),
  ) {}
  get configured() {
    return !!this.access
  }
  get outputs() {
    return Array.from(this.access?.outputs.values() ?? []).filter((p) => p.state === 'connected')
  }
  get id() {
    return this.port?.id ?? ''
  }
  get active() {
    return !!this.port
  }
  async list() {
    if (this.busy || this.access) return
    const token = ++this.generation
    this.busy = true
    this.error = ''
    this.render()
    try {
      const access = await this.request()
      if (token !== this.generation) return
      this.access = access
      access.onstatechange = () => {
        if (this.port?.state === 'disconnected') {
          this.detach()
          this.error = 'MIDI output disconnected. Choose an output again.'
        }
        this.render()
      }
    } catch {
      this.error = 'MIDI access is unavailable. Check browser permission or use the built-in sound.'
    } finally {
      if (token === this.generation) {
        this.busy = false
        this.render()
      }
    }
  }
  async choose(id: string) {
    if (this.busy) return
    this.detach()
    this.error = ''
    const selected = this.outputs.find((p) => p.id === id)
    if (!selected) {
      this.render()
      return
    }
    this.busy = true
    this.render()
    const token = ++this.generation
    try {
      await selected.open()
      if (token !== this.generation) {
        void selected.close().catch(() => {})
        return
      }
      if (selected.state !== 'connected') throw Error('Missing output')
      this.port = selected
    } catch {
      if (token === this.generation)
        this.error = 'Could not open the selected output. Check Audio MIDI Setup.'
    } finally {
      if (token === this.generation) {
        this.busy = false
        this.render()
      }
    }
  }
  play(mask: number, voices: Voice[]) {
    const output = this.port
    if (!output) return
    try {
      for (const i of indices) {
        const pitch = this.held.get(i)
        if (mask & (1 << i)) {
          if (pitch === undefined) {
            output.send([0x90 + i, voices[i].midi, 84])
            this.held.set(i, voices[i].midi)
          }
        } else if (pitch !== undefined) {
          output.send([0x80 + i, pitch, 0])
          this.held.delete(i)
        }
      }
    } catch {
      this.detach()
      this.error = 'MIDI send failed. Reset the receiving instrument and reconnect.'
      this.render()
    }
  }
  private detach() {
    const port = this.port
    this.port = undefined
    if (port) {
      // Release only notes created by this page, even after a pitch edit.
      for (const [i, note] of this.held) {
        try {
          port.send([0x80 + i, note, 0])
        } catch {
          /* the cable may already be disconnected */
        }
      }
      void port.close().catch(() => {})
    }
    this.held.clear()
  }
  close() {
    this.generation++
    this.busy = false
    if (this.access) this.access.onstatechange = null
    this.access = undefined
    this.error = ''
    this.detach()
  }
}
