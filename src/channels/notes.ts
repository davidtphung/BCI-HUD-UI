import { protocol } from '../recorder/protocol'

export const pitches = ['C4', 'E4', 'G4', 'C5']
export const audioRate = 48000
const frequencies = [60, 64, 67, 72].map((midi) => 440 * 2 ** ((midi - 69) / 12))
const block = protocol.hz / 10
const stride = audioRate / 10

// Match analysis/datasets/sound.py. This mapping is for generated examples
// only. It has no connection to the recorder or its calibration thresholds.
export function levels(signal: Float64Array) {
  const out = new Float32Array(signal.length / block)
  for (let i = 0; i < out.length; i++) {
    let squares = 0
    for (let j = 0; j < block; j++) squares += signal[i * block + j] ** 2
    out[i] = Math.max(0, Math.min(1, (Math.sqrt(squares / block) - 12) / 40))
  }
  return out
}

// Render only non-silent intervals, independently of display refresh rate.
// The linear interpolation is centered on each block, like PyTorch's
// interpolate(..., mode="linear", align_corners=False).
export function renderNotes(channels: Float64Array[], startSeconds = 0) {
  const mix = new Float32Array((channels[0].length / protocol.hz) * audioRate)
  channels.forEach((signal, c) => {
    const strength = levels(signal)
    const rad = (2 * Math.PI * frequencies[c]) / audioRate
    for (let j = -1; j < strength.length; j++) {
      const a = strength[Math.max(j, 0)]
      const b = strength[Math.min(j + 1, strength.length - 1)]
      if (!a && !b) continue
      const left = (j + 0.5) * stride
      const end = Math.min(left + stride, mix.length)
      for (let i = Math.max(0, left); i < end; i++) {
        const amp = a + (b - a) * ((i + 0.5 - left) / stride)
        const phase = (i + startSeconds * audioRate) * rad
        const tone = Math.sin(phase) + 0.18 * Math.sin(2 * phase) + 0.06 * Math.sin(3 * phase)
        mix[i] += 0.16 * amp * tone
      }
    }
  })
  return mix
}

export function playNotes(ctx: AudioContext, samples: Float32Array, from: number) {
  const buffer = ctx.createBuffer(1, samples.length, audioRate)
  buffer.getChannelData(0).set(samples)
  const node = ctx.createBufferSource()
  node.buffer = buffer
  const gain = ctx.createGain()
  node.connect(gain).connect(ctx.destination)
  const t = ctx.currentTime
  const fade = Math.min(0.008, (buffer.duration - from) / 2)
  gain.gain.setValueAtTime(0, t)
  gain.gain.linearRampToValueAtTime(1, t + fade)
  gain.gain.setValueAtTime(1, t + buffer.duration - from - fade)
  gain.gain.linearRampToValueAtTime(0, t + buffer.duration - from)
  node.onended = () => {
    node.disconnect()
    gain.disconnect()
  }
  node.start(t, from)
  return () => {
    if (ctx.state === 'closed') return
    const now = ctx.currentTime
    gain.gain.cancelScheduledValues(now)
    gain.gain.setTargetAtTime(0, now, 0.002)
    node.stop(now + 0.01)
  }
}
