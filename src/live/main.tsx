import { useEffect, useLayoutEffect, useReducer, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import {
  ArrowRight,
  Cable,
  Circle,
  CircleAlert,
  Keyboard,
  LockKeyhole,
  Plug,
  Sparkles,
  Square,
  Unplug,
} from 'lucide-react'
import '@fontsource-variable/inter/index.css'
import '@fontsource-variable/jetbrains-mono/index.css'
import { ResearchCredit } from '../ui/ResearchCredit'
import { packagedKit } from '../ui/packagedKit'
import { Console, type Panel } from './Console'
import { Guide } from './Guide'
import { keys } from './instrument'
import { Review } from './Review'
import { LiveSession } from './Session'
import { painter } from './scope'
import type { Mode } from './take'
import './live.css'
import { Setup, setupRoute } from './Setup'

function Board({ session: s }: Panel) {
  const local = location.hostname === '127.0.0.1' || location.hostname === 'localhost'
  const waiting = s.connection === 'waiting'
  const connect = s.connection === 'offline'
  return (
    <section className="board panel" aria-label="Ganglion connection">
      <div className="board-row">
        <div>
          <h2>
            {s.ready
              ? 'Four channels connected'
              : waiting
                ? 'Checking 200 Hz stream…'
                : local
                  ? 'Connect your Mac bridge'
                  : 'Use the Mac kit for live signals'}
          </h2>
          <p>
            {s.ready ? (
              s.contact.ready ? (
                'Setup complete. All four channels responded. Enable sound at low volume.'
              ) : (
                'Enable sound at low volume. Calibrate each gesture, then release.'
              )
            ) : waiting ? (
              'Waiting for one second of valid Ganglion samples.'
            ) : local ? (
              'Quit OpenBCI GUI first. Leave the USB or native bridge running in Terminal.'
            ) : (
              <>
                Run the <a href="#connect">Mac launch command</a>. Connect in the local tab it opens.
              </>
            )}
          </p>
        </div>
        <label>
          Line filter
          <select
            disabled={s.busy}
            value={s.instrument.notch}
            onChange={(e) => s.changeNotch(+e.target.value as 50 | 60)}
            aria-label="Line filter"
          >
            <option value="60">60 Hz</option>
            <option value="50">50 Hz</option>
          </select>
        </label>
        {!local && connect && (
          <a className="button primary" href="../kit/">
            Mac kit <ArrowRight />
          </a>
        )}
        {(local || !connect) && (
          <button
            className={connect ? 'primary' : ''}
            onClick={() => (connect ? s.connect() : s.disconnect())}
          >
            {connect ? <Plug /> : <Unplug />}
            {connect ? 'Connect Ganglion' : waiting ? 'Cancel connection' : 'Disconnect'}
          </button>
        )}
      </div>
      {!local && connect && (
        <details>
          <summary>Using a source checkout with the public site?</summary>
          <p>
            Only a bridge launched with the explicit <code>--studio</code> option accepts this site. Use
            a trusted Mac and allow local network access if prompted. The packaged launcher accepts only
            its own local tab.
          </p>
          <button onClick={() => s.connect()}>
            <Plug />
            Connect Ganglion
          </button>
        </details>
      )}
    </section>
  )
}

const modes: Record<Mode, string> = {
  free: 'Free play',
  solo: 'Single notes · 48s',
  chords: 'With chords · 72s',
}
function Recorder({ session: s }: Panel) {
  const free = s.mode === 'free'
  const recording = !!s.recording
  return (
    <section id="record" className="capture panel" aria-label="Record signals">
      <div className="row">
        <div>
          <div className="eyebrow">
            <Circle fill="currentColor" /> Recorder
          </div>
          <h2>{free ? 'Record a performance' : 'Record training cues'}</h2>
        </div>
        <div className="actions">
          <select
            aria-label="Recording mode"
            value={s.mode}
            disabled={s.busy}
            onChange={(e) => {
              s.mode = e.target.value as Mode
              s.scripted = false
              s.render()
            }}
          >
            {Object.entries(modes).map(([mode, label]) => (
              <option key={mode} value={mode}>
                {label}
              </option>
            ))}
          </select>
          <button
            className={recording ? 'stop' : 'record'}
            disabled={
              !window.isSecureContext ||
              (!recording && (!s.ready || s.busy || (s.physical && !s.consent)))
            }
            onClick={() => (recording ? s.stop() : s.record())}
          >
            {recording ? (
              <Square fill="currentColor" />
            ) : s.scripted ? (
              <Sparkles />
            ) : (
              <Circle fill="currentColor" />
            )}
            {recording ? 'Stop recording' : s.scripted ? 'Run example' : free ? 'Record' : 'Start cues'}
          </button>
        </div>
      </div>
      <p>
        {free
          ? 'Up to 5 min · four raw channels, MIDI and WAV. Choose a guided take for PyTorch labels.'
          : 'Three rounds · 2 s rest, 2 s gesture. Keep this tab visible and follow the cues above the notes.'}
      </p>
      {s.physical ? (
        <label className="check">
          <input
            type="checkbox"
            checked={s.consent}
            disabled={s.busy}
            onChange={(e) => {
              s.consent = e.target.checked
              s.render()
            }}
          />
          I agree to record all four raw muscle signals in this tab.
        </label>
      ) : (
        !free && (
          <label className="check">
            <input
              type="checkbox"
              checked={s.scripted}
              disabled={s.busy}
              onChange={(e) => {
                s.scripted = e.target.checked
                s.render()
              }}
            />
            Play a generated example automatically
          </label>
        )
      )}
      {s.physical && s.ready && s.playable < 4 && (
        <p className="warning">
          Only {s.playable} of 4 voices can play. Raw recording still includes every input.
        </p>
      )}
    </section>
  )
}
function Live() {
  const [, redraw] = useReducer((n) => n + 1, 0)
  const [s] = useState(
    () =>
      new LiveSession(
        redraw,
        window.isSecureContext && new URLSearchParams(location.search).get('source') === 'ganglion'
          ? 'Ganglion'
          : 'Practice',
      ),
  )
  const root = useRef<HTMLElement>(null)
  const [route, setRoute] = useState(() => location.hash)
  const setup = setupRoute(route)
  useLayoutEffect(() => {
    function navigate() {
      const hash = location.hash
      if (setupRoute(hash) && (s.recording || s.calibration)) {
        history.replaceState(null, '', '#play')
        return
      }
      if (s.contact.running && hash !== '#signals') s.stop()
      s.setSetup(setupRoute(hash))
      setRoute(hash)
      window.scrollTo(0, 0)
    }
    navigate()
    window.addEventListener('hashchange', navigate)
    return () => window.removeEventListener('hashchange', navigate)
  }, [s])
  useLayoutEffect(() => s.present())
  useEffect(() => {
    if (route === '#train' || route === '#connect' || route === '#record') {
      document.getElementById(route.slice(1))?.scrollIntoView({ block: 'center' })
    }
    document.title = setup ? 'Electrode setup · Ganglion Live' : 'Ganglion Live · Telepathy Studio'
  }, [route, setup])
  useEffect(() => {
    const paint = setup ? undefined : painter(s, root.current!)
    let frame = 0
    function draw(time: number) {
      if (!document.hidden) paint?.(time)
      frame = requestAnimationFrame(draw)
    }
    const tick = window.setInterval(() => {
      if (!document.hidden) s.tick(performance.now())
    }, 10)
    if (paint) frame = requestAnimationFrame(draw)
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && e.type === 'keydown') {
        root.current?.querySelectorAll('audio').forEach((a) => a.pause())
        s.panic()
        return
      }
      if (s.inSetup) return
      const i = keys.indexOf(e.key.toUpperCase())
      if (i < 0 || s.physical || s.auto) return
      if (e.type === 'keyup') {
        s.up(i)
        return
      }
      if (
        e.metaKey ||
        e.ctrlKey ||
        e.altKey ||
        e.repeat ||
        (e.target instanceof HTMLElement && e.target.closest('input,select,textarea,[contenteditable]'))
      )
        return
      e.preventDefault()
      s.down(i)
    }
    const blur = () => {
      s.release()
      s.render()
    }
    const hide = () => {
      root.current?.querySelectorAll('audio').forEach((a) => a.pause())
      s.pause()
    }
    const visibility = () => {
      if (document.hidden) hide()
    }
    const leave = (e: BeforeUnloadEvent) => {
      if (s.unsaved) {
        e.preventDefault()
        e.returnValue = true
      }
    }
    window.addEventListener('keydown', key)
    window.addEventListener('keyup', key)
    window.addEventListener('blur', blur)
    window.addEventListener('pagehide', hide)
    window.addEventListener('beforeunload', leave)
    document.addEventListener('visibilitychange', visibility)
    return () => {
      cancelAnimationFrame(frame)
      window.clearInterval(tick)
      window.removeEventListener('keydown', key)
      window.removeEventListener('keyup', key)
      window.removeEventListener('blur', blur)
      window.removeEventListener('pagehide', hide)
      window.removeEventListener('beforeunload', leave)
      document.removeEventListener('visibilitychange', visibility)
    }
  }, [s, setup])
  // Switching views must keep the current board connection and sample clock alive.
  useEffect(() => () => s.dispose(), [s])
  const busy = s.busy
  useLayoutEffect(() => {
    if (!busy) return
    const el = root.current?.querySelector('.console')
    if (el && el.getBoundingClientRect().top < 0) el.scrollIntoView({ block: 'start' })
  }, [busy])
  useEffect(() => {
    if (s.result) root.current?.querySelector('.review')?.scrollIntoView({ block: 'nearest' })
  }, [s.result])
  if (setup) return <Setup session={s} route={route} />
  return (
    <>
      <header>
        <nav>
          <a className="brand" href="../">
            <img src="../mark.svg" width="31" height="31" alt="" />
            Telepathy Studio
          </a>
          <a href="#train">PyTorch</a>
          <a href="../kit/">
            Mac kit <ArrowRight />
          </a>
          <a href="../videos/#live">Watch · 48s</a>
        </nav>
      </header>
      <main ref={root}>
        {!busy && (
          <a className="setupLink" href="#setup">
            <Cable /> Electrode setup <ArrowRight />
          </a>
        )}
        <div className="lead">
          <div>
            <div className="eyebrow">OpenBCI · Four-channel EMG</div>
            <h1>Ganglion Live</h1>
          </div>
          <div className="switch" role="group" aria-label="Signal source">
            <button
              disabled={busy}
              aria-pressed={!s.physical}
              onClick={() => s.switchSource('Practice')}
            >
              <Keyboard />
              Practice
            </button>
            <button
              disabled={busy || !window.isSecureContext}
              aria-pressed={s.physical}
              onClick={() => s.switchSource('Ganglion')}
            >
              <Cable />
              Ganglion
            </button>
          </div>
        </div>
        {!window.isSecureContext && (
          <p className="alert" role="alert">
            <LockKeyhole />
            <span>
              Practice only. For recording, model files and hardware, use the local Mac kit or{' '}
              <a href={'https://' + import.meta.env.PAGES_HOST + '/live/'}>open the secure site</a>.
            </span>
          </p>
        )}
        {s.physical && <Board session={s} />}
        {s.error && (
          <p className="alert" role="alert">
            <CircleAlert />
            {s.error}
          </p>
        )}
        {s.notice && (
          <p className="notice" role="status">
            {s.notice}
          </p>
        )}
        <Console session={s} />
        <div className="privacy">
          <LockKeyhole /> {packagedKit ? 'Local Mac kit' : 'Private session'} · Signals stay in this tab
          until you save a file.
        </div>
        {s.result ? <Review session={s} take={s.result} /> : <Recorder session={s} />}
        <Guide />
      </main>
      <footer>
        <ResearchCredit />
        <a href="../recorder/">
          Single-switch recorder <ArrowRight />
        </a>
      </footer>
    </>
  )
}
if (location.protocol !== 'http:' || location.host !== import.meta.env.PAGES_HOST)
  createRoot(document.getElementById('root')!).render(<Live />)
