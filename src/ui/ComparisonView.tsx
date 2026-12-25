import { useState } from 'react'
import { ArrowLeftRight, CirclePause, Download, LocateFixed, Square, X } from 'lucide-react'
import { armDuration, type Comparison, type ComparisonResult } from '../engine/Comparison'
import type { Runtime } from '../engine/Runtime'
import { download } from './Scoreboard'

export function TestButton({ r, start }: { r: Runtime; start: () => void }) {
  return (
    <button
      className="test-button"
      disabled={!r.comparison && !r.canCompare}
      title={
        r.comparison
          ? 'Discard the test'
          : 'Select the mint target for 15 seconds with each cursor in Simulator mode'
      }
      onClick={() => (r.comparison ? r.stopComparison() : start())}
    >
      {r.comparison ? (
        <>
          <Square size={13} fill="currentColor" />
          Stop test
        </>
      ) : (
        <>
          <ArrowLeftRight size={16} />
          Raw vs Elastic <span>30s</span>
        </>
      )}
    </button>
  )
}

export function TestStrip({ test, stop }: { test: Comparison; stop: () => void }) {
  const { hits, misses } = test.live
  return (
    <div className="demo-strip test-strip">
      <b className="demo-state" aria-live="polite">
        {test.arm === 'Raw' ? '1/2 Raw' : '2/2 Elastic'}
      </b>
      <b>{test.seconds}s</b>
      <div>
        {hits} {hits === 1 ? 'hit' : 'hits'} · {misses} {misses === 1 ? 'miss' : 'misses'}
      </div>
      <button onClick={stop} aria-label="End cursor test">
        <X size={16} />
      </button>
      <progress max={armDuration * 2} value={test.elapsed} aria-label="Test progress" />
    </div>
  )
}

export function ParkButton({ r, action }: { r: Runtime; action: () => void }) {
  return (
    <button
      className="park"
      onClick={action}
      aria-keyshortcuts="P"
      title={r.parked ? 'Recover at center (P)' : 'Pause pointing and cancel any pending click (P)'}
    >
      {r.parked ? (
        <>
          <LocateFixed size={15} />
          Recover
        </>
      ) : (
        <>
          <CirclePause size={15} />
          Park
        </>
      )}
    </button>
  )
}

export function TestSummary({ result, again }: { result: ComparisonResult; again: () => void }) {
  const [preferred, prefer] = useState('')
  const [comment, note] = useState('')
  const [consent, allow] = useState(false)
  function save() {
    if (!consent) return
    const record = {
      task: 'Telepathy Studio · cursor comparison',
      source: 'Simulator',
      order: ['Raw', 'Elastic'],
      secondsPerCondition: armDuration / 1000,
      settings: { k: 180, c: 18, m: 1, latencyMs: 0, noise: false, magnetism: false },
      results: result,
      preferred: preferred || null,
      observation: comment.trim() || null,
      permission: 'Local copy only. Ask separately before sharing or publishing.',
    }
    download(
      new Blob([JSON.stringify(record, null, 2)], { type: 'application/json' }),
      'telepathy-cursor-test.json',
    )
  }
  const { raw, elastic } = result
  const time = (v: number | null) => (v === null ? '—' : Math.round(v) + ' ms')
  const rate = (v: number | null) => (v === null ? '—' : Math.round(100 * v) + '%')
  return (
    <div className="test-results">
      <div className="eyebrow">Simulator · 15 seconds per cursor</div>
      <table>
        <caption>Your selections</caption>
        <thead>
          <tr>
            <th scope="col">Metric</th>
            <th scope="col">Raw</th>
            <th scope="col">Elastic</th>
          </tr>
        </thead>
        <tbody>
          {[
            ['Hits', raw.hits, elastic.hits],
            ['Missed clicks', raw.misses, elastic.misses],
            ['Median time', time(raw.medianMs), time(elastic.medianMs)],
            ['Error rate', rate(raw.errorRate), rate(elastic.errorRate)],
          ].map(([name, a, b]) => (
            <tr key={name}>
              <th scope="row">{name}</th>
              <td>{a}</td>
              <td>{b}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p>
        {raw.medianMs === null || elastic.medianMs === null
          ? 'Select at least one mint target with each cursor to compare timing.'
          : 'Median time includes retries until a hit. Error rate counts missed clicks divided by all scored clicks.'}{' '}
        Raw always goes first. Practice and fatigue can affect the second round.
      </p>
      <button className="outline" onClick={again}>
        <ArrowLeftRight />
        Try again
      </button>
      <details>
        <summary>Save this session with optional feedback</summary>
        <p>
          Ask before saving someone else’s feedback. Skip any question. Leave out names and health
          information.
        </p>
        <label>
          Which cursor felt easier to control?
          <select value={preferred} onChange={(event) => prefer(event.target.value)}>
            <option value="">Skip</option>
            <option>Raw</option>
            <option>Elastic</option>
            <option>No preference</option>
          </select>
        </label>
        <label>
          When did you know a selection worked?
          <textarea
            rows={3}
            value={comment}
            maxLength={600}
            onChange={(event) => note(event.target.value)}
          />
        </label>
        <label className="consent">
          <input type="checkbox" checked={consent} onChange={(event) => allow(event.target.checked)} />I
          have permission to save these results locally.
        </label>
        <button className="primary" disabled={!consent} onClick={save}>
          <Download size={16} />
          Download test JSON
        </button>
        <p>Nothing is uploaded. Closing clears this test and its notes.</p>
      </details>
    </div>
  )
}

export function TestCoach({ test }: { test: Comparison }) {
  const score = test.live
  return (
    <aside className="card test-coach" aria-label="Test instructions">
      <div className="eyebrow">Cursor test &nbsp; / &nbsp; 30 seconds</div>
      <h2>Select the mint target</h2>
      <p>Click or use the arrow keys and Enter. The target moves after each hit.</p>
      <ol>
        <li aria-current={test.arm === 'Raw' ? 'step' : undefined}>
          <strong>01 &nbsp; Raw</strong>
          <small>15s</small>
          <p>The cursor follows your input directly.</p>
        </li>
        <li aria-current={test.arm === 'Elastic' ? 'step' : undefined}>
          <strong>02 &nbsp; Elastic</strong>
          <small>15s</small>
          <p>The spring follows your input with a short delay.</p>
        </li>
      </ol>
      <div className="row">
        <span>Median time</span>
        <b>{score.medianMs === null ? '—' : Math.round(score.medianMs) + ' ms'}</b>
      </div>
      <div className="row">
        <span>Error rate</span>
        <b>{score.errorRate === null ? '—' : Math.round(score.errorRate * 100) + '%'}</b>
      </div>
    </aside>
  )
}
