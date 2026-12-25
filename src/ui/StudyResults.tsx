import { useState } from 'react'
import { Download, Printer, Trash2 } from 'lucide-react'
import { changes, differences, record, type Study } from '../engine/studyReport'
import { download } from './Scoreboard'

const ms = (n: number) => Number(n.toFixed(1)).toLocaleString('en-US') + ' ms'
const percent = (n: number) => (100 * n).toFixed(1) + '%'
const ease = (n: number | null) => (n === null ? '—' : n + ' / 5')
function signed(n: number | null, unit = '') {
  if (n === null) return '—'
  const rounded = Number(n.toFixed(1))
  return (rounded > 0 ? '+' : '') + rounded.toLocaleString('en-US') + unit
}

export function StudyResults({ study, clear }: { study: Study; clear: () => void }) {
  const [permitted, allow] = useState(false)
  const { before, after, setup } = study
  const a = before.metrics,
    b = after.metrics,
    delta = differences(study)
  const change = changes[b.condition === 'size' ? 'size' : 'damping']
  const max = Math.max(1, ...a.acquisitionMs, ...b.acquisitionMs)
  const rows = [
    ['Median selection', ms(a.medianMs), ms(b.medianMs), signed(delta.medianMs, ' ms')],
    ['Misses', a.errors, b.errors, signed(delta.errors)],
    [
      'Error rate',
      percent(a.errorRate),
      percent(b.errorRate),
      signed(delta.errorPercentagePoints, ' pp'),
    ],
    ['Active time', ms(a.durationMs), ms(b.durationMs), signed(delta.durationMs, ' ms')],
    [
      'First note after rest',
      ms(a.acquisitionMs[3]),
      ms(b.acquisitionMs[3]),
      signed(delta.firstAfterRestMs, ' ms'),
    ],
    ['Ease', ease(before.feedback.ease), ease(after.feedback.ease), signed(delta.ease)],
    ['Resumed', before.feedback.recovery ?? '—', after.feedback.recovery ?? '—', '—'],
  ]
  return (
    <article className={'report' + (permitted ? ' can-save' : '')}>
      <div className="eyebrow">
        {setup.mode} · {setup.input} · Simulator
      </div>
      <h1>Before &amp; after</h1>
      <p className="change-description">
        {change.name} · {change.setting} · Six notes per round
      </p>
      <div className="report-grid">
        <section className="paper metrics">
          <h2>Session results</h2>
          <table aria-label="Before and after measurements">
            <thead>
              <tr>
                <th scope="col">Measure</th>
                <th scope="col">Before</th>
                <th scope="col">After</th>
                <th scope="col">Change</th>
              </tr>
            </thead>
            <tbody>
              {rows.map(([label, x, y, d]) => (
                <tr key={label}>
                  <th scope="row">{label}</th>
                  <td>{x}</td>
                  <td>{y}</td>
                  <td>{d}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p>
            Change is after minus before. Error rate is misses divided by attempts. “pp” means percentage
            points. Higher ease means easier. A dash means unanswered or inapplicable.
          </p>
        </section>
        <section className="paper note-bars">
          <h2>Time per note</h2>
          <div className="legend">
            <span>Before</span>
            <span>After</span>
          </div>
          {a.notes.map((n, i) => (
            <div key={n} className={'bar-row' + (i === 3 ? ' break-row' : '')}>
              <b>{n}</b>
              <div>
                {[a, b].map((m, j) => (
                  <div key={j} className="bar-line">
                    <svg viewBox="0 0 100 8" preserveAspectRatio="none" aria-hidden="true">
                      <rect width={(m.acquisitionMs[i] * 100) / max} height="8" rx="1" />
                    </svg>
                    <span>
                      <span className="sr-only">{j ? 'After' : 'Before'} </span>
                      {ms(m.acquisitionMs[i])}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ))}
          <p>Time includes retries. The dashed line marks the rest. Breaks and pauses are excluded.</p>
        </section>
      </div>
      {(before.feedback.note || after.feedback.note) && (
        <section className="paper observations">
          <h2>Session notes</h2>
          {before.feedback.note && (
            <p>
              <strong>Before</strong>
              {before.feedback.note}
            </p>
          )}
          {after.feedback.note && (
            <p>
              <strong>After</strong>
              {after.feedback.note}
            </p>
          )}
        </section>
      )}
      <p className="caveat">
        <b>One session, fixed order.</b> Practice, fatigue and familiarity can change the second round.
        These results describe this session only.
      </p>
      <section className="paper export-results">
        <label className="check">
          <input type="checkbox" checked={permitted} onChange={(e) => allow(e.target.checked)} />I have
          permission to save this session on this device.
        </label>
        <p>
          Ask separately before sharing. Nothing is uploaded. Clearing removes results from this tab,
          leaving any downloaded copies on your device.
        </p>
        <div className="save-actions">
          <button
            className="action"
            disabled={!permitted}
            onClick={() =>
              permitted &&
              download(
                new Blob([JSON.stringify(record(study), null, 2)], { type: 'application/json' }),
                'telepathy-usability.json',
              )
            }
          >
            <Download />
            Download JSON
          </button>
          <button
            className="secondary"
            disabled={!permitted}
            onClick={() => permitted && window.print()}
          >
            <Printer />
            Print or save PDF
          </button>
          <button className="plain stop" onClick={clear}>
            <Trash2 />
            Clear session
          </button>
        </div>
      </section>
    </article>
  )
}
