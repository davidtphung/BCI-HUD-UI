// Build from an explicit launcher file list and the current production site.
// Never recurse through the checkout, virtual environment or user recordings.
import { createHash } from 'node:crypto'
import { copyFileSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { basename } from 'node:path'
import { zipSync } from 'fflate'
import { viewer } from './offline-viewer.mjs'

const folder = 'Telepathy-Ganglion-Mac'
const pdf = 'kit/Ganglion-Mac-Quick-Start.pdf'
const files = {}
mkdirSync('dist/licenses', { recursive: true })
for (const pkg of [
  '@fontsource-variable/inter',
  '@fontsource-variable/jetbrains-mono',
  'react',
  'react-dom',
  'lucide-react',
  'three',
  'ptmaker-vision-models',
]) {
  copyFileSync('node_modules/' + pkg + '/LICENSE', 'dist/licenses/' + basename(pkg) + '.txt')
}

function add(name, bytes) {
  // Fixed DOS time and sorted names keep identical builds byte-for-byte comparable.
  files[folder + '/' + name] = [
    bytes,
    {
      os: 3,
      attrs: ((name.endsWith('.command') ? 0o100755 : 0o100644) << 16) >>> 0,
      mtime: new Date(2026, 11, 27),
    },
  ]
}
for (const name of [
  'Start.command',
  'Train.command',
  'analysis/live/README.md',
  'analysis/live/recording.py',
  'analysis/live/report.py',
  'analysis/live/train.py',
  'analysis/live/requirements.txt',
  'bridge/mac.sh',
  'bridge/requirements.txt',
  'bridge/stream.py',
  'bridge/doctor.py',
  'bridge/smoke.py',
  'bridge/local_kit.py',
  'bridge/test_local_kit.py',
  'bridge/QUICKSTART.md',
])
  add(name, readFileSync(name))
add('README.txt', readFileSync('bridge/QUICKSTART.md'))
add('Play and train.txt', readFileSync('analysis/live/README.md'))
add('Quick Start.pdf', readFileSync('dist/' + pdf))
add('Open Signal Lab.html', Buffer.from(await viewer()))
add('Open Channel Lab.html', Buffer.from(await viewer('channels')))

const site = [
  /^(apple-touch-icon\.png|favicon\.(ico|svg)|mark\.svg|bci_dsp\.wasm)$/,
  /^assets\/[\w.-]+\.(js|css|svg|woff2|wasm|task)$/,
  /^licenses\/[\w-]+\.txt$/,
  /^(frames|return|walkthroughs)\/[\w.-]+\.(webp|jpg|glb|mp4|vtt)$/,
  /^(?:[\w-]+\/)*index\.html$/,
  /^(portfolio\.pdf|return\/Return[\w-]*\.(pdf|zip|xlsx|fig|blend))\/index\.html$/,
]
for (const path of readdirSync('dist', { recursive: true }).sort()) {
  const name = path.replaceAll('\\', '/')
  if (name !== pdf && !site.some((pattern) => pattern.test(name))) continue
  let bytes = readFileSync('dist/' + path)
  if (name.endsWith('.html')) {
    bytes = Buffer.from(
      bytes.toString().replace('</head>', '<meta name="telepathy-kit" content="local"></head>'),
    )
  }
  add('dist/' + name, bytes)
}
for (const name of [
  'index.html',
  'kit/index.html',
  'recorder/index.html',
  'live/index.html',
  'datasets/index.html',
  'channels/index.html',
]) {
  if (!files[folder + '/dist/' + name]) throw new Error('Missing studio page ' + name)
}
const archive = zipSync(files, { level: 6 })
const hash = createHash('sha256').update(archive).digest('hex')
writeFileSync('dist/kit/' + folder + '.zip', archive)
writeFileSync('dist/kit/SHA256.txt', hash + '  ' + folder + '.zip\n')
console.log(
  'Mac connection kit · ' +
    Object.keys(files).length +
    ' files · ' +
    archive.length +
    ' bytes · SHA256 ' +
    hash,
)
