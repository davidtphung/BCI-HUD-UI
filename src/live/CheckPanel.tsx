import { useEffect, useRef, useState } from 'react'
import {
  Activity,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  Cable,
  Keyboard,
  Plug,
  CircleAlert,
  Square,
  AudioLines,
} from 'lucide-react'
import { CopyCommand, launcherCommand } from '../kit/Terminal'
import type { LiveSession } from './Session'
import { indices, noteName } from './instrument'
import { sites, routeFor } from './Anatomy'
import { drawTrace } from './scope'
import type { ContactResult } from './contact'

const statusText = {
  weak: 'Weak response',
  invalid: 'Invalid input',
  flat: 'Flat input',
  overlap: 'Overlap',
  release: 'Still active',
  ready: 'Responded',
}
function advice(r: ContactResult) {
  switch (r.status) {
    case 'flat':
      return 'Check both snaps and the shared D_G lead, then retest.'
    case 'weak':
      return 'Check contact and placement. Rest and repeat without straining.'
    case 'overlap':
      return (
        'This input also rose during CH' +
        (r.overlapChannel! + 1) +
        '. Check both pairs and repeat the gestures separately.'
      )
    case 'release':
      return 'Support the arm. Relax fully during the last two seconds.'
    case 'invalid':
      return 'Inspect the input in OpenBCI GUI and reconnect.'
    case 'ready':
      return ''
  }
}
function Connection({ s }: { s: LiveSession }) {
  const local = ['127.0.0.1', 'localhost'].includes(location.hostname)
  const [usb, change] = useState(true)
  const cmd = launcherCommand((usb ? 'usb' : 'native') + ' --music')
  const offline = s.connection === 'offline'
  const connect = (
    <button className="key-action" onClick={() => (offline ? s.connect() : s.disconnect())}>
      <Plug />
      {offline ? 'Connect Ganglion' : s.ready ? 'Disconnect' : 'Cancel connection'}
    </button>
  )
  return (
    <div className="board-bind">
      <div>
        <p>
          {s.ready
            ? 'Connected · ' + (s.board === 46 ? 'Native BLE' : 'USB') + ' · ' + s.hz + ' Hz'
            : offline
              ? local
                ? 'Quit OpenBCI GUI. Keep the Mac launcher running.'
                : 'Connect through the local tab opened by the Mac kit.'
              : 'Verifying four channels at 200 Hz…'}
        </p>
        <label>
          Line filter
          <select
            aria-label="Line filter"
            value={s.instrument.notch}
            disabled={s.busy}
            onChange={(e) => s.changeNotch(Number(e.target.value) as 50 | 60)}
          >
            <option value="60">60 Hz</option>
            <option value="50">50 Hz</option>
          </select>
        </label>
        {local || !offline ? (
          connect
        ) : (
          <a className="key-action" href="../kit/">
            Get Mac kit <ArrowUpRight />
          </a>
        )}
      </div>
      {offline && (
        <details className="check-connect">
          <summary>Mac launch instructions</summary>
          <p>
            Use battery power only. Verify your four inputs in OpenBCI GUI, then quit the GUI. Extract
            the Mac kit in Downloads with Python 3.11 or 3.12 installed. Select the receiver, then paste
            this in Terminal.
          </p>
          <div className="source-switch">
            <button onClick={() => change(true)} aria-pressed={usb}>
              BLED112 USB
            </button>
            <button onClick={() => change(false)} aria-pressed={!usb}>
              Native BLE
            </button>
          </div>
          <div className="launch-code">
            <code>{cmd}</code>
            <CopyCommand key={cmd} value={cmd} label="Copy launch command" />
          </div>
          <p>
            Confirm the board, leave Terminal open and use the local tab. Open Test channels there. Stop
            with Control+C when finished.
          </p>
          {!local && (
            <>
              <p>
                Using your own source checkout with the explicit <code>--studio</code> option? Only that
                bridge accepts this website. The packaged kit is local only.
              </p>
              {connect}
            </>
          )}
        </details>
      )}
    </div>
  )
}
export function CheckPanel({ session: s, count }: { session: LiveSession; count: number }) {
  const root = useRef<HTMLDivElement>(null),
    test = s.contact
  const running = test.running,
    i = test.channel
  useEffect(() => {
    const el = root.current!
    const scopes = Array.from(el.querySelectorAll<HTMLCanvasElement>('canvas'))
    const values = Array.from(el.querySelectorAll<HTMLElement>('.uv'))
    let frame = 0,
      last = 0
    const paint = (time: number) => {
      if (!document.hidden && time - last > 32) {
        last = time
        const timer = el.querySelector<HTMLElement>('.seconds')
        const progress = el.querySelector('progress')
        if (timer) timer.textContent = (test.remaining / 200).toFixed(1) + ' s'
        if (progress) progress.value = test.frames
        scopes.forEach((scope, j) => {
          drawTrace(s, j, scope)
          values[j].textContent = s.ready ? s.instrument.levels[j].toFixed(1) + ' µV' : '— µV'
        })
      }
      frame = requestAnimationFrame(paint)
    }
    frame = requestAnimationFrame(paint)
    return () => cancelAnimationFrame(frame)
  }, [s, test])
  function begin(ch?: number) {
    s.testContacts(ch)
    root.current?.querySelector('.test-call')?.scrollIntoView({ block: 'nearest' })
  }
  function music(train: boolean) {
    if (train && !s.result) {
      s.mode = 'solo'
      s.scripted = false
    }
    location.hash = train ? (s.result ? 'train' : 'record') : 'play'
  }
  const action =
    test.phase === 'rest'
      ? 'Rest both arms'
      : test.phase === 'release'
        ? 'Release and relax'
        : sites[i].gesture
  const n = test.results.filter((r) => r?.status === 'ready').length
  const phaseTitle = test.ready
    ? s.physical
      ? 'Four voices calibrated'
      : 'Simulation complete'
    : test.complete
      ? 'Review the flagged inputs'
      : s.physical
        ? 'Check each gesture'
        : 'Rehearse the channel test'
  return (
    <div className="checks" ref={root}>
      <a className="back-home" href="#setup">
        <ArrowLeft /> Electrode setup
      </a>
      <div className="check-title">
        <h1>Signal test</h1>
        <div className="source-switch">
          <button
            onClick={() => s.switchSource('Practice')}
            disabled={running}
            aria-pressed={!s.physical}
          >
            <Keyboard /> Practice
          </button>
          <button
            onClick={() => s.switchSource('Ganglion')}
            disabled={running || !window.isSecureContext}
            aria-pressed={s.physical}
          >
            <Cable /> Ganglion
          </button>
        </div>
      </div>
      <p>
        {s.physical ? (
          <>
            <a href="#board">{count} of 9 pads marked</a> · Check all eight contacts and the shared
            ground. Use battery power only.
          </>
        ) : (
          <>
            Generated signals only. Select <b>Ganglion</b> for your own muscle signals.
          </>
        )}
      </p>
      {s.physical && <Connection s={s} />}
      {s.error && (
        <div role="alert">
          <CircleAlert />
          {s.error}
        </div>
      )}
      {s.notice && !running && <p role="status">{s.notice}</p>}
      <div className="test-call" data-channel={i + 1} data-check-phase={running ? test.phase : 'idle'}>
        <div aria-live="polite">
          <div className="atlas-kicker">
            {running
              ? (s.physical ? 'Live' : 'Simulation') + ' · CH' + (i + 1) + ' · ' + test.phase
              : (s.physical ? 'Ganglion' : 'Practice') + ' · ' + n + ' of 4 responded'}
          </div>
          <h2>{running ? action : phaseTitle}</h2>
        </div>
        {running ? (
          <>
            <span className="seconds" />
            <button onClick={() => s.stop()}>
              <Square fill="currentColor" />
              Stop
            </button>
            <progress max="1200" value={test.frames} aria-label="Current channel progress" />
          </>
        ) : (
          <>
            {test.ready && (
              <div className="atlas-actions">
                <button className="key-action" onClick={() => music(false)}>
                  <AudioLines />
                  Play music
                </button>
                <button onClick={() => music(true)}>
                  {s.result ? 'PyTorch guide' : 'Record for PyTorch'} <ArrowRight />
                </button>
              </div>
            )}
            <button
              className={test.ready ? '' : 'key-action'}
              disabled={!s.ready}
              onClick={() => begin()}
            >
              <Activity />
              {test.ready ? 'Retest all' : s.physical ? 'Test all channels' : 'Run simulation'}
            </button>
          </>
        )}
      </div>
      <div className="trace-rows">
        {indices.map((j) => {
          const r = test.results[j],
            active = running && i === j
          return (
            <article
              data-site={j + 1}
              data-result={r?.status ?? 'pending'}
              key={j}
              className={active ? 'active-lead' : ''}
            >
              <div className="channel-heading">
                <b>CH{j + 1}</b>
                <span>{noteName(s.settings[j].midi)}</span>
              </div>
              <a href={routeFor(j)}>
                {sites[j].name} <ArrowUpRight />
              </a>
              <canvas aria-label={'CH' + (j + 1) + ' auto-scaled raw trace'} />
              <div className="lead-metric">
                <strong className="uv" />
                <span>
                  {active ? (
                    test.phase
                  ) : r ? (
                    <>
                      {r.status === 'ready' ? <Check /> : null}
                      {statusText[r.status]}
                    </>
                  ) : s.ready ? (
                    'Untested'
                  ) : (
                    'Offline'
                  )}
                </span>
              </div>
              <dl>
                {(['Rest', 'Hold', 'Release'] as const).map((text, k) => (
                  <div key={text}>
                    <dt>{text}</dt>
                    <dd>{r ? [r.rest_uv, r.active_uv, r.release_uv][k].toFixed(1) : '—'}</dd>
                  </div>
                ))}
              </dl>
              {r && r.status !== 'ready' && <p>{advice(r)}</p>}
              <button
                aria-label={'Test CH' + (j + 1)}
                disabled={running || !s.ready}
                onClick={() => begin(j)}
              >
                {r ? 'Retest' : 'Test'} CH{j + 1} <ArrowRight />
              </button>
            </article>
          )
        })}
      </div>
      <div className="check-notes">
        <p>
          <b>2 s rest · 2 s gentle hold · 2 s release</b>
          <br />
          Keep this tab visible. Stop if uncomfortable. If you move a pad, repeat all four checks.
        </p>
        <p>
          <b>1 s traces · auto-scaled · RMS in µV</b>
          <br />
          Results compare rest, movement and release across channels. They cannot verify placement or
          electrode impedance.
        </p>
      </div>
      {test.ready && (
        <p className="train-hint">
          For PyTorch, record a guided take, review cues, save JSON and run the command under your take.{' '}
          {s.physical ? 'Keep recordings private.' : 'Practice files only work with --practice.'}
        </p>
      )}
    </div>
  )
}
