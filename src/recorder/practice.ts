import type { Sample, Settings, Round, Summary, Task } from './protocol'
import { Segment, emptyRound, protocol as p, midpoint } from './protocol'

// A deterministic, local waveform for keyboard practice and the method example.
// Never add generated samples to a bridge connection.
export function simulatedFrame(index: number, channel: number, amplitude: number): Sample {
  const t_ms = index * p.stepMs
  const values = [0, 1, 2, 3].map(
    (i) =>
      4 * Math.sin(((index + i) * Math.PI) / 4) +
      1.3 * Math.sin((index + i * 2) * 0.57) +
      (channel === i + 1 ? amplitude * Math.sin((index * Math.PI) / 4) : 0),
  )
  return { t_ms, received_ms: t_ms, ch: [values[0], values[1], values[2], values[3]] }
}

const fixedSettings: Settings = { channel: 1, notch: 60 }
function run(task: Task, threshold: number | null) {
  const segment = new Segment(
    task,
    task === 'calibration' ? 'calibration' : threshold === p.baselineUv ? 'before' : 'after',
    fixedSettings,
    threshold,
  )
  while (!segment.complete) {
    const t = segment.elapsed
    let amp = 0
    if (task === 'calibration' && t >= 5000) amp = 64
    if (task === 'targets' && t >= 0 && t % p.targetMs >= 400 && t % p.targetMs < 650)
      amp = [76, 0, 55, 75, 38, 47, 0, 74][Math.floor(t / p.targetMs)]
    if (task === 'music' && t >= 0 && t % p.slotMs >= 240 && t % p.slotMs < 450)
      amp = [72, 0, 52, 0, 0, 74, 0, 42, 77, 0, 58, 0, 0, 74, 0, 55][Math.floor(t / p.slotMs)]
    segment.push(simulatedFrame(segment.frames.length, 1, amp))
  }
  return segment
}

// Replay exactly the same input under two thresholds, including one unwanted
// movement during a rest cue. A waveform cannot supply fatigue ratings.
export function example(): Summary {
  const calibration = run('calibration', null).calibration!
  function round(uv: number): Round {
    return {
      ...emptyRound(),
      targetPulseMs: run('targets', uv).pulses,
      musicPulseMs: run('music', uv).pulses,
    }
  }
  return {
    source: 'Example',
    version: p.version,
    settings: fixedSettings,
    calibration,
    before: round(p.baselineUv),
    after: round(midpoint(calibration)),
  }
}
