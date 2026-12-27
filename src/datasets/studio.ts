import { Playback } from '../adapters/SignalAdapter'
import { playback } from './formats'
import { presets, simulate } from './model'

// A URL can name only an included preset. Never put recordings or commands in a hash.
export function studioSample(hash: string) {
  const preset = presets.find((item) => hash === '#dataset/' + item.id)
  if (!preset) return
  const { frames } = playback(simulate(preset)).runs[0]
  return {
    id: preset.id,
    title: preset.title,
    notch: preset.notch,
    adapter: new Playback(frames),
    length: frames.length,
  }
}
export type StudioSample = ReturnType<typeof studioSample>
