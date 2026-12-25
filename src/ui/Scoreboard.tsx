import { stats, type Run } from '../engine/scoring'
import { researchHandle, researchName } from './ResearchCredit'
export function Scoreboard({ runs }: { runs: Run[] }) {
  const done = runs.filter((r) => r.complete)
  const max = Math.max(0.1, ...done.map((r) => stats(r).effectiveBPS))
  return (
    <div className="scores">
      <h3>Trial comparison</h3>
      {!done.length ? (
        <p>Complete a timed trial to compare results. Free play stays separate.</p>
      ) : (
        <table>
          <thead>
            <tr>
              {[
                'Trial',
                'Effective BPS',
                'Median',
                'False / min',
                'Travel',
                'Shift',
                'Noise σ',
                'Undo cost',
              ].map((s) => (
                <th key={s}>{s}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {done
              .slice()
              .reverse()
              .map((r, i) => {
                const m = stats(r)
                return (
                  <tr key={i}>
                    <td>
                      {r.label}
                      <small>
                        {r.duration / 1000}s · {m.correct} hits · {m.errors} errors
                        {r.guided ? ' · ' + r.missed + ' missed' : ''}
                      </small>
                    </td>
                    <td>
                      {m.effectiveBPS.toFixed(2)}
                      <i style={{ width: (100 * m.effectiveBPS) / max + '%' }} />
                    </td>
                    <td>{m.correct ? m.medianMs + ' ms' : '—'}</td>
                    <td>{m.falsePerMinute.toFixed(1)}</td>
                    <td>{m.travel} px</td>
                    <td>{m.shiftMs === null ? '—' : m.shiftMs + ' ms'}</td>
                    <td>{r.frames[0]?.source === 'Simulator' ? r.frames[0].noiseLevel + ' px' : '—'}</td>
                    <td>{m.correctionMs ? m.correctionMs + ' ms' : '—'}</td>
                  </tr>
                )
              })}
          </tbody>
        </table>
      )}
      <p>
        Effective BPS uses the net hit count scaled to 60 seconds. JSON also includes the unscaled
        WebGrid formula. Atlas uses a fixed 6 × 6 reference for comparison.
      </p>
    </div>
  )
}
export function download(blob: Blob, name: string) {
  const u = URL.createObjectURL(blob),
    a = document.createElement('a')
  a.href = u
  a.download = name
  a.click()
  setTimeout(() => URL.revokeObjectURL(u), 5000)
}
export function saveJSON(runs: Run[], extra: unknown) {
  download(
    new Blob(
      [
        JSON.stringify({
          project: 'Telepathy Studio',
          exported: new Date().toISOString(),
          clock: 'milliseconds since page time origin',
          runs: runs.map((r) => ({ ...r, metrics: stats(r) })),
          extra,
        }),
      ],
      { type: 'application/json' },
    ),
    'telepathy-session.json',
  )
}
export function savePNG(runs: Run[]) {
  const c = document.createElement('canvas'),
    rows = runs.filter((r) => r.complete)
  c.width = 1920
  c.height = 2 * (300 + Math.max(1, rows.length) * 72)
  const g = c.getContext('2d')!
  g.scale(2, 2)
  g.fillStyle = 'white'
  g.fillRect(0, 0, c.width, c.height)
  const txt = (s: string, x: number, y: number, size = 16, color = '#161727', weight = 550) => {
    g.fillStyle = color
    g.font = `${weight} ${size}px "Inter Variable", sans-serif`
    g.fillText(s, x, y)
  }
  txt(researchName, 50, 55, 15, '#6544ed', 800)
  txt(researchHandle, 50 + g.measureText(researchName).width + 16, 55, 15, '#6544ed')
  g.textAlign = 'right'
  txt('TELEPATHY STUDIO', 910, 55, 15, '#6544ed')
  g.textAlign = 'left'
  txt('Trial comparison', 50, 116, 38)
  ;['Experiment', 'Effective BPS', 'Hits', 'Errors', 'Median', 'Travel'].forEach((s, i) =>
    txt(s, [50, 305, 516, 596, 694, 813][i], 177, 15, '#727487'),
  )
  const max = Math.max(0.1, ...rows.map((r) => stats(r).effectiveBPS))
  rows.forEach((r, i) => {
    const m = stats(r),
      y = 227 + 72 * i
    txt(r.label, 50, y)
    txt(m.effectiveBPS.toFixed(2), 305, y)
    txt(String(m.correct), 516, y)
    txt(String(m.errors), 596, y)
    txt(m.correct ? m.medianMs + ' ms' : '—', 694, y)
    txt(m.travel + ' px', 813, y)
    g.fillStyle = '#7452ff'
    g.fillRect(305, y + 10, (m.effectiveBPS / max) * 165, 6)
    txt(
      r.duration / 1000 + ' s · ' + [...new Set(r.frames.map((f) => f.source))].join(' / '),
      50,
      y + 20,
      12,
      '#727487',
    )
  })
  if (!rows.length) txt('No completed timed trials', 50, 227)
  txt(
    'Independent interaction design concept    /    ' + new Date().toLocaleDateString(),
    50,
    c.height / 2 - 42,
    14,
    '#737587',
  )
  c.toBlob((b) => {
    if (b) download(b, 'telepathy-summary.png')
  })
}
