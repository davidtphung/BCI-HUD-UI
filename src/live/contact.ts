import { indices, sampleRate, thresholds, voices, type Profile } from './instrument'

const phases = ['rest', 'hold', 'release'] as const
export type ContactPhase = (typeof phases)[number]
export const phaseSamples = 2 * sampleRate
export const checkSamples = phases.length * phaseSamples

export interface ContactResult {
  rest_uv: number
  active_uv: number
  release_uv: number
  spill_uv: number
  status: Profile['status'] | 'invalid' | 'release'
  overlapChannel: number | null
}

// Retain a row of the response matrix per gesture. A lead is compared with
// itself under other prompts, since separate sites can have different gains.
interface Measurement {
  rest: number
  active: number
  release: number
  holds: number[]
  flat: boolean
  invalid: boolean
}

function quantile(values: number[], fraction: number) {
  return values.sort((a, b) => a - b)[Math.floor(fraction * values.length)] ?? 0
}

class Trial {
  rest: number[] = []
  holds = indices.map(() => [] as number[])
  release: number[] = []
  flat = false
  invalid = false

  finish(channel: number): Measurement {
    return {
      rest: quantile(this.rest, 0.9),
      active: quantile(this.holds[channel], 0.5),
      release: quantile(this.release, 0.9),
      holds: this.holds.map((levels) => quantile(levels, 0.75)),
      flat: this.flat,
      invalid: this.invalid,
    }
  }
}

// Each call to add represents one verified sample at 200 Hz. The owning
// session resets this check on a gap, reconnect, filter or source change.
export class ContactCheck {
  channel = 0
  frames = 0
  results: (ContactResult | null)[] = indices.map(() => null)
  private measured: (Measurement | null)[] = indices.map(() => null)
  private trial?: Trial
  private sequence = false

  get running() {
    return !!this.trial
  }
  get phase(): ContactPhase {
    return phases[Math.floor(this.frames / phaseSamples)] ?? 'release'
  }
  get remaining() {
    return this.running ? phaseSamples - (this.frames % phaseSamples) : 0
  }
  get complete() {
    return this.results.every((r) => r !== null)
  }
  get ready() {
    return this.results.every((r) => r?.status === 'ready')
  }
  get profiles(): Profile[] | null {
    if (!this.ready) return null
    return this.results.map((result) => {
      const { rest_uv, active_uv, spill_uv } = result!
      return { rest_uv, active_uv, spill_uv, status: 'ready' }
    })
  }

  start(channel?: number) {
    if (this.running) return
    if (channel === undefined) this.reset()
    else {
      if (!Number.isInteger(channel) || channel < 0 || channel > 3) throw RangeError('Invalid channel')
      this.measured[channel] = null
      this.evaluate()
    }
    this.channel = channel ?? 0
    this.sequence = channel === undefined
    this.frames = 0
    this.trial = new Trial()
  }
  stop() {
    this.trial = undefined
    this.frames = 0
    this.sequence = false
    this.evaluate()
  }
  reset() {
    this.stop()
    this.channel = 0
    this.measured.fill(null)
    this.results = indices.map(() => null)
  }

  // Return true only when a prompt, result or channel changes.
  add(levels: readonly number[], flatMask = 0) {
    const trial = this.trial
    if (!trial) return false
    const offset = this.frames % phaseSamples
    const i = this.channel
    // Sample the settled portion of each prompt, allowing for reaction,
    // filter warm-up and the trailing 100 ms RMS window.
    if (offset >= 0.6 * sampleRate && offset < phaseSamples - 0.1 * sampleRate) {
      // An earlier lead can go flat while testing a later one. Invalidate
      // its old pass until that lead has been tested again.
      if (flatMask) {
        if (flatMask & (1 << i)) trial.flat = true
        for (const j of indices) {
          const prior = this.measured[j]
          if (prior && flatMask & (1 << j)) prior.flat = true
        }
      }
      if (levels.length !== 4 || indices.some((j) => !Number.isFinite(levels[j]) || levels[j] < 0)) {
        trial.invalid = true
      } else if (this.phase === 'hold') {
        for (const j of indices) trial.holds[j].push(levels[j])
      } else {
        trial[this.phase].push(levels[i])
      }
    }
    this.frames++
    if (this.frames === checkSamples) {
      this.measured[i] = trial.finish(i)
      this.evaluate()
      if (this.sequence && i < 3) {
        this.channel++
        this.frames = 0
        this.trial = new Trial()
      } else this.trial = undefined
      return true
    }
    return this.frames % phaseSamples === 0
  }

  private evaluate() {
    const defaults = voices(false)
    this.results = this.measured.map((row, i): ContactResult | null => {
      if (!row) return null
      const { rest: rest_uv, active: active_uv, release: release_uv } = row
      let spill_uv = 0
      let partner: number | null = null
      for (const j of indices) {
        const other = this.measured[j]
        if (j !== i && other && !other.invalid && other.holds[i] > spill_uv) {
          spill_uv = other.holds[i]
          partner = j
        }
      }
      // The release must be able to close the instrument's default gate.
      const gate = thresholds({
        ...defaults[i],
        profile: { rest_uv, active_uv, spill_uv, status: 'ready' },
      })!
      let status: ContactResult['status'] = 'ready'
      if (row.invalid) status = 'invalid'
      else if (row.flat || Math.max(rest_uv, active_uv, release_uv) < 0.1) status = 'flat'
      else if (active_uv < rest_uv * 1.5 + 1) status = 'weak'
      else if (release_uv > gate.off) status = 'release'
      else if (active_uv < spill_uv * 1.15 + 0.5) status = 'overlap'
      return {
        rest_uv,
        active_uv,
        release_uv,
        spill_uv,
        status,
        overlapChannel: status === 'overlap' ? partner : null,
      }
    })
  }
}
