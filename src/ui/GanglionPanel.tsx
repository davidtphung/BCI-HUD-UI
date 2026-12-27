import { useState } from 'react'
import { Activity, Check, Copy, ArrowUpRight, Music2, Grid2X2 } from 'lucide-react'
import { GanglionWS } from '../adapters/SignalAdapter'
import type { Runtime } from '../engine/Runtime'
import './ganglion.css'

function Command({ text }: { text: string }) {
  const [status, set] = useState('')
  return (
    <div className="kit-command">
      <code>{text}</code>
      <button
        type="button"
        aria-label={'Copy ' + text}
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(text)
            set('Copied')
          } catch {
            set('Select text')
          }
          window.setTimeout(() => set(''), 2500)
        }}
      >
        {status === 'Copied' ? <Check size={16} /> : <Copy size={16} />}
        {status}
      </button>
    </div>
  )
}

function MacSetup() {
  const [mode, set] = useState('synthetic')
  const hosted = location.origin === 'https://linked.davidtphung.com'
  return (
    <div className="kit-guide">
      <p>
        Use Python 3.11 or 3.12 on the Mac connected to your kit. In Terminal, start in the project
        folder. The launcher installs BrainFlow in a local virtual environment on first use.
      </p>
      <details>
        <summary>Get the project for the first time</summary>
        <Command text="git clone --depth 1 https://github.com/davidtphung/BCI-HUD-UI.git && cd BCI-HUD-UI" />
        <p>
          For a fully local session, use Node 22.12+ and run <code>npm ci &amp;&amp; npm run dev</code>.
          Open <a href="http://localhost:5173/#openbci">localhost:5173</a>. Run the bridge in a second
          terminal in the same folder.
        </p>
      </details>
      <p>
        Start with a synthetic signal. Press Control+C before changing modes. For hardware, verify all
        four traces in OpenBCI GUI and quit it first.
      </p>
      <div className="choices wrap">
        {Object.entries({ synthetic: 'Test signal', usb: 'USB dongle', native: 'Native BLE' }).map(
          ([key, name]) => (
            <button key={key} aria-pressed={mode === key} onClick={() => set(key)}>
              {name}
            </button>
          ),
        )}
      </div>
      <Command text={'bash bridge/mac.sh ' + mode + (hosted ? ' --studio' : '')} />
      {mode === 'usb' && (
        <p>
          Use a compatible serial BLE dongle. Compare <code>ls /dev/cu.*</code> before and after plugging
          it in, then choose that port number.
        </p>
      )}
      {mode === 'native' && (
        <p>
          Use a compatible BLE board. Grant Bluetooth permission to Terminal on macOS when prompted.
          Close other apps connected to the board.
        </p>
      )}
      <p>
        {hosted
          ? 'Only use this command if Chrome reports a secure connection. The --studio flag lets this HTTPS site read the stream. Allow local network access when prompted. If blocked, use the local session above.'
          : 'Only the local Vite app on ports 5173 or 4173 can read this stream by default.'}{' '}
        Close the bridge with Control+C to release the board.
      </p>
      <p>
        Use battery power only. Disconnect electrodes before charging. Follow the{' '}
        <a
          href="https://docs.openbci.com/GettingStarted/Boards/GanglionGS/"
          target="_blank"
          rel="noreferrer"
        >
          OpenBCI guide
        </a>{' '}
        for wiring and electrode placement. Research prototype only.
      </p>
    </div>
  )
}

export function GanglionPanel({
  r,
  launch,
}: {
  r: Runtime
  launch: (task: 'Daily Life' | 'WebGrid') => void
}) {
  const ws = r.adapter instanceof GanglionWS ? r.adapter : null
  const live = ws?.live && r.frame.source === 'Ganglion'
  const d = r.detector
  const ready = live && d.status === 'Calibrated'
  const progress = d.progress
  const hz = ws?.incomingHz
  const [opened, setOpen] = useState(!live)
  const samples = live ? r.history.slice(-135) : []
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
      <div className="kit-monitor" aria-label="Four filtered channel traces">
        <div>
          <Activity size={16} />
          {live
            ? ws?.board + ' · ' + (hz == null ? 'Measuring…' : hz + ' frames/s')
            : 'Waiting for data'}
          <span>RMS · µV</span>
        </div>
        {[0, 1, 2, 3].map((i) => {
          const values = samples.map((s) => s.ch[i])
          const peak = Math.max(5, ...values.map(Math.abs))
          return (
            <div key={i} className={r.emgChannel === i ? 'kit-selected' : ''}>
              CH{i + 1}
              <svg viewBox="0 0 270 36" preserveAspectRatio="none" aria-hidden="true">
                <path d="M0 18 H270" stroke="#51546e" strokeDasharray="2 4" />
                <polyline
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.4"
                  vectorEffect="non-scaling-stroke"
                  points={values
                    .map((v, j) => 270 - 2 * (values.length - 1 - j) + ',' + (18 - (16 * v) / peak))
                    .join(' ')}
                />
              </svg>
              <span>{live ? r.kernel.dsp_rms(i).toFixed(1) : '—'}</span>
            </div>
          )
        })}
        <small>2 s · auto-scaled per channel · {r.opts.frequency} Hz notch</small>
      </div>
      {live && ws?.board === 'Synthetic' && (
        <p>
          Test signal only. This confirms the bridge connection. Switch to USB or BLE to calibrate a
          muscle gesture.
        </p>
      )}
      <details open={opened} onToggle={(e) => setOpen(e.currentTarget.open)}>
        <summary>Mac setup · EXG Experiment Bundle</summary>
        <MacSetup />
      </details>
      {!live && ws && (
        <p>
          Retrying on localhost:8765. Check the Terminal for “Listening” and confirm that the allowed
          origin matches <code>{location.origin}</code>. The simulator stays available.
        </p>
      )}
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
              disabled={!!r.trial}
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
      {live && ws?.board === 'Unknown' && (
        <p>Unrecognized stream. Start the supplied Ganglion bridge to enable calibration.</p>
      )}
      <a href="./case-study/#openbci" target="_blank" rel="noreferrer">
        Read both OpenBCI case studies <ArrowUpRight className="inline" size={16} />
      </a>
    </div>
  )
}
