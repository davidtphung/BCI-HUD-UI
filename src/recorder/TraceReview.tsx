import { useMemo, useState } from 'react'
import { AlignHorizontalDistributeCenter } from 'lucide-react'
import { notes } from '../engine/audio'
import {
  emptyRound,
  measure,
  midpoint,
  pitch,
  position,
  protocol as p,
  replayThreshold,
  type Segment,
} from './protocol'

const sections = ['Before · cues', 'Before · music', 'Calibration', 'After · cues', 'After · music']

function Inspection({ segment: s, sharedScale }: { segment: Segment; sharedScale: number }) {
  const [index, set] = useState(() => ((s.pulses[0] ?? 0) + p.leadMs) / p.stepMs)
  const { frames, task } = s
  const threshold = s.thresholdUv ?? midpoint(s.levels)
  const count = frames.length
  const first = p.leadMs / p.stepMs
  const span =
    (task === 'targets' ? p.targetMs : task === 'music' ? p.slotMs : p.calibrationMs / 2) / p.stepMs
  const boundaries = Array.from({ length: (count - first) / span }, (_, i) => first + i * span)
  const chart = useMemo(() => {
    const peak = Math.max(...frames.map((f) => f.rms_uv))
    const scale = Math.max(sharedScale, peak, 1)
    const x = (i: number) => (800 * i) / (count - 1)
    const y = (uv: number) => 146 - 130 * (uv / scale)
    const points = frames.map((f, i) => x(i).toFixed(2) + ',' + y(f.rms_uv).toFixed(2)).join(' ')
    return { peak, x, y, points }
  }, [frames, sharedScale, count])
  const { x, y } = chart
  const frame = frames[index],
    t = index * p.stepMs - p.leadMs
  const step = position(task, t)
  const label =
    t < 0
      ? 'Lead-in'
      : task === 'targets'
        ? 'Cue ' + (step + 1) + ' · ' + (p.targets[step] ? 'Select' : 'Rest')
        : task === 'music'
          ? 'Step ' + (step + 1) + ' · ' + notes[pitch(step)]
          : step
            ? 'Activate'
            : 'Rest'
  const where = (t / 1000).toFixed(3) + ' s'
  const next = s.pulses.find((time) => time > t) ?? s.pulses[0]
  return (
    <>
      <div className="trace-pane">
        <div className="trace-meta">
          <b>CH{s.settings.channel} · RMS</b>
          <span>Peak {chart.peak.toFixed(1)} µV</span>
        </div>
        <svg
          viewBox="0 0 800 156"
          preserveAspectRatio="none"
          role="img"
          aria-label={
            'Muscle signal with ' +
            s.pulses.length +
            ' clicks and threshold at ' +
            threshold.toFixed(1) +
            ' microvolts'
          }
          onPointerDown={(e) => {
            const box = e.currentTarget.getBoundingClientRect()
            set(
              Math.max(
                0,
                Math.min(count - 1, Math.round(((count - 1) * (e.clientX - box.left)) / box.width)),
              ),
            )
          }}
        >
          <rect x={0} y={0} width={x(first)} height={156} fill="#ffffff13" />
          {boundaries.map((b) => (
            <line key={b} x1={x(b)} x2={x(b)} y1="0" y2="156" stroke="#ffffff25" />
          ))}
          <line
            x1={0}
            x2={800}
            y1={y(threshold)}
            y2={y(threshold)}
            stroke="#dbb7ff"
            strokeDasharray="6 4"
            strokeWidth={1.5}
          />
          <polyline
            points={chart.points}
            stroke="#75f2ce"
            vectorEffect="non-scaling-stroke"
            strokeWidth={1.5}
            fill="none"
          />
          {s.pulses.map((time) => {
            const idx = (time + p.leadMs) / p.stepMs
            return <circle key={time} cx={x(idx)} cy={y(frames[idx].rms_uv)} r="5.5" fill="#ffc084" />
          })}
          <line
            x1={x(index)}
            x2={x(index)}
            y1={0}
            y2={156}
            stroke="white"
            vectorEffect="non-scaling-stroke"
            strokeWidth={1.5}
          />
        </svg>
        <input
          type="range"
          min={0}
          max={count - 1}
          step={1}
          value={index}
          onChange={(e) => set(e.target.valueAsNumber)}
          aria-label="Inspect sample"
          aria-valuetext={label + ' · ' + where + ' · ' + frame.rms_uv.toFixed(1) + ' microvolts RMS'}
        />
        <div className="trace-meta">
          <span>{label}</span>
          <span>
            {where}
            {frame.pulse ? ' · Click' : ''}
          </span>
        </div>
        <div className="trace-meta">
          <b>{frame.rms_uv.toFixed(1)} µV RMS</b>
          <span>Raw {frame.ch[s.settings.channel - 1].toFixed(1)} µV</span>
        </div>
      </div>
      <div className="trace-legend">
        <span>Threshold · {threshold.toFixed(1)} µV</span>
        {task !== 'calibration' && <span>{s.pulses.length} clicks</span>}
        {next !== undefined && (
          <button className="report-link" onClick={() => set((next + p.leadMs) / p.stepMs)}>
            Next click →
          </button>
        )}
      </div>
      <div className="pair-copy">
        {count.toLocaleString('en-US')} samples at 200 Hz. Drag the slider or use the arrow keys to
        inspect individual samples. The shaded two-second lead-in is unscored.{' '}
        {task === 'calibration'
          ? 'The dashed line shows the threshold calculated after this segment.'
          : 'The dashed line marks the threshold. Each orange dot is a detected click.'}
      </div>
    </>
  )
}

function ThresholdComparison({ original, calibrated }: { original: Segment; calibrated: number }) {
  const [alternate, swap] = useState(false)
  const alternateUv = original.condition === 'before' ? calibrated : p.baselineUv
  const replay = useMemo(
    () => (original.task === 'calibration' ? null : replayThreshold(original, alternateUv)),
    [original, alternateUv],
  )
  if (!replay) return <Inspection segment={original} sharedScale={calibrated} />
  const result = alternate ? replay : original
  const metrics = measure({
    ...emptyRound(),
    [result.task === 'music' ? 'musicPulseMs' : 'targetPulseMs']: result.pulses,
  })
  return (
    <>
      <div className="pair-copy">
        Keep the recorded signal fixed and switch thresholds. The replay changes only the detector. Your
        measured scores and fatigue ratings stay unchanged.
      </div>
      <div className="threshold-options" role="group" aria-label="Compare thresholds">
        {[original, replay].map((take, i) => (
          <button key={i} aria-pressed={take === result} onClick={() => swap(i === 1)}>
            {i ? 'Replay' : 'Recorded'} · {take.thresholdUv!.toFixed(1)} µV
          </button>
        ))}
      </div>
      <div className="threshold-score" role="status">
        {alternate ? 'Replay' : 'Recorded'} ·{' '}
        {result.task === 'targets'
          ? metrics.correct + ' of 8 correct · ' + metrics.extras + ' extra clicks'
          : metrics.notes + ' of 16 notes · ' + metrics.repeats + ' repeats'}
      </div>
      <Inspection segment={result} sharedScale={Math.max(p.baselineUv, calibrated)} />
    </>
  )
}

export function TraceReview({ segments, fromFile }: { segments: Segment[]; fromFile: boolean }) {
  const [selected, choose] = useState(0)
  const [visible, show] = useState(false)
  return (
    <details className="trace-review pair-method" onToggle={(e) => show(e.currentTarget.open)}>
      <summary>Inspect the recorded signal</summary>
      {visible && (
        <>
          <label>
            <AlignHorizontalDistributeCenter size={17} /> Segment
            <select value={selected} onChange={(e) => choose(Number(e.target.value))}>
              {sections.map((name, i) => (
                <option key={name} value={i}>
                  {name}
                </option>
              ))}
            </select>
          </label>
          {fromFile && (
            <div className="pair-copy">
              Replayed all five segments locally. The recorded signals reproduce the calibration and
              switch times. The file supplies the source and ratings.
            </div>
          )}
          <ThresholdComparison
            key={selected}
            original={segments[selected]}
            calibrated={midpoint(segments[2].levels)}
          />
        </>
      )}
    </details>
  )
}
