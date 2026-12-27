import { presets, schedule } from '../datasets/model'
import { protocol, windows } from '../recorder/protocol'

export const sampleCounts = [10, 20, 40, 80] as const
export const batchSizes = [8, 16, 32, 64] as const

// Same two tasks as the Python example, without lead-ins. These windows
// divide both 12.8 s tasks exactly. Gestures never overlap in this preset.
const gestures = [
  ...schedule(presets[0], 1, 0, 'targets'),
  ...schedule(presets[0], 2, windows.targets, 'music'),
].filter((event) => event.kind === 'gesture')

export function firstLabels(width: number, count: number) {
  const ms = width * protocol.stepMs
  return Array.from({ length: count }, (_, i) => {
    const start = i * ms
    const coverage = gestures.reduce(
      (sum, g) => sum + Math.max(0, Math.min(g.end_ms, start + ms) - Math.max(g.start_ms, start)),
      0,
    )
    return coverage >= ms / 2
  })
}

// Executed after lesson section 2. Keep separate blocks so an example never
// straddles a lead-in. Even the largest batch fits in the first two tasks.
export function batchCode(width: number, count: number) {
  return [
    'def first_batch(width, count):',
    '    i = names.index("quiet")',
    '    xs, ys = [], []',
    '    for block in (1, 2):',
    '        keep = (data["segment"] == block) & (data["local_ms"] >= 0)',
    '        x = signals[i][:, keep]',
    '        y = torch.from_numpy(data["gesture"][i, keep])',
    '        xs.append(x.unfold(1, width, width).transpose(0, 1))',
    '        ys.append(y.reshape(-1, width).float().mean(1) >= 0.5)',
    '    return torch.cat(xs)[:count], torch.cat(ys)[:count]',
    '',
    'samples, labels = first_batch(' + width + ', ' + count + ')',
    'print(samples.shape, labels.shape)',
    'print(int(labels.sum()), "positive windows")',
  ].join('\n')
}
