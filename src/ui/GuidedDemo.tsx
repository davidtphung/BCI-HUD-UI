import { Play, Square, X } from 'lucide-react'
import type { Runtime } from '../engine/Runtime'
import { demoDuration, type SpringDemo } from '../engine/SpringDemo'

export function DemoButton({ r, start }: { r: Runtime; start: () => void }) {
  const reason = r.trial
    ? 'Finish the active trial first'
    : r.chosen !== 'Simulator'
      ? 'Select Simulator for the guided demo'
      : r.opts.locked
        ? 'Unlock the cursor first'
        : ''
  return (
    <button
      className="demo-button"
      disabled={!r.demo && !r.canDemo}
      title={reason || 'Watch stiffness change the delay from intent to arrival'}
      onClick={() => (r.demo ? r.stopDemo() : start())}
    >
      {r.demo ? <Square size={13} fill="currentColor" /> : <Play size={14} fill="currentColor" />}
      {r.demo ? 'Stop demo' : '10-Second Guided Demo'}
    </button>
  )
}

function ShiftPlot({ values }: { values: number[] }) {
  const scale = 22 / Math.max(1, ...values)
  return (
    <svg aria-hidden="true" className="shift-plot" viewBox="0 0 96 30">
      <path stroke="#484561" strokeDasharray="2 3" d="M2 26H94" />
      {values.map((v, i) => (
        <rect
          key={i}
          width="8"
          height={v * scale}
          x={2 + i * 12}
          y={26 - v * scale}
          rx="2"
          fill={i === 0 ? '#ffc274' : i === values.length - 1 ? '#62f2d0' : '#a28af9'}
        />
      ))}
    </svg>
  )
}

export function DemoStrip({ demo, stop }: { demo: SpringDemo; stop: () => void }) {
  return (
    <div className="demo-strip">
      <b className="demo-state">
        DEMO <span>{Math.ceil((demoDuration - demo.elapsed) / 1000)}s</span>
      </b>
      <div className="demo-k">
        k <strong>{demo.k}</strong>
      </div>
      <ShiftPlot values={demo.shifts} />
      <div className="demo-shift" data-peak={demo.shifts.length === 1}>
        Label shift <b>{demo.shift ?? '—'} ms</b>
      </div>
      <button onClick={stop} title="Stop guided demo" aria-label="End guided demo">
        <X size={16} />
      </button>
      <progress max={demoDuration} value={demo.elapsed} aria-label="Demo progress" />
    </div>
  )
}

export function DemoOutcome({ r }: { r: Runtime }) {
  const result = r.demoResult!
  return (
    <div className="demo-outcome" role="status">
      <ShiftPlot values={result.shifts} />
      <div>
        <strong>
          Label shift &nbsp; {result.shifts[0]} → {result.shift} ms
        </strong>
        <small>k 60 → {result.k} · Same input distance · Controls restored</small>
      </div>
      <button onClick={() => r.stopDemo()} aria-label="Dismiss demo result">
        <X size={16} />
      </button>
    </div>
  )
}
