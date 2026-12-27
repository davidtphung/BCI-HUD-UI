import { guiText } from '../datasets/openbci'
import { channelNumbers, phases } from '../recorder/Rehearsal'
import { protocol, type Sample, type Settings } from '../recorder/protocol'
import { makeTrace } from './model'

// One numbered marker labels the start of each Hold cue, not the measured
// onset. The same rest/hold/release sequence drives the on-screen walkthrough.
export function routingSweep(notch: Settings['notch']) {
  const markers = new Map<number, number>()
  const frames: Sample[] = []
  const csv = ['simulated,switch_ch,exg_column,phase,start_ms,end_ms,marker']
  for (const channel of channelNumbers) {
    const start = frames.length
    const { frames: part } = makeTrace({ channel, notch }, 'clean')
    const block = part.length / phases.length
    markers.set(start + block, channel)
    phases.forEach((phase, i) => {
      const sample = start + i * block
      csv.push(
        [
          1,
          channel,
          channel - 1,
          phase,
          sample * protocol.stepMs,
          (sample + block) * protocol.stepMs,
          markers.get(sample) ?? 0,
        ].join(','),
      )
    })
    frames.push(...part)
  }
  return { txt: guiText(frames, 'routing-' + notch + 'hz', markers), csv: csv.join('\n') + '\n' }
}
