import { useState } from 'react'
import { MacSetup } from './MacSetup'
import { Activity, ArrowUpRight, Music2, Grid2X2, CircleAlert, Unplug } from 'lucide-react'
import { GanglionWS } from '../adapters/SignalAdapter'
import type { Runtime } from '../engine/Runtime'
import './ganglion.css'

function transport(ws: GanglionWS | null) {
  if (!ws?.live) return 'Waiting for data'
  if (ws.board === 'Synthetic') return 'Synthetic'
  if (ws.board !== 'Ganglion') return 'Unknown'
  if (ws.legacy) return 'Legacy'
  return ws.boardId === 46 ? 'Native BLE' : 'BLED112'
}

function advice(ws: GanglionWS, r: Runtime) {
  if (!ws.live) {
    if (!ws.lastIssue) return 'Start the bridge on this Mac and wait for the first sample.'
    if (ws.lastIssue === 'Studio fell behind')
      return 'Close busy tabs. Keep this page visible while the bridge reconnects.'
    if (
      ws.lastIssue === 'Invalid bridge data' ||
      ws.lastIssue === 'Bridge source changed' ||
      ws.lastIssue === 'Unexpected sample rate'
    )
      return 'Check the bridge version and run the software check. Close other streaming apps.'
    if (ws.interruptions)
      return 'Check the battery and receiver. Keep the board nearby while the bridge reconnects.'
    return (
      'Check that Terminal shows “Listening” and allows ' +
      location.origin +
      '. Allow local network access only for a trusted page.'
    )
  }
  if (ws.board === 'Synthetic')
    return 'Test signal only. Switch to USB or native BLE for a muscle gesture.'
  if (ws.board === 'Unknown')
    return 'Unrecognized stream. Start the supplied Ganglion bridge to enable calibration.'
  if (r.opts.locked) return 'Neural Lock is on. Unlock and release the switch before testing.'
  if (r.flatChannel)
    return (
      'CH' +
      (r.emgChannel + 1) +
      ' stayed flat for 200 samples. Confirm the channel and check its leads in OpenBCI GUI before calibrating.'
    )
  if (ws.interruptions && r.detector.status === 'Uncalibrated')
    return 'Reconnected. Check the muscle channel and calibrate again before scanning.'
  if (ws.legacy) return 'Legacy input assumes µV. Missing packet metadata limits continuity checks.'
}

// Draw against a fixed clock so a partial history never stretches to two seconds.
// Leave space after the latest sample, and never draw a line across a long stall.
function visibleSamples(r: Runtime) {
  const rows = r.monitor
  let i = rows.length
  while (i > 0 && rows[i - 1].t >= r.frame.t_ms - 2000) {
    if (i < rows.length && rows[i].t - rows[i - 1].t >= 75) break
    i--
  }
  return rows.slice(i)
}

export function GanglionPanel({
  r,
  launch,
}: {
  r: Runtime
  launch: (task: 'Daily Life' | 'WebGrid') => void
}) {
  const ws = r.adapter instanceof GanglionWS ? r.adapter : null
  const live = ws?.live
  const d = r.detector
  const ready = live && d.status === 'Calibrated'
  const progress = d.progress
  const hz = ws?.incomingHz
  const [opened, setOpen] = useState(!live)
  const samples = live ? visibleSamples(r) : []
  const current = samples.length >= 20 && r.frame.t_ms - samples[samples.length - 1].t < 75
  const tip = ws ? advice(ws, r) : undefined
  const trouble =
    ws &&
    (!live || ws.board === 'Unknown' || (ws.board === 'Ganglion' && (r.flatChannel || r.opts.locked)))
  return (
    <div className="kit">
      <div className="kit-top">
        <b>OpenBCI Ganglion</b>
        <button
          className="link"
          disabled={!window.isSecureContext || !!r.trial}
          onClick={() => void r.source(ws ? 'Simulator' : 'Ganglion')}
        >
          {ws ? 'Disconnect' : 'Connect bridge'}
        </button>
      </div>
      <div className="kit-session">
        <a href="./kit/">
          Mac connection kit &amp; setup guide <ArrowUpRight size={15} />
        </a>
        <a href="./live/#setup">
          Place electrodes and check signals <ArrowUpRight size={15} />
        </a>
        <a href="./live/">
          Ganglion Live · four-channel music <ArrowUpRight size={15} />
        </a>
        <a href="./channels/">
          Rehearse four channels <ArrowUpRight size={15} />
        </a>
        <a href="./recorder/">
          Record a before &amp; after session <ArrowUpRight size={15} />
        </a>
        <small>Start fresh to compare accuracy, fatigue and music.</small>
      </div>
      <div className="kit-monitor" aria-label="Four filtered channel traces">
        <div>
          <Activity size={16} />
          {transport(ws)}
          {live && (hz == null ? ' · Measuring…' : ' · ' + hz + ' frames/s')}
          <span>RMS{live ? (ws.board === 'Ganglion' ? ' · µV' : ' · a.u.') : ''}</span>
        </div>
        {[0, 1, 2, 3].map((i) => {
          const values = samples.map((s) => s.ch[i])
          const peak = Math.max(5, ...values.map(Math.abs))
          return (
            <div key={i} className={r.emgChannel === i ? 'kit-selected' : ''}>
              CH{i + 1}
              <svg viewBox="0 0 270 36" preserveAspectRatio="none" aria-hidden="true">
                <path d="M0 18 H270 M135 0 V36" stroke="#51546e" strokeDasharray="2 4" />
                <polyline
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.4"
                  vectorEffect="non-scaling-stroke"
                  points={values
                    .map(
                      (v, j) =>
                        (270 - 0.135 * (r.frame.t_ms - samples[j].t)).toFixed(1) +
                        ',' +
                        (18 - (16 * v) / peak).toFixed(1),
                    )
                    .join(' ')}
                />
              </svg>
              <span>{current ? r.kernel.dsp_rms(i).toFixed(1) : '—'}</span>
            </div>
          )
        })}
        <div className="kit-axis" aria-hidden="true">
          <b>−2 s</b>
          <b>−1 s</b>
          <b>Now</b>
        </div>
        <small>Auto-scale · 20-sample RMS · {r.opts.frequency} Hz notch</small>
        {ws && (
          <div className="kit-readout">
            <span>{live ? 'Target 200 Hz' : 'localhost:8765'}</span>
            <span>
              {ws.interruptions} {ws.interruptions === 1 ? 'interruption' : 'interruptions'}
            </span>
          </div>
        )}
      </div>
      {tip && (
        <div className={'kit-guidance' + (trouble ? ' attention' : '')} role="status">
          {trouble ? <CircleAlert size={16} /> : <Unplug size={16} />}
          <div>{tip}</div>
        </div>
      )}
      <details open={opened} onToggle={(e) => setOpen(e.currentTarget.open)}>
        <summary>Mac setup · EXG Experiment Bundle</summary>
        <MacSetup />
      </details>
      {live && ws?.board === 'Ganglion' && (
        <>
          <h3>Choose the muscle channel</h3>
          <div className="choices wrap">
            {[0, 1, 2, 3].map((i) => (
              <button
                key={i}
                disabled={!!r.trial}
                aria-pressed={i === r.emgChannel}
                onClick={() => {
                  if (i === r.emgChannel) return
                  r.emgChannel = i
                  if (i === 1) r.blink = false
                  r.resetSwitch()
                  r.refresh()
                }}
              >
                CH{i + 1}
              </button>
            ))}
          </div>
          {r.emgChannel !== 1 && (
            <label>
              <input
                type="checkbox"
                disabled={!!r.trial}
                checked={r.blink}
                onChange={(e) => {
                  r.blink = e.target.checked
                  r.resetSwitch()
                  r.refresh()
                }}
              />{' '}
              Also use CH2 for blinks (EOG above ±100 µV)
            </label>
          )}
          <p>
            Rest for five seconds, then gently activate the chosen muscle for five seconds. Release
            before testing. Stop if uncomfortable.
          </p>
          <div className="kit-top">
            <button
              className="primary"
              disabled={!!r.trial || r.opts.locked || r.flatChannel}
              onClick={() => {
                if (progress === null) d.start()
                else r.resetSwitch()
                r.refresh()
              }}
            >
              {progress === null ? (ready ? 'Recalibrate' : 'Calibrate') : 'Cancel calibration'}
            </button>
            <strong aria-live="polite">{d.status}</strong>
          </div>
          {progress !== null && <progress aria-label="Calibration progress" value={progress} max="1" />}
          {(ready || d.status.startsWith('Weak')) && (
            <p>
              Rest {d.rest.toFixed(1)} · Active {d.active.toFixed(1)}
              {ready ? ' · Threshold ' + d.threshold.toFixed(1) : ''} µV
            </p>
          )}
          {ready && (
            <>
              <div className="kit-top">
                <b>Test selections</b>
                <span role="status">{d.pulses} detected</span>
                <button
                  className="link"
                  onClick={() => {
                    d.pulses = 0
                    r.refresh()
                  }}
                >
                  Reset count
                </button>
              </div>
              <p>
                Try three separate gestures. Check for three selections and none at rest. If counts
                drift, check the leads and recalibrate. This drawer blocks actions during testing.
              </p>
              <div className="kit-actions">
                <button disabled={!!r.trial || r.opts.locked} onClick={() => launch('Daily Life')}>
                  <Music2 size={16} />
                  Scan notes
                </button>
                <button disabled={!!r.trial || r.opts.locked} onClick={() => launch('WebGrid')}>
                  <Grid2X2 size={16} />
                  Scan targets
                </button>
              </div>
              <p>
                These modes turn on single-switch scanning and disable dwell.{' '}
                {r.opts.locked ? 'Turn off Neural Lock to continue.' : ''}
              </p>
            </>
          )}
        </>
      )}
      <a href="./case-study/#openbci" target="_blank" rel="noreferrer">
        Read both OpenBCI case studies <ArrowUpRight className="inline" size={16} />
      </a>
    </div>
  )
}
