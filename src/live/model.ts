import type { Channels } from '../adapters/SignalAdapter'
import type { Source } from './take'

export type VoiceModel = {
  schema: 'telepathy-voice-model/1'
  source: Source
  channels: string[]
  window_samples: 100
  sample_rate_hz: 200
  notch_hz: 50 | 60
  center: Channels
  scale: Channels
  slope: Channels
  bias: Channels
}

// Only import a small numeric model. No pickle, Python code, JS or network.
export function readModel(json: string, source: Source, notch: 50 | 60): VoiceModel {
  const invalid = 'Choose the voice-model.json produced by Train.command.'
  if (json.length > 8192) throw Error(invalid)
  let data
  try {
    data = JSON.parse(json)
  } catch {
    throw Error(invalid)
  }
  if (
    !data ||
    data.schema !== 'telepathy-voice-model/1' ||
    data.sample_rate_hz !== 200 ||
    data.window_samples !== 100 ||
    JSON.stringify(data.channels) !== '["CH1","CH2","CH3","CH4"]'
  )
    throw Error(invalid)
  if (data.source !== source)
    throw Error('The model must match the selected source. Practice and Ganglion are separate.')
  if (data.notch_hz !== notch) throw Error('The model and line filter must use the same frequency.')
  for (const name of ['center', 'scale', 'slope', 'bias']) {
    const values = data[name]
    if (
      !Array.isArray(values) ||
      values.length !== 4 ||
      !values.every(
        (v) =>
          Number.isFinite(v) &&
          Math.abs(v) < 100 &&
          (name !== 'slope' || v > 0) &&
          (name !== 'scale' || v >= 0.049),
      )
    )
      throw Error(invalid)
  }
  return data as VoiceModel
}

export class Predictor {
  private rows = Array.from({ length: 4 }, () => new Float64Array(100))
  private count = 0
  probability = [0, 0, 0, 0]
  constructor(readonly model: VoiceModel) {}
  get ready() {
    return this.count >= 100
  }
  reset() {
    this.count = 0
    this.probability.fill(0)
  }
  push(ch: Channels) {
    for (let i = 0; i < 4; i++) this.rows[i][this.count % 100] = ch[i]
    this.count++
    if (!this.ready || this.count % 10 !== 0) return
    // Identical finite impulse response and log RMS to analysis/live/train.py.
    const m = this.model
    const a = 2 * Math.cos((2 * Math.PI * m.notch_hz) / 200)
    for (let i = 0; i < 4; i++) {
      const x = this.rows[i]
      let previous = 0,
        sum = 0
      for (let j = 2; j < 100; j++) {
        const k = this.count + j
        const z = x[k % 100] - a * x[(k - 1) % 100] + x[(k - 2) % 100]
        if (j > 2) sum += (z - previous) ** 2
        previous = z
      }
      const feature = Math.log1p(Math.sqrt(sum / 97))
      const logit = ((feature - m.center[i]) / m.scale[i]) * m.slope[i] + m.bias[i]
      this.probability[i] = 1 / (1 + Math.exp(-logit))
    }
  }
}
