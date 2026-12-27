import type { Channels } from '../adapters/SignalAdapter'
import { Fallback } from '../engine/dsp'
import { Rehearsal, channelNumbers } from '../recorder/Rehearsal'
import { protocol, type Sample, type Settings } from '../recorder/protocol'

export const length = 6 * protocol.hz
export const cases = {
  clean: ['Isolated hold', 'One channel rises during Hold, then settles back near its starting level.'],
  adjacent: [
    'Two channels rise',
    'A second input follows the same burst. Check lead placement and nearby movement before assigning a switch.',
  ],
  flat: [
    'Flat input',
    'The selected trace is constant. A flat input can mean a disabled channel or a connection issue. Check the GUI first.',
  ],
  mains: [
    'Shared mains hum',
    'Hum reaches all four inputs. Compare raw signals with the filtered values. The selected notch matches this simulated tone.',
  ],
  held: [
    'Slow release',
    'The signal stays elevated past the release cue. In a real check, rest before retrying and avoid straining.',
  ],
  swapped: [
    'Signal on another lead',
    'Only the next input rises. Check the numbered pairs before changing the switch channel.',
  ],
} as const
export type Scenario = keyof typeof cases

export function makeTrace(settings: Settings, scenario: Scenario) {
  const target = settings.channel - 1
  const adjacent = (target + 1) % 4
  const frames: Sample[] = []
  const check = new Rehearsal(settings)
  let result
  // A deterministic mixture of tones and noise for tracing routes. No measured signal.
  let seed = 143
  const noise = () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0
    return seed / 2147483648 - 1
  }
  for (let i = 0; i < length; i++) {
    const t = i / protocol.hz
    const tau = Math.PI * 2 * t
    const envelope = Math.max(
      0,
      Math.min(1, (t - 2.07) * 6, ((scenario === 'held' ? 5.7 : 3.99) - t) * 5),
    )
    const ch: Channels = [0, 0, 0, 0]
    for (let j = 0; j < 4; j++) {
      const gain =
        j === target && scenario !== 'swapped'
          ? 1
          : j === adjacent
            ? scenario === 'adjacent'
              ? 0.58
              : scenario === 'swapped'
                ? 1
                : 0
            : 0
      const contraction = 67 * Math.sin(27 * tau + j) + 34 * Math.sin(41.3 * tau) + noise() * 38
      const value =
        gain * envelope * contraction +
        noise() * 6 +
        2.2 * Math.sin(18 * tau + j) +
        (scenario === 'mains' ? 57 : 1.7) * Math.sin(settings.notch * tau + j)
      ch[j] = j === target && scenario === 'flat' ? 0 : (Math.round(value * 1000) || 0) / 1000
    }
    const ms = i * protocol.stepMs
    const row = { t_ms: ms, received_ms: ms, ch }
    frames.push(row)
    result = check.push(row)
  }
  if (!result) throw Error('Incomplete simulation')
  return { frames, result }
}

export function windowSignals(samples: readonly { ch: Channels }[], notch: Settings['notch']) {
  const filter = new Fallback()
  filter.dsp_reset(notch)
  const raw = channelNumbers.map(() => new Float64Array(samples.length))
  const rms = channelNumbers.map(() => new Float64Array(samples.length))
  samples.forEach(({ ch }, i) => {
    for (let j = 0; j < 4; j++) {
      raw[j][i] = ch[j]
      filter.dsp_sample(j, ch[j])
      rms[j][i] = filter.dsp_rms(j)
    }
  })
  return { raw, rms }
}
