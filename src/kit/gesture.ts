import { Detector, Fallback } from '../engine/dsp'
import { simulatedFrame } from '../recorder/practice'
import { midpoint, protocol, Segment } from '../recorder/protocol'

// One offline example, with enough pre-roll to settle the same RMS filter the
// recorder uses. The time axis is a sample clock, never a claim about human latency.
export const onset = 28
export const count = 120
export const melody = [0, 2, 3, 4, 5, 3, 2, 0] as const
export const quietAmplitude = 34

// Run the real calibration on generated samples, separate from any session.
export function quietCalibration() {
  const segment = new Segment('calibration', 'calibration', { channel: 1, notch: 60 }, null)
  while (!segment.complete) {
    const active = segment.elapsed >= protocol.calibrationMs / 2
    segment.push(simulatedFrame(segment.frames.length, 1, active ? quietAmplitude : 0))
  }
  const levels = segment.calibration
  if (!levels) return null
  return { ...levels, signal: modelGesture(quietAmplitude, midpoint(levels)) }
}
export function modelGesture(amplitude: number, threshold = protocol.baselineUv) {
  const dsp = new Fallback()
  const switchDetector = new Detector()
  switchDetector.threshold = threshold
  switchDetector.status = 'Calibrated'
  const points: { raw: number; rms: number }[] = []
  let hit: number | null = null
  for (let i = -200; i < count; i++) {
    const burst = i >= onset && i < onset + 32
    const row = simulatedFrame(i + 200, 1, burst ? amplitude : 0)
    const raw = dsp.dsp_sample(0, row.ch[0])
    const rms = dsp.dsp_rms(0)
    if (switchDetector.step(row.t_ms, rms, 0) && i >= 0 && hit == null) hit = i
    if (i >= 0) points.push({ raw, rms })
  }
  const lag = hit === null ? null : (hit - onset) * protocol.stepMs
  return { points, threshold, hit, lag, peak: Math.max(...points.map((p) => p.rms)) }
}
