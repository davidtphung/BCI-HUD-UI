// The archive contains only generated examples, source documentation and the
// browser viewer. Never copy a session folder, recordings or arbitrary paths.
import { createHash } from 'node:crypto'
import { mkdirSync, readFileSync, writeFileSync, renameSync } from 'node:fs'
import { basename, dirname } from 'node:path'
import { viewer } from './offline-viewer.mjs'
import { zipSync, type Zippable } from 'fflate'
import { runChecks, probes } from '../src/datasets/checks'
import { exportsByName } from '../src/datasets/formats'
import { routingSweep } from '../src/channels/sweep'
import { format, presets, simulate } from '../src/datasets/model'
import { midpoint, protocol as p } from '../src/recorder/protocol'

const root = 'datasets-generated/'
const name = 'Telepathy-Simulations'
const files: Zippable = {}
const sha256: Record<string, string> = {}
const digest = (data: Uint8Array | string) => createHash('sha256').update(data).digest('hex')
function add(path: string, data: Uint8Array | string) {
  const full = name + '/' + path
  const bytes = typeof data === 'string' ? Buffer.from(data) : data
  mkdirSync(dirname(root + full), { recursive: true })
  const temp = root + full + '.' + process.pid + '.tmp'
  writeFileSync(temp, bytes)
  renameSync(temp, root + full)
  files[full] = [bytes, { os: 3, attrs: (0o100644 << 16) >>> 0, mtime: new Date(2026, 11, 27) }]
  sha256[path] = digest(bytes)
}
function json(path: string, data: unknown) {
  add(path, JSON.stringify(data, null, 2) + '\n')
}

const scenarios = []
const lines = [
  'scenario,simulated,seed,channel,notch_hz,samples,duration_ms,before_uv,after_uv,correct_before,correct_after,extras_before,extras_after,notes_before,notes_after,repeats_before,repeats_after',
]
for (const preset of presets) {
  const data = simulate(preset)
  const checks = runChecks(data)
  if (!checks.every((c) => c.ok)) throw Error('Unexpected simulation result · ' + preset.id)
  const { before: a, after: b } = data.metrics
  const samples = data.durationMs / p.stepMs
  const threshold = midpoint(data.summary.calibration)
  scenarios.push({
    ...preset,
    samples,
    durationMs: data.durationMs,
    thresholdUv: threshold,
    metrics: data.metrics,
    checks,
  })
  lines.push(
    [
      preset.id,
      1,
      preset.seed,
      preset.channel,
      preset.notch,
      samples,
      data.durationMs,
      p.baselineUv,
      threshold,
      a.correct,
      b.correct,
      a.extras,
      b.extras,
      a.notes,
      b.notes,
      a.repeats,
      b.repeats,
    ].join(','),
  )
  for (const [file, entry] of Object.entries(exportsByName))
    add(preset.id + '/' + file, entry.make(data))
  if (preset === presets[0])
    json('faults.json', { format, simulated: true, expected: 'reject', cases: probes(data) })
  console.log(
    preset.id +
      ' · ' +
      samples +
      ' frames · ' +
      a.correct +
      ' → ' +
      b.correct +
      ' correct · ' +
      a.notes +
      ' → ' +
      b.notes +
      ' notes',
  )
}
add('summary.csv', lines.join('\n') + '\n')
add('Open Signal Lab.html', await viewer())
add('Open Channel Lab.html', await viewer('channels'))
for (const ext of ['mp4', 'vtt']) {
  add('watch/Four channels, four notes.' + ext, readFileSync('public/walkthroughs/channels.' + ext))
}
for (const notch of [50, 60] as const) {
  const sweep = routingSweep(notch)
  add('routing/simulated-routing-' + notch + 'hz-openbci.txt', sweep.txt)
  add('routing/simulated-routing-' + notch + 'hz-cues.csv', sweep.csv)
}
// Only the immutable teaching fixture belongs in the bundle. Do not pick up
// regenerated arrays, user recordings or notebook checkpoints from the machine.
const fixture = readFileSync('analysis/datasets/signals.npz')
if (digest(fixture) !== 'fa4544f96b28626c5743c533437eff6331780631ac9ccfa1287f70d154fb04b6')
  throw Error('The public teaching dataset changed. Verify its origin before packaging.')
add('learn/signals.npz', fixture)
for (const file of [
  'Ganglion.ipynb',
  'lesson.py',
  'Ganglion-Sound.ipynb',
  'sound.py',
  'openbci_io.py',
  'LEARN.md',
]) {
  add('learn/' + file, readFileSync('analysis/datasets/' + file))
}
for (const file of ['README.md', 'schema.json', 'run.py', 'arrays.py'])
  add(file, readFileSync('analysis/datasets/' + file))
for (const pkg of [
  'react',
  'react-dom',
  'scheduler',
  'lucide-react',
  '@fontsource-variable/inter',
  '@fontsource-variable/jetbrains-mono',
])
  add('licenses/' + basename(pkg) + '.txt', readFileSync('node_modules/' + pkg + '/LICENSE'))
json('manifest.json', { format, simulated: true, protocol: p, scenarios, sha256 })
const zip = zipSync(files, { level: 6 })
writeFileSync(root + name + '.zip', zip)
writeFileSync(root + name + '.sha256', digest(zip) + '  ' + name + '.zip\n')
console.log(root + name + '.zip · ' + zip.length + ' bytes · ' + digest(zip))
