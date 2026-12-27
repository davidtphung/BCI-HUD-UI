import { useState, useEffect, useRef } from 'react'
import {
  Download,
  FileUp,
  Play,
  Square,
  Printer,
  ArrowRight,
  AudioLines,
  CircleCheck,
  CircleX,
} from 'lucide-react'
import { enableAudio, playNote, notes } from '../engine/audio'
import { renderLoop } from '../engine/wave'
import { compare, midpoint, protocol as p, type Segment, type Summary } from './protocol'
import { openSummary, saveJson, reportData, sendSummary, type Review } from './files'
import { TraceReview } from './TraceReview'
import type { Session } from './Session'
import './report.css'

export function OpenReport({ load }: { load: (r: Review) => void }) {
  const [error, set] = useState('')
  const input = useRef<HTMLInputElement>(null)
  return (
    <>
      <input
        type="file"
        accept=".json,application/json"
        hidden
        ref={input}
        aria-label="Choose a session JSON"
        onChange={async (e) => {
          const file = e.currentTarget.files?.[0]
          e.currentTarget.value = ''
          if (!file) return
          try {
            const s = await openSummary(file)
            if (input.current) {
              set('')
              load(s)
            }
          } catch (err) {
            if (input.current) set(err instanceof Error ? err.message : 'Unable to read this file.')
          }
        }}
      />
      <button
        className="report-link"
        disabled={!window.isSecureContext}
        onClick={() => input.current?.click()}
      >
        <FileUp size={16} />
        Open session JSON
      </button>
      {error && (
        <div className="report-alert" role="alert">
          {error}
        </div>
      )}
    </>
  )
}

function MusicCompare({ summary }: { summary: Summary }) {
  const [playing, set] = useState<number | null>(null)
  const [beat, step] = useState(-1)
  const [error, fail] = useState(false)
  const result = compare(summary)
  const takes = [result.before, result.after]
  useEffect(() => {
    if (playing === null) return
    const score = compare(summary)[playing === 0 ? 'before' : 'after'].steps
    let index = 0
    function advance() {
      if (index === score.length) {
        set(null)
        return
      }
      if (score[index] >= 0) playNote(score[index], 0)
      step(index++)
    }
    advance()
    const id = window.setInterval(advance, p.slotMs)
    return () => clearInterval(id)
  }, [playing, summary])
  return (
    <div className="paired-music">
      <div className="paired-heading">
        <AudioLines size={19} />
        Recorded phrases <small>800 ms / step</small>
      </div>
      {takes.map(({ steps, notes: count }, i) => {
        const title = i === 0 ? 'Before' : 'After'
        const active = i === playing
        return (
          <div className="paired-voice" key={title}>
            <div>
              <button
                className="report-play"
                aria-label={(active ? 'Stop ' : 'Play ') + title.toLowerCase()}
                disabled={!count}
                onClick={() => {
                  if (!enableAudio()) {
                    fail(true)
                    return
                  }
                  set(active ? null : i)
                }}
              >
                {active ? <Square /> : <Play />}
                {title}
              </button>
              <small>
                {count} {count === 1 ? 'note' : 'notes'}
              </small>
              <button
                className="paired-wav"
                aria-label={'Save ' + title.toLowerCase() + ' WAV'}
                disabled={!count}
                onClick={async () => {
                  try {
                    await renderLoop(
                      steps,
                      30000 / p.slotMs,
                      0,
                      'telepathy-ganglion-' +
                        summary.source.toLowerCase() +
                        '-' +
                        title.toLowerCase() +
                        '.wav',
                    )
                  } catch {
                    fail(true)
                  }
                }}
              >
                <Download size={13} />
                WAV
              </button>
            </div>
            <ol aria-label={title + ' music steps'}>
              {steps.map((note, j) => (
                <li
                  key={j}
                  className={note < 0 ? 'silent' : ''}
                  aria-current={active && beat === j ? 'step' : undefined}
                  aria-label={'Step ' + (j + 1) + ' ' + (notes[note] ?? 'rest')}
                >
                  {notes[note] ?? '–'}
                </li>
              ))}
            </ol>
          </div>
        )
      })}
      {error && <div role="alert">Audio is unavailable. The note sequences are still recorded.</div>}
    </div>
  )
}

const fmt = (value: number | null, suffix = '', sign = false) =>
  value === null ? '—' : (sign && value > 0 ? '+' : '') + Number(value.toFixed(1)) + suffix

export function Report({
  summary,
  session,
  segments = session?.segments,
  caseStudy = false,
  imported = false,
}: {
  summary: Summary
  session?: Session
  segments?: Segment[]
  caseStudy?: boolean
  imported?: boolean
}) {
  const { before: a, after: b, delta } = compare(summary)
  const [error, message] = useState('')
  const rows: [string, number | null, number | null, string?, string?][] = [
    ['Cue accuracy', a.accuracy, b.accuracy, '%', ' pp'],
    ['Targets hit', a.hits, b.hits, ' / 6', ''],
    ['Extra clicks', a.extras, b.extras],
    ['Median response', a.medianMs, b.medianMs, ' ms'],
    ['Fatigue at start', a.fatigueStart, b.fatigueStart, ' / 10', ''],
    ['Fatigue at end', a.fatigueEnd, b.fatigueEnd, ' / 10', ''],
    ['Fatigue change', a.fatigueChange, b.fatigueChange],
    ['Notes recorded', a.notes, b.notes, ' / 16', ''],
    ['Distinct pitches', a.unique, b.unique, ' / 4', ''],
    ['Bars with notes', a.bars, b.bars, ' / 4', ''],
    ['Repeat presses', a.repeats, b.repeats],
  ]
  const { restUv, activeUv } = summary.calibration
  const example = summary.source === 'Example'
  return (
    <div className="pair-report">
      <div className="pair-meta">
        <b>
          {example
            ? 'Simulated example'
            : summary.source === 'Practice'
              ? 'Practice · simulated EMG'
              : imported
                ? 'Ganglion · file source'
                : 'Ganglion · bridge source'}
        </b>
        <span>
          CH{summary.settings.channel} · {summary.settings.notch} Hz notch · 200 Hz
        </span>
      </div>
      <div className="pair-copy">
        {example
          ? 'A generated signal runs twice. Two lighter gestures register after calibration, along with one unintended movement. No person supplied fatigue ratings.'
          : summary.source === 'Practice'
            ? 'This rehearsal uses generated samples controlled by keyboard or touch. It contains no board data.'
            : 'The local bridge reports a Ganglion stream. This single fixed-order session cannot separate calibration from practice, rest or fatigue.'}
      </div>
      <div className="pair-conditions">
        {[a, b].map((round, i) => (
          <div key={i}>
            <span>{i ? 'After · calibrated' : 'Before · fixed'}</span>
            <strong>{fmt(i ? midpoint(summary.calibration) : p.baselineUv, ' µV')}</strong>
            <div className="pair-cues">
              {round.cues.map((cue, j) => {
                const description =
                  'Cue ' +
                  (j + 1) +
                  ' · ' +
                  (cue.go ? 'Select' : 'Rest') +
                  ' · ' +
                  cue.times.length +
                  ' clicks'
                return (
                  <span
                    key={j}
                    title={description}
                    aria-label={description}
                    className={cue.correct ? 'correct' : 'incorrect'}
                  >
                    {cue.correct ? <CircleCheck /> : <CircleX />}
                  </span>
                )
              })}
            </div>
            <small>{round.correct} of 8 cues correct</small>
          </div>
        ))}
      </div>
      <div className="pair-copy">
        Mean RMS at rest was {fmt(restUv, ' µV')} and during activation was {fmt(activeUv, ' µV')}. The
        calibrated threshold is halfway between them.
      </div>
      <table>
        <caption>Before and after calibration</caption>
        <thead>
          <tr>
            <th scope="col">Measure</th>
            <th scope="col">Before</th>
            <th scope="col">After</th>
            <th scope="col">Change</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(([label, x, y, unit, du = unit], i) => (
            <tr key={label} className={[0, 4, 7].includes(i) ? 'pair-group' : ''}>
              <th scope="row">{label}</th>
              <td>{fmt(x, unit, i === 6)}</td>
              <td>{fmt(y, unit, i === 6)}</td>
              <td>{fmt(x === null || y === null ? null : y - x, du, true)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="pair-copy">
        Change is after minus before. “pp” means percentage points. Fatigue is self-rated from 0 to 10. A
        dash means no rating or no hit.{' '}
        {delta.fatigueChange === null ? 'No paired fatigue change is available.' : ''}
      </div>
      <MusicCompare summary={summary} />
      {segments && <TraceReview segments={segments} fromFile={imported} />}
      <details className="pair-method">
        <summary>How the scores work</summary>
        <div className="pair-copy">
          Each 1.6-second cue counts once. Six select cues require exactly one click and two rest cues
          require none. A target hit means at least one click on a select cue. Rest clicks and duplicate
          clicks count as extras. Median response measures the first click on hit targets from cue onset
          on the sample clock, including filter delay.
        </div>
        <div className="pair-copy">
          Fatigue change is end minus start in each round. Positive numbers mean more fatigue. Only the
          first pulse in each music step adds a note. Extra pulses count as repeats. More notes can mean
          a busier phrase or unintended presses. Ask the player which they intended.
        </div>
      </details>
      <div className="pair-actions">
        {session && (
          <button
            onClick={() => {
              try {
                sendSummary(summary)
              } catch {
                message(
                  'Browser storage is blocked. Save the summary, then open it on the case study page.',
                )
              }
            }}
          >
            View in case study <ArrowRight />
          </button>
        )}
        {!example && (
          <button
            onClick={() => saveJson(reportData(summary), summary.source.toLowerCase() + '-summary')}
          >
            <Download />
            Summary JSON
          </button>
        )}
        {session && (
          <button
            onClick={() =>
              saveJson(
                { ...session.recording(), metrics: compare(summary) },
                summary.source.toLowerCase() + '-recording',
              )
            }
          >
            <Download />
            Raw recording
          </button>
        )}
        {!caseStudy && (
          <button onClick={() => window.print()}>
            <Printer />
            Print report
          </button>
        )}
      </div>
      {session && (
        <div className="pair-copy">
          The raw recording contains{' '}
          {session.segments.reduce((n, s) => n + s.frames.length, 0).toLocaleString('en-US')}{' '}
          four-channel samples. Only the summary moves to the case study, in this tab. Save the recording
          first if you want to keep it. Nothing is uploaded.
        </div>
      )}
      {error && (
        <div role="alert" className="report-alert">
          {error}
        </div>
      )}
    </div>
  )
}
