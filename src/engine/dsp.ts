import { CustomSpringAnimator } from './CustomSpringAnimator'
export interface Kernel {
  dsp_reset(hz: number): void
  dsp_sample(i: number, x: number): number
  dsp_rms(i: number): number
  spring_velocity(
    x: number,
    v: number,
    target: number,
    k: number,
    c: number,
    m: number,
    dt: number,
  ): number
}
class Stage {
  a = 0
  b = 0
  run(x: number, u: number, v: number, w: number, r: number, s: number) {
    const y = u * x + this.a
    this.a = v * x - r * y + this.b
    this.b = w * x - s * y
    return y
  }
}
const channel = () => ({ n: new Stage(), bp: new Stage(), ring: new Float64Array(20), sum: 0, j: 0 })
export class Fallback implements Kernel {
  hz = 60
  data = Array.from({ length: 4 }, channel)
  dsp_reset(hz: number) {
    this.hz = hz
    this.data = Array.from({ length: 4 }, channel)
  }
  dsp_sample(i: number, x: number) {
    const s = this.data[i]
    if (!s || !Number.isFinite(x)) return 0
    const a = this.hz === 50 ? 0.9756097560975611 : 0.9767757758358028,
      b = this.hz === 50 ? 0 : 0.6036806288540737
    const n = s.n.run(x, a, b, a, b, 2 * a - 1)
    const y = s.bp.run(
      n,
      0.4527360844103589,
      0,
      -0.4527360844103589,
      -1.0655461796197905,
      0.09452783117928205,
    )
    s.sum += y * y - s.ring[s.j]
    s.ring[s.j] = y * y
    s.j = (s.j + 1) % 20
    return y
  }
  dsp_rms(i: number) {
    return Math.sqrt(Math.max(0, this.data[i]?.sum ?? 0) / 20)
  }
  spring_velocity(x: number, v: number, target: number, k: number, c: number, m: number, dt: number) {
    return v + ((k * (target - x) - c * v) * dt) / m
  }
}
export async function loadKernel() {
  try {
    const r = await fetch(import.meta.env.BASE_URL + 'bci_dsp.wasm')
    const kernel = (await WebAssembly.instantiate(await r.arrayBuffer())).instance
      .exports as unknown as Kernel
    kernel.dsp_reset(60)
    CustomSpringAnimator.step = (a, target, { k, c, m }, dt) => {
      a.velocity = kernel.spring_velocity(a.position, a.velocity, target, k, c, m, dt)
      a.position += a.velocity * dt
    }
    return kernel
  } catch {
    return new Fallback()
  }
}
export const switchRefractoryMs = 350
export class Detector {
  threshold = 40
  status = 'Uncalibrated'
  private calibration: number[] | null = null
  private last = -Infinity
  private held = false
  rest = 0
  active = 0
  pulses = 0
  get progress() {
    return this.calibration ? this.calibration.length / 2000 : null
  }
  start() {
    this.pulses = 0
    this.held = false
    this.calibration = []
    this.status = 'Rest · 5 s'
  }
  step(t: number, emg: number, eog: number) {
    if (this.calibration) {
      const samples = this.calibration
      samples.push(emg)
      if (samples.length === 1000) this.status = 'Activate · 5 s'
      if (samples.length === 2000) {
        const mean = (a: number[]) => a.reduce((v, n) => v + n, 0) / a.length
        const rest = mean(samples.slice(100, 1000)),
          active = mean(samples.slice(1100))
        this.rest = rest
        this.active = active
        // Require a release before the first post-calibration selection.
        this.held = true
        if (active > rest * 1.5 + 1) {
          this.threshold = (active + rest) / 2
          this.status = 'Calibrated'
        } else this.status = 'Weak signal · retry'
        this.calibration = null
      }
      this.last = t
      return false
    }
    if (this.status !== 'Calibrated') return false
    const active = emg > this.threshold || Math.abs(eog) > 100
    const fire = active && !this.held && t - this.last >= switchRefractoryMs
    if (fire) {
      this.last = t
      this.pulses++
    }
    this.held = active
    return fire
  }
}
