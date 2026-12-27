import { indices, sampleRate, type Voice } from './instrument'
import { playedNotes, type Take } from './take'

// A quiet sustained tone with a brief second harmonic at the attack.
// Even at the peak, four voices sum to less than full scale.
function startVoice(ctx: BaseAudioContext, output: AudioNode, midi: number, start: number) {
  const gain = ctx.createGain()
  gain.connect(output)
  const osc = ctx.createOscillator()
  const harmonic = ctx.createOscillator()
  const bright = ctx.createGain()
  const f = 440 * 2 ** ((midi - 69) / 12)
  osc.frequency.value = f
  harmonic.frequency.value = 2 * f
  bright.gain.setValueAtTime(0.24, start)
  bright.gain.setTargetAtTime(0.035, start, 0.1)
  osc.connect(gain)
  harmonic.connect(bright).connect(gain)
  osc.start(start)
  harmonic.start(start)
  const level = gain.gain
  level.setValueAtTime(0, start)
  level.linearRampToValueAtTime(0.12, start + 0.014)
  level.setTargetAtTime(0.073, start + 0.014, 0.125)
  return (when: number, immediate = false) => {
    // Compute the envelope here too so early key releases work in Safari.
    const elapsed = Math.max(0, when - start)
    const peak =
      elapsed < 0.014 ? (0.12 * elapsed) / 0.014 : 0.073 + 0.047 * Math.exp(-((elapsed - 0.014) / 0.125))
    level.cancelScheduledValues(when)
    if (elapsed < 0.014) level.linearRampToValueAtTime(peak, when)
    else level.setValueAtTime(peak, when)
    const end = when + (immediate ? 0.012 : 0.15)
    level.linearRampToValueAtTime(0, end)
    osc.stop(end)
    harmonic.stop(end)
  }
}

export class Monitor {
  private ctx?: AudioContext
  private gain?: GainNode
  private releases = new Map<number, ReturnType<typeof startVoice>>()
  private master = 0.42
  private generation = 0
  active = false
  get volume() {
    return this.master
  }
  set volume(next: number) {
    this.master = Math.max(0, Math.min(1, next))
    if (this.ctx) this.gain?.gain.setTargetAtTime(this.master, this.ctx.currentTime, 0.012)
  }
  async enable() {
    const generation = ++this.generation
    if (!this.ctx) {
      this.ctx = new AudioContext({ latencyHint: 'interactive' })
      this.gain = this.ctx.createGain()
      this.gain.gain.value = this.master
      this.gain.connect(this.ctx.destination)
    }
    await this.ctx.resume()
    if (generation === this.generation) {
      if (this.ctx.state !== 'running') throw Error('Audio unavailable')
      this.active = true
    }
  }
  play(mask: number, voices: Voice[], immediate = false) {
    const ctx = this.ctx
    if (!ctx || !this.gain) return
    const t = ctx.currentTime
    for (const i of indices) {
      const release = this.releases.get(i)
      if (this.active && mask & (1 << i)) {
        if (!release) this.releases.set(i, startVoice(ctx, this.gain, voices[i].midi, t))
      } else if (release) {
        release(t, immediate)
        this.releases.delete(i)
      }
    }
  }
  silence() {
    this.play(0, [], true)
  }
  disable() {
    this.generation++
    this.active = false
    this.silence()
  }
  dispose() {
    this.disable()
    void this.ctx?.close()
  }
}

export async function renderWav(take: Take) {
  const hz = 24000
  const length = Math.round((take.samples.length / sampleRate + 0.16) * hz)
  const ctx = new OfflineAudioContext(1, length, hz)
  for (const note of playedNotes(take)) {
    const release = startVoice(ctx, ctx.destination, note.midi, note.start / sampleRate)
    release(note.end / sampleRate)
  }
  const samples = (await ctx.startRendering()).getChannelData(0)
  const data = new DataView(new ArrayBuffer(44 + 2 * samples.length))
  const write = (offset: number, word: string) =>
    [...word].forEach((letter, i) => data.setUint8(offset + i, letter.charCodeAt(0)))
  write(0, 'RIFF')
  data.setUint32(4, data.byteLength - 8, true)
  write(8, 'WAVEfmt ')
  data.setUint32(16, 16, true)
  data.setUint16(20, 1, true)
  data.setUint16(22, 1, true)
  data.setUint32(24, hz, true)
  data.setUint32(28, hz * 2, true)
  data.setUint16(32, 2, true)
  data.setUint16(34, 16, true)
  write(36, 'data')
  data.setUint32(40, samples.length * 2, true)
  samples.forEach((v, i) =>
    data.setInt16(44 + i * 2, Math.round(32767 * Math.max(-1, Math.min(1, v))), true),
  )
  return new Blob([data.buffer], { type: 'audio/wav' })
}

// Standard MIDI file, one track, four channels. At 120 BPM and 100 ticks
// per quarter note each tick is exactly one sample (5 ms).
function variableLength(value: number) {
  const bytes = [value & 127]
  while ((value >>= 7) > 0) bytes.unshift(128 | (value & 127))
  return bytes
}
export function midiFile(take: Take) {
  const events = playedNotes(take)
    .flatMap((note) => [
      { tick: note.start, status: 0x90 + note.channel - 1, midi: note.midi, velocity: 84 },
      { tick: note.end, status: 0x80 + note.channel - 1, midi: note.midi, velocity: 0 },
    ])
    .sort((a, b) => a.tick - b.tick || a.status - b.status)
  const track = [0, 255, 81, 3, 7, 161, 32]
  let last = 0
  for (const e of events) {
    track.push(...variableLength(e.tick - last), e.status, e.midi, e.velocity)
    last = e.tick
  }
  track.push(...variableLength(take.samples.length - last), 255, 47, 0)
  const result = new Uint8Array(22 + track.length)
  result.set([77, 84, 104, 100, 0, 0, 0, 6, 0, 0, 0, 1, 0, 100, 77, 84, 114, 107])
  new DataView(result.buffer).setUint32(18, track.length, false)
  result.set(track, 22)
  return new Blob([result], { type: 'audio/midi' })
}
