import type { Channels } from '../adapters/SignalAdapter'
import { channelsValid, follows } from '../adapters/GanglionStream'
import { length } from './model'

export const maxFileBytes = 16 * 1024 * 1024
const headerError = 'Choose a four-channel 200 Hz Ganglion GUI file or a Studio synthetic playback TXT.'
const schemaError =
  'Expected EXG Channel 0 through 3 in order, with the original timestamp and marker columns.'
const field = /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i

// Local inspection only. Do not infer that a file came from a verified device,
// fill gaps or bridge an imported row into the session recorder.
export function readGui(text: string) {
  if (text.length > maxFileBytes) throw Error('Use a file up to 16 MB.')
  const lines = text
    .replace(/^\uFEFF/, '')
    .trimEnd()
    .split(/\r?\n/)
  const board = lines[3]
    ?.trim()
    .match(/^%Board = OpenBCI_GUI\$(BoardGanglionBLE|BoardGanglionNative|BoardBrainFlowSynthetic)$/)?.[1]
  if (
    lines[0]?.trim() !== '%OpenBCI Raw EXG Data' ||
    lines[1]?.trim() !== '%Number of channels = 4' ||
    lines[2]?.trim() !== '%Sample Rate = 200 Hz' ||
    !board
  )
    throw Error(headerError)
  const synthetic = board === 'BoardBrainFlowSynthetic'
  const stamp = synthetic ? 30 : 13
  let start = 4
  while (lines[start]?.startsWith('%')) {
    if (/^%(Board|Number of channels|Sample Rate)\b/.test(lines[start])) throw Error(headerError)
    start++
  }
  const columns = lines[start++]?.split(',').map((c) => c.trim()) ?? []
  if (
    columns.length !== stamp + 3 ||
    columns[0] !== 'Sample Index' ||
    columns.filter((c) => c.startsWith('EXG')).length !== 4 ||
    ![0, 1, 2, 3].every((i) => columns[i + 1] === 'EXG Channel ' + i) ||
    columns.slice(stamp).join() !== 'Timestamp,Marker Channel,Timestamp (Formatted)'
  )
    throw Error(schemaError)
  if (lines.length - start < length) throw Error('Select at least six seconds of data (1,200 samples).')
  let previousTime = 0,
    previousIndex = -1,
    paired = false
  const warnings: number[] = []
  const markers: { sample: number; value: number }[] = []
  const frames: { ch: Channels }[] = []
  for (let i = start; i < lines.length; i++) {
    const fields = lines[i].split(',')
    const error = 'Invalid numeric data or column count on sample ' + (i - start + 1) + '.'
    if (fields.length !== columns.length) throw Error(error)
    const row = fields.slice(0, -1).map((f) => {
      const n = Number(f)
      if (!field.test(f.trim()) || !Number.isFinite(n)) throw Error(error)
      return n
    })
    const ch = row.slice(1, 5)
    const packet = row[0]
    if (
      !channelsValid(ch) ||
      !Number.isInteger(packet) ||
      packet < 0 ||
      packet > (synthetic ? 255 : 200) ||
      row[stamp] < 0
    )
      throw Error(error)
    const ms = row[stamp] > 1e11 ? row[stamp] : row[stamp] * 1000
    if (!Number.isFinite(ms)) throw Error(error)
    if (i !== start) {
      const indexOK = synthetic
        ? (previousIndex + 1) % 256 === packet
        : previousIndex === packet
          ? !paired
          : follows(previousIndex, packet)
      if (!indexOK || ms - previousTime > 15.05 || ms - previousTime < -5.01) warnings.push(i - start)
      paired = previousIndex === packet
    }
    frames.push({ ch })
    if (row[stamp + 1] !== 0) markers.push({ sample: i - start, value: row[stamp + 1] })
    previousIndex = packet
    previousTime = ms
  }
  return { frames, warnings, markers, synthetic, board }
}
