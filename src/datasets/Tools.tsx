import { useMemo, useState } from 'react'
import { ArrowRight, Check, CircleAlert, Download, FileCode2, ListChecks } from 'lucide-react'
import { emptyRound, measure, midpoint, protocol as p, replayThreshold } from '../recorder/protocol'
import { Report } from '../recorder/Report'
import { runChecks } from './checks'
import { exportsByName } from './formats'
import type { Dataset } from './model'

export function Compare({ data }: { data: Dataset }) {
  const { before, after } = data.metrics
  const calibrated = midpoint(data.summary.calibration)
  const [limit, set] = useState(30)
  const trial = useMemo(
    () =>
      measure({
        ...emptyRound(),
        targetPulseMs: replayThreshold(data.segments[0], limit).pulses,
        musicPulseMs: replayThreshold(data.segments[1], limit).pulses,
      }),
    [data, limit],
  )
  const [open, show] = useState(false)
  const metrics = [before, after, trial]
  return (
    <section className="results paper" aria-labelledby="comparison">
      <div className="compare-grid">
        <div>
          <div className="eyebrow">Fixed input · variable threshold</div>
          <h2 id="comparison">What changes?</h2>
          <p>{data.config.description}</p>
          <div className="custom">
            <label htmlFor="test-uv">Try a threshold</label>
            <output htmlFor="test-uv">{limit} µV</output>
            <input
              id="test-uv"
              type="range"
              min={5}
              max={80}
              step={1}
              value={limit}
              onChange={(e) => set(e.target.valueAsNumber)}
              aria-label="Try a threshold"
            />
          </div>
          <p className="subtle">
            The slider changes only the test column. Exports keep the original two takes.
          </p>
        </div>
        <div>
          <table aria-label="Threshold comparison">
            <thead>
              <tr>
                <th>Threshold</th>
                <th>
                  Before <span>{p.baselineUv} µV</span>
                </th>
                <th>
                  After <span>{calibrated.toFixed(1)} µV</span>
                </th>
                <th>
                  Test <span>{limit} µV</span>
                </th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <th scope="row">Cue accuracy</th>
                {metrics.map((m, i) => (
                  <td key={i}>{m.accuracy}%</td>
                ))}
              </tr>
              <tr>
                <th scope="row">Extra clicks</th>
                {metrics.map((m, i) => (
                  <td key={i}>{m.extras}</td>
                ))}
              </tr>
              <tr>
                <th scope="row">Notes</th>
                {metrics.map((m, i) => (
                  <td key={i}>{m.notes}</td>
                ))}
              </tr>
              <tr>
                <th scope="row">Repeat presses</th>
                {metrics.map((m, i) => (
                  <td key={i}>{m.repeats}</td>
                ))}
              </tr>
            </tbody>
          </table>
          <p className="subtle">8 cues · 10 intended notes in 16 steps. Extra notes can be unwanted.</p>
        </div>
      </div>
      <details className="full-results" onToggle={(e) => show(e.currentTarget.open)}>
        <summary>Full report, music &amp; individual samples</summary>
        {open && <Report summary={data.summary} segments={data.segments} />}
      </details>
    </section>
  )
}

export function Checks({ data }: { data: Dataset }) {
  const [checks, set] = useState<ReturnType<typeof runChecks>>()
  const passed = checks?.filter((c) => c.ok).length
  return (
    <section className="safety paper">
      <div className="tool-heading">
        <div>
          <h2>Stream checks</h2>
          <p>
            Replay a valid session, then inject faults into separate copies. No board connection is
            opened.
          </p>
        </div>
        <button className="solid" onClick={() => set(runChecks(data))}>
          <ListChecks size={18} />
          Run checks
        </button>
      </div>
      {checks && (
        <>
          <p role="status">
            {passed} of {checks.length} checks passed · {data.config.title}
          </p>
          <ul>
            {checks.map((c) => (
              <li className={c.ok ? 'pass' : 'fail'} key={c.name}>
                {c.ok ? <Check size={16} /> : <CircleAlert size={16} />}
                <div>
                  <strong>{c.name}</strong>
                  <small>{c.ok ? c.detail : 'Unexpected result'}</small>
                </div>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  )
}

type FileName = keyof typeof exportsByName

function save(name: FileName, data: Dataset) {
  const file = exportsByName[name].make(data)
  const type = name.endsWith('.txt')
    ? 'text/plain'
    : name.endsWith('.csv')
      ? 'text/csv'
      : name.endsWith('.jsonl')
        ? 'application/x-ndjson'
        : 'application/json'
  const url = URL.createObjectURL(new Blob([file], { type }))
  const a = document.createElement('a')
  a.href = url
  a.download = 'simulated-' + data.config.id + '-' + name
  a.click()
  window.setTimeout(() => URL.revokeObjectURL(url), 3000)
}
function inspect(name: FileName, data: Dataset) {
  if (name === 'recording.json') return JSON.stringify(data.segments[0].frames[0], null, 2)
  const file = exportsByName[name].make(data)
  if (name.endsWith('.txt')) return file.split('\n', 8).join('\n')
  if (name.endsWith('.csv')) return file.split('\n', 4).join('\n')
  if (name.endsWith('.jsonl')) return JSON.stringify(JSON.parse(file.split('\n', 1)[0]), null, 2)
  return JSON.stringify(JSON.parse(file).runs[0].frames[0], null, 2)
}
export function Exports({ data, base }: { data: Dataset; base: string }) {
  const [file, select] = useState<FileName>('recording.json')
  const preview = useMemo(() => inspect(file, data), [data, file])
  return (
    <section className="exports paper" id="formats" aria-labelledby="export-title">
      <div className="tool-heading">
        <div>
          <h2 id="export-title">Data &amp; file formats</h2>
          <p>
            Choose a file to preview its structure. Each export contains the full{' '}
            {data.config.title.toLowerCase()} session.
          </p>
        </div>
        <a
          href="https://github.com/davidtphung/BCI-HUD-UI/tree/claw/analysis/datasets"
          target="_blank"
          rel="noreferrer"
        >
          Schema &amp; Python runner <ArrowRight size={15} />
        </a>
      </div>
      <div className="format-grid">
        <div className="formats" role="group" aria-label="File previews">
          {(Object.keys(exportsByName) as FileName[]).map((name) => (
            <button key={name} aria-pressed={file === name} onClick={() => select(name)}>
              <FileCode2 size={18} />
              <span>
                {exportsByName[name].title}
                <small>{exportsByName[name].hint}</small>
              </span>
            </button>
          ))}
        </div>
        <div className="sample">
          <div>
            <span>
              {file.endsWith('.txt')
                ? 'Header + 2 samples'
                : file.endsWith('.csv')
                  ? 'First 3 rows'
                  : file.endsWith('.jsonl')
                    ? 'First message'
                    : 'First frame'}
            </span>
            <button className="solid" onClick={() => save(file, data)}>
              <Download size={16} />
              Save {file}
            </button>
          </div>
          <pre tabIndex={0} aria-label="File preview">
            <code>{preview}</code>
          </pre>
        </div>
      </div>
      {file === 'openbci.txt' ? (
        <p className="subtle">
          In{' '}
          <a href="https://github.com/OpenBCI/OpenBCI_GUI/releases" target="_blank" rel="noreferrer">
            OpenBCI GUI
          </a>
          , choose Playback, select the saved TXT and start the session. EXG channels 0–3 map to CH1–4.
          The clock and signal are simulated.
        </p>
      ) : (
        <p className="subtle">
          Open recording.json with <a href={base + 'recorder/'}>Open session JSON</a>. In{' '}
          <a href={base}>Spring Lab</a>, choose Signal settings → Playback for playback.json. The cursor
          path is scripted. Both files use the same switch times.
        </p>
      )}
    </section>
  )
}
