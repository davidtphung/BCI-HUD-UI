import { GanglionStream } from '../adapters/GanglionStream'
import { VerifiedStream } from '../recorder/bridge'
import { readRecording } from '../recorder/files'
import { Segment } from '../recorder/protocol'
import { recording, wire } from './formats'
import type { Dataset } from './model'

// Each fault is injected into a fresh copy. Expected failures are checked
// against the production readers, never routed to a live hardware adapter.
export function probes(data: Dataset) {
  const [a, b, c] = wire(data)
  return [
    { name: 'Missing sample', rows: [a, c], reason: 'Sample gap' },
    { name: 'Repeated timestamp', rows: [a, a], reason: 'Sample gap' },
    {
      name: 'Missing channel',
      rows: [a, { ...b, ch: b.ch.slice(0, 3) }],
      reason: 'Invalid bridge data',
    },
    { name: 'Wrong sample rate', rows: [a, { ...b, hz: 250 }], reason: 'Invalid bridge data' },
    { name: 'Clock jump', rows: [a, { ...b, brainflow_ms: 400 }], reason: 'Sample gap' },
  ]
}

export function runChecks(data: Dataset) {
  const results: { name: string; ok: boolean; detail: string }[] = []
  const check = (name: string, detail: string, fn: () => boolean) => {
    try {
      results.push({ name, detail, ok: fn() })
    } catch {
      results.push({ name, detail, ok: false })
    }
  }
  const raw = recording(data)
  check('Raw session', 'Recomputed five blocks', () => readRecording(raw).segments?.length === 5)
  const rows = wire(data)
  check('Synthetic stream', 'Accepted every frame', () => {
    const guard = new GanglionStream()
    let n = 0
    for (let i = 0; i < rows.length; i += 4)
      n += guard.receive(JSON.stringify(rows.slice(i, i + 4)), rows[i].t_ms).length
    return guard.board === 'Synthetic' && n === rows.length
  })
  for (const { name, rows, reason } of probes(data)) {
    check(name, 'Rejected by stream guard', () => {
      try {
        new GanglionStream().receive(JSON.stringify(rows), 0)
      } catch (e) {
        return e instanceof Error && e.message === reason
      }
      return false
    })
  }
  check('Hardware separation', 'Synthetic board refused', () => {
    try {
      new VerifiedStream().receive(JSON.stringify(rows.slice(0, 4)), 0)
    } catch (e) {
      return e instanceof Error && e.message.includes('Synthetic bridge detected')
    }
    return false
  })
  check('Flat calibration', 'No threshold issued', () => {
    const segment = new Segment('calibration', 'calibration', data.summary.settings, null)
    for (const f of data.segments[2].frames) segment.push({ ...f, ch: [0, 0, 0, 0] })
    return segment.complete && !segment.calibration
  })
  return results
}
