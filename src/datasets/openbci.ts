import type { Channels } from '../adapters/SignalAdapter'
import { protocol } from '../recorder/protocol'
import type { Dataset } from './model'

// OpenBCI GUI DataWriterODF.pde, BoardBrainFlowSynthetic.pde and
// DataSourcePlayback.pde, revision e23869e. BrainFlow's synthetic row layout
// has 32 numeric fields. The playback header overrides its live default rate.
const columns = Array<string>(32).fill('Other')
columns[0] = 'Sample Index'
for (let i = 0; i < 4; i++) columns[i + 1] = 'EXG Channel ' + i
for (let i = 0; i < 3; i++) columns[i + 17] = 'Accel Channel ' + i
columns[30] = 'Timestamp'
columns[31] = 'Marker Channel'

// A fixed UTC epoch makes this repeatable. Zero denotes an unused auxiliary
// field. No Ganglion device identifier, BLE packet or capture time is implied.
export function guiText(
  frames: readonly { ch: Channels }[],
  scenario: string,
  markers: ReadonlyMap<number, number> = new Map(),
) {
  if (!/^[a-z0-9-]+$/.test(scenario) || frames.length === 0) throw Error('Invalid simulation.')
  for (const [index, channel] of markers) {
    if (
      !Number.isInteger(index) ||
      index < 0 ||
      index >= frames.length ||
      ![1, 2, 3, 4].includes(channel)
    )
      throw Error('Invalid simulated channel marker.')
  }
  const lines = [
    '%OpenBCI Raw EXG Data',
    '%Number of channels = 4',
    '%Sample Rate = ' + protocol.hz + ' Hz',
    '%Board = OpenBCI_GUI$BoardBrainFlowSynthetic',
    '%SIMULATED Telepathy Studio · ' + scenario + ' · synthetic UTC clock · EXG in uV',
    [...columns, 'Timestamp (Formatted)'].join(', '),
  ]
  const epoch = Date.UTC(2000, 0, 1)
  const row = Array<number | string>(33).fill(0)
  frames.forEach(({ ch }, i) => {
    if (ch.length !== 4 || !ch.every(Number.isFinite)) throw Error('Invalid EXG sample.')
    row[0] = i % 256
    for (let j = 0; j < 4; j++) row[j + 1] = ch[j]
    const ms = epoch + i * protocol.stepMs
    row[30] = (ms / 1000).toFixed(3)
    row[31] = markers.get(i) ?? 0
    row[32] = new Date(ms).toISOString().slice(0, -1).replace('T', ' ')
    lines.push(row.join(', '))
  })
  return lines.join('\n') + '\n'
}

export function openBCI(data: Dataset) {
  return guiText(
    data.segments.flatMap((s) => s.frames),
    data.config.id,
  )
}
