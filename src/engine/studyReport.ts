import type { RoundSummary } from './Usability'

export type Setup = {
  mode: 'Self-test' | 'Volunteer'
  input: 'Mouse or trackpad' | 'Touch' | 'Keyboard'
  sound: boolean
}
export type Feedback = {
  ease: number | null
  recovery: 'Without help' | 'With help' | 'Unsure' | null
  note: string
}
export type Measurement = {
  metrics: RoundSummary
  feedback: Feedback
}
export type Study = {
  setup: Setup
  before: Measurement
  after: Measurement
  board: { width: number; height: number }
  practiced: boolean
}
export const changes = {
  damping: {
    name: 'Steadier cursor',
    setting: 'Damping 8 → 18',
    reason: 'Try this if the cursor bounced past the note.',
  },
  size: {
    name: 'Larger notes',
    setting: 'Target radius +40%',
    reason: 'Try this if it was hard to land inside the circle.',
  },
}
export type Change = keyof typeof changes

// Keep raw measurements in the export. Only round the displayed values.
export function differences({ before, after }: Study) {
  const a = before.metrics,
    b = after.metrics
  return {
    medianMs: b.medianMs - a.medianMs,
    errors: b.errors - a.errors,
    errorPercentagePoints: (b.errorRate - a.errorRate) * 100,
    durationMs: b.durationMs - a.durationMs,
    firstAfterRestMs: b.acquisitionMs[3] - a.acquisitionMs[3],
    ease:
      after.feedback.ease === null || before.feedback.ease === null
        ? null
        : after.feedback.ease - before.feedback.ease,
  }
}
export function record(study: Study) {
  return {
    project: 'Telepathy Studio',
    protocol: 'Six-note usability test v1',
    source: 'Simulator',
    order: 'Before then After, same six notes. Fixed order can introduce practice and fatigue effects.',
    conditions: {
      before: { stiffness: 180, mass: 1, damping: 8, radiusScale: 1 },
      after: {
        stiffness: 180,
        mass: 1,
        damping: study.after.metrics.condition === 'damping' ? 18 : 8,
        radiusScale: study.after.metrics.condition === 'size' ? 1.4 : 1,
      },
    },
    definitions: {
      acquisitionMs: 'Active time to select each note including retries. Pause and break time excluded.',
      errorRate: 'Misses divided by all selection attempts, from 0 to 1.',
      ease: 'Optional rating from 1 (very hard) to 5 (very easy).',
      recovery: 'Reported help resuming after note three.',
      change: 'After minus before. Missing ratings stay null.',
    },
    ...study,
    change: differences(study),
    permission: 'Local copy only. Separate permission is required to share or publish.',
  }
}
