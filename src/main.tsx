import { useState, useRef, useEffect, useReducer } from 'react'
import { createRoot } from 'react-dom/client'
import {
  Activity,
  AudioLines,
  BookOpen,
  ChevronDown,
  Crosshair,
  Download,
  Grid2X2,
  Layers3,
  LockKeyhole,
  LockKeyholeOpen,
  Maximize,
  Minimize,
  Monitor,
  Mouse,
  MousePointer2,
  Orbit,
  Settings2,
  Undo2,
  Volume2,
  VolumeX,
  CircleHelp,
} from 'lucide-react'
import '@fontsource-variable/inter/index.css'
import '@fontsource-variable/jetbrains-mono/index.css'
import { Runtime, type Mode } from './engine/Runtime'
import { enableAudio } from './engine/audio'
import { eras } from './eras/eras'
import { paint, scope, timeline } from './ui/paint'
import { Settings, Sidebar, Report, Drawer, Study, type Panel } from './ui/Controls'
import { DailyLife } from './ui/DailyLife'
import { ResearchCredit } from './ui/ResearchCredit'
import { Scoreboard } from './ui/Scoreboard'
import { stats } from './engine/scoring'
import type { ZeroHapticReticle } from './shaders/ZeroHapticReticle'
import './styles.css'

const modes = [
  ['Spring Lab', Orbit, 'Explore how spring physics shape cursor movement and selection timing.'],
  ['WebGrid', Grid2X2, 'Compare four feedback recipes in 20-second target trials.'],
  ['Daily Life', Monitor, 'Make music and explore everyday tasks with a single input.'],
  ['HUD Atlas', Layers3, 'Five interface concepts from 1988 to 2026. Switch eras with keys 1–5.'],
] as const
function App() {
  const [r] = useState(() => {
    const rt = new Runtime()
    if (location.hash === '#music') rt.setMode('Daily Life')
    if (location.hash === '#atlas') rt.setMode('HUD Atlas')
    if (location.hash === '#webgrid') rt.setMode('WebGrid')
    return rt
  })
  const [, update] = useReducer((n) => n + 1, 0)
  const [panel, setPanel] = useState<Panel>(null)
  const [osc, showScope] = useState(false),
    [full, setFull] = useState(false),
    [scene, setScene] = useState(0)
  const field = useRef<HTMLCanvasElement>(null),
    gpu = useRef<HTMLCanvasElement>(null)
  const chart = useRef<HTMLCanvasElement>(null),
    wave = useRef<HTMLCanvasElement>(null)
  const sourceMenu = useRef<HTMLDetailsElement>(null)
  const { mode, opts: s } = r
  const atlas = mode === 'HUD Atlas',
    lab = mode === 'Spring Lab',
    daily = mode === 'Daily Life'
  r.refresh = update
  r.finish = () => {
    setPanel('Telemetry & export')
    setFull(false)
    update()
  }
  r.panel = !!panel
  function go(m: Mode) {
    setFull(false)
    setPanel(null)
    setScene(0)
    r.setMode(m)
    history.replaceState(
      null,
      '',
      location.pathname +
        location.search +
        { 'Daily Life': '#music', 'HUD Atlas': '#atlas', WebGrid: '#webgrid', 'Spring Lab': '' }[m],
    )
  }
  useEffect(() => {
    r.init()
    let raf = 0,
      reticle: ZeroHapticReticle | undefined,
      disposed = false
    async function shader() {
      const canvas = gpu.current!
      try {
        const { ZeroHapticReticle } = await import('./shaders/ZeroHapticReticle')
        const renderer = new ZeroHapticReticle(canvas)
        await renderer.init()
        if (disposed) renderer.dispose()
        else reticle = renderer
      } catch {
        canvas.hidden = true
      }
    }
    void shader()
    const meterTimer = window.setInterval(update, 200)
    const outside = (ev: Event) => {
      const d = sourceMenu.current
      if (d && !d.contains(ev.target as Node)) d.open = false
    }
    document.addEventListener('pointerdown', outside)
    let last = 0
    const tick = (t: number) => {
      if (!r.daily && field.current) {
        const f = field.current
        if (
          f.clientWidth &&
          f.clientHeight &&
          (f.clientWidth !== r.width || f.clientHeight !== r.height)
        )
          r.layout(f.clientWidth, f.clientHeight)
      } else if (!r.width) r.layout(720, 360)
      r.advance(t)
      if (!r.daily && field.current && r.width) {
        paint(field.current, r, t)
        const el = gpu.current!,
          show = r.elastic && !r.opts.reduce
        el.style.visibility = show ? 'visible' : 'hidden'
        if (reticle && show) {
          const { x, y } = r.engine.pos
          try {
            reticle.draw(
              r.width,
              r.height,
              x,
              y,
              r.targets[r.active],
              t,
              r.tension,
              Math.min(1, Math.abs(r.engine.sx.axis.velocity) / 1500),
            )
          } catch {
            reticle.dispose()
            reticle = undefined
            el.hidden = true
          }
        }
      }
      if (t - last >= 32) {
        if (chart.current) timeline(chart.current, r)
        if (wave.current) scope(wave.current, r)
        last = t
      }

      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setFull(false)
        if (sourceMenu.current) sourceMenu.current.open = false
      }
      if (e.metaKey || e.ctrlKey || e.altKey || e.repeat || r.panel) return
      if (e.target instanceof HTMLAnchorElement) return
      if (e.key === 'Enter' && r.opts.scan) {
        e.preventDefault()
        enableAudio()
        r.trigger()
        return
      }
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLSelectElement ||
        (e.target instanceof HTMLElement && e.target.tagName === 'SUMMARY')
      )
        return
      if (e.key === 'n' || e.key === 'N') r.reveal = true
      if (e.key === 'z' || e.key === 'Z') r.undo()
      if (
        e.key === ' ' &&
        !r.daily &&
        !(e.target instanceof HTMLButtonElement && e.target.matches(':focus-visible'))
      ) {
        e.preventDefault()
        r.teleport()
      }
      if (e.key === 'Enter' && !(e.target instanceof HTMLButtonElement)) {
        enableAudio()
        r.trigger()
      }
      if (/^[1-5]$/.test(e.key)) {
        r.setMode('HUD Atlas', +e.key - 1)
        history.replaceState(null, '', '#atlas')
      }
      if (e.key.startsWith('Arrow') && !r.daily) {
        e.preventDefault()
        const p = r.sim.pointer,
          step = e.shiftKey ? 45 : 12
        r.point(
          p.x * r.width + step * (+(e.key === 'ArrowRight') - +(e.key === 'ArrowLeft')),
          p.y * r.height + step * (+(e.key === 'ArrowDown') - +(e.key === 'ArrowUp')),
        )
      }
    }
    const release = () => {
      r.sim.pointer.down = false
    }
    const up = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === 'n') r.reveal = false
    }
    const visibility = () => {
      r.pause(document.hidden)
      r.reveal = false
    }
    window.addEventListener('keydown', key)
    window.addEventListener('keyup', up)
    window.addEventListener('pointerup', release)
    document.addEventListener('visibilitychange', visibility)
    return () => {
      disposed = true
      clearInterval(meterTimer)
      document.removeEventListener('pointerdown', outside)
      cancelAnimationFrame(raf)
      reticle?.dispose()
      r.adapter.dispose?.()
      window.removeEventListener('keydown', key)
      window.removeEventListener('keyup', up)
      window.removeEventListener('pointerup', release)
      document.removeEventListener('visibilitychange', visibility)
    }
  }, [r])
  const now = r.frame.t_ms
  const latest = r.run.events.at(-1)
  const active = r.trial
  const m = stats(r.run)
  const moving = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const b = e.currentTarget.getBoundingClientRect()
    r.point(e.clientX - b.x, e.clientY - b.y)
  }
  const presented = active && active.start > now
  const message = s.locked
    ? 'Neural lock on'
    : presented
      ? 'Three targets per era · ' + Math.ceil((active.start - now) / 1000) + ' s'
      : r.guide && r.selected >= 3
        ? 'Round complete · rest'
        : now < r.statusUntil
          ? r.status
          : atlas && r.era.id === 1 && !s.reduce && !r.moved
            ? 'Cycling highlights · reduced motion in settings'
            : ''
  const physicsMode = lab || (atlas && r.era.id === 5)
  return (
    <div className={s.high ? 'root contrast' : 'root'}>
      <header>
        <div className="shell top">
          <button className="brand" onClick={() => go('Spring Lab')}>
            <img src="./mark.svg" alt="" />
            Telepathy Studio
          </button>
          <nav>
            {modes.map(([name, Icon]) => (
              <button
                key={name}
                aria-current={name === mode && !panel ? 'page' : undefined}
                onClick={() => go(name)}
              >
                <Icon />
                {name}
              </button>
            ))}
            <button onClick={() => setPanel('Case study')}>
              <BookOpen />
              Case Study
            </button>
          </nav>
          <button className="outline export" onClick={() => setPanel('Telemetry & export')}>
            <Download />
            Export
          </button>
        </div>
      </header>
      <main className="shell">
        {!window.isSecureContext && (
          <p role="status" className="mt-4 rounded-lg bg-amber-100 p-3 text-sm text-amber-950">
            Simulator only. Camera, board and file inputs require a secure connection.{' '}
            <a className="underline" href={secureURL()}>
              Open with HTTPS
            </a>
          </p>
        )}
        <section className="heading">
          <div>
            <div className="flex items-center gap-2">
              <h1>{mode}</h1>
              <button className="help" aria-label="How to play" onClick={() => setPanel('How to play')}>
                <CircleHelp size={17} />
              </button>
            </div>
            <p>{modes.find(([m]) => m === mode)![2]}</p>
          </div>
          <div className="sources">
            <details className="source-menu" ref={sourceMenu}>
              <summary className="outline">
                <Mouse />
                {r.sourceLabel}
                <ChevronDown />
              </summary>
              <div>
                {(['Simulator', 'Webcam', 'Ganglion', 'Playback'] as const).map((v) => (
                  <button
                    key={v}
                    disabled={!window.isSecureContext && v !== 'Simulator'}
                    aria-pressed={r.chosen === v}
                    onClick={() => {
                      if (sourceMenu.current) sourceMenu.current.open = false
                      void r.source(v)
                      if (v === 'Ganglion' || v === 'Playback') setPanel('Signal settings')
                    }}
                  >
                    {v}
                  </button>
                ))}
              </div>
            </details>
            <button className="outline" onClick={() => setPanel('Signal settings')}>
              <Settings2 />
              Signal settings
            </button>
          </div>
        </section>
        {atlas && (
          <div className="eras">
            {eras.map((era, i) => (
              <button
                key={era.id}
                aria-pressed={i === r.eraIndex}
                onClick={() => r.setMode('HUD Atlas', i)}
              >
                <b>{era.year}</b>
                <i />
                {era.name}
              </button>
            ))}
          </div>
        )}
        <div className="workspace">
          <div className={'viewport ' + (full ? 'full' : '')}>
            <div className="signal">
              <b className="live">
                <i />
                {active ? r.seconds + 's' : 'LIVE'}
              </b>
              <span title="Estimated signal-to-noise proxy">
                SNR <b>{r.snr.toFixed(1)} dB</b>
              </span>
              <span>
                Drift{' '}
                <b>{r.frame.source === 'Simulator' ? r.sim.settings.drift.toFixed(1) + '%' : '—'}</b>
              </span>
              <span>
                Rate <b>{r.rate} Hz</b>
              </span>
              <button
                aria-label={s.locked ? 'Unlock cursor' : 'Lock cursor'}
                className="lock"
                onClick={() => {
                  s.locked = !s.locked
                  update()
                }}
              >
                {s.locked ? <LockKeyhole /> : <LockKeyholeOpen />}
                {s.locked ? 'Locked' : 'Unlocked'}
              </button>
              <button
                aria-expanded={osc}
                className="scopeBtn"
                aria-label="Four-channel oscilloscope"
                onClick={() => showScope(!osc)}
              >
                <AudioLines />
                <ChevronDown />
              </button>
            </div>
            {osc && (
              <div className="scope">
                <div className="row">
                  <span>Filtered channels · 1–45 Hz</span>
                  <span>
                    {r.frame.source} · {s.frequency} Hz notch
                  </span>
                </div>
                <canvas ref={wave} />
              </div>
            )}
            <div className="field" hidden={daily}>
              <canvas
                ref={field}
                aria-label="Target selection area"
                tabIndex={0}
                onPointerMove={moving}
                onPointerDown={(e) => {
                  if (e.button !== 0) return
                  enableAudio()
                  moving(e)
                  r.sim.pointer.down = true
                  r.trigger()
                }}
              />
              <canvas className="gpu" ref={gpu} aria-hidden="true" />
              {message && <div className="notice">{message}</div>}
              {!!active && (
                <div className="trialHud">
                  {r.selected}
                  {r.guide ? ' / 3' : ''} hits · {m.errors} errors
                </div>
              )}
              {r.canUndo && !s.locked && (
                <button className="undo" onClick={() => r.undo()}>
                  <Undo2 size={14} />
                  Undo
                </button>
              )}
            </div>
            {daily && <DailyLife scene={scene} frame={r.getFrame} access={s} />}
            <div className="instructions">
              {daily ? (
                <span>
                  {s.locked
                    ? 'Neural lock on'
                    : s.scan
                      ? 'Enter to select'
                      : 'Select a control to interact'}
                </span>
              ) : s.scan ? (
                <span>
                  <kbd>Enter</kbd> Switch to select
                </span>
              ) : (
                <>
                  <span>
                    <MousePointer2 />
                    Move to aim
                  </span>
                  <span>
                    <Mouse />
                    Click to select
                  </span>
                  {physicsMode && s.teleport ? (
                    <span>
                      <kbd>Space</kbd>Teleport
                    </span>
                  ) : (
                    <span>
                      <kbd>N</kbd>Reveal noise
                    </span>
                  )}
                </>
              )}
              <div className="flex items-center">
                {!daily && (
                  <button
                    className="icon"
                    aria-label={s.sound ? 'Mute sound' : 'Enable sound'}
                    onClick={() => {
                      enableAudio()
                      s.sound = !s.sound
                      update()
                    }}
                  >
                    {s.sound ? <Volume2 /> : <VolumeX />}
                  </button>
                )}
                <button
                  className="icon"
                  aria-label={full ? 'Exit fullscreen' : 'Fullscreen'}
                  onClick={() => setFull(!full)}
                >
                  {full ? <Minimize /> : <Maximize />}
                </button>
              </div>
            </div>
          </div>
          <Sidebar r={r} scene={scene} setScene={setScene} />
        </div>
        {r.sourceMessage && (
          <p className="sourceStatus">
            {r.sourceMessage}
            {r.frame.source === 'Ganglion' ? ' · ' + r.detector.status : ''}
          </p>
        )}
        {lab && (
          <section className="card timeline">
            <div className="row charthead">
              <h2>
                <Activity />
                Alignment timeline
              </h2>
              <div className="legend">
                <span>Intent onset</span>
                <span>Visual arrival</span>
                <span>Commit</span>
              </div>
              <div className="shift">
                Label shift <b>{latest?.decoder_label_alignment_error_ms ?? '—'} ms</b>
              </div>
            </div>
            <canvas ref={chart} />
            <div className="row chartfoot">
              <span>
                {r.moved || latest
                  ? 'Live cursor X · last 3 seconds'
                  : 'Modeled step response · 1 second'}
              </span>
              <span>Prediction {Math.round(r.engine.prediction.confidence * 100)}%</span>
            </div>
          </section>
        )}
        {!daily && (
          <section className="card telemetry">
            <div className="row">
              <h2>
                <Crosshair />
                Trial metrics
              </h2>
              <button className="link" onClick={() => setPanel('Telemetry & export')}>
                View telemetry →
              </button>
            </div>
            <div className="data">
              {[
                ['Hits', m.correct],
                ['False clicks', m.errors],
                [
                  atlas && r.eraIndex === 0 ? 'Bits / min' : 'Effective BPS',
                  active || r.run.events.length
                    ? (m.effectiveBPS * (atlas && r.eraIndex === 0 ? 60 : 1)).toFixed(2)
                    : '—',
                ],
                ['Median time', m.medianMs ? m.medianMs + ' ms' : '—'],
                ['Travel', m.travel + ' px'],
              ].map(([a, b]) => (
                <div key={a}>
                  {a}
                  <strong>{b}</strong>
                </div>
              ))}
            </div>
            {!lab && <Scoreboard runs={r.runs.filter((run) => run.mode === mode)} />}
          </section>
        )}
        <footer>
          <ResearchCredit />
          <button onClick={() => setPanel('Case study')}>Independent design concept</button>
        </footer>
      </main>
      {panel && (
        <Drawer title={panel} close={() => setPanel(null)}>
          {panel === 'Signal settings' ? (
            <Settings r={r} />
          ) : panel === 'Case study' ? (
            <Study />
          ) : panel === 'Telemetry & export' ? (
            <Report r={r} />
          ) : (
            <>
              <h3>Choose the mint target</h3>
              <p>
                Move the white reticle with your pointer or arrow keys. Click or press Enter to select.
                Hold N to reveal the raw input. Press Z within three seconds to undo.
              </p>
              <h3>Experiment with movement</h3>
              <p>
                Raise stiffness to accelerate, increase damping to reduce overshoot or raise mass for a
                slower response. Space jumps to the closest predicted target in Spring Lab.
              </p>
              <h3>Alternative input</h3>
              <p>
                Signal settings includes dwell, single-switch scanning, webcam recognition and
                four-channel Ganglion input. Start with a short trial and rest whenever needed.
              </p>
              <p>
                Photosensitivity notice: the 1988 concept cycles highlighted rows. Reduced motion keeps
                the matrix static.
              </p>
            </>
          )}
        </Drawer>
      )}
    </div>
  )
}

function secureURL() {
  const url = new URL(location.href)
  url.protocol = 'https:'
  return url.href
}

async function start() {
  // Only upgrade our Pages host. Check a known image first so visitors can
  // still try the simulator while GitHub provisions the TLS certificate.
  if (location.protocol === 'http:' && location.host === import.meta.env.PAGES_HOST) {
    const target = secureURL()
    const icon = new Image()
    icon.src = new URL('/apple-touch-icon.png', target).href
    const available = await Promise.race([
      icon.decode().then(
        () => true,
        () => false,
      ),
      new Promise<boolean>((resolve) => setTimeout(() => resolve(false), 2500)),
    ])
    if (available) {
      location.replace(target)
      return
    }
  }
  createRoot(document.getElementById('root')!).render(<App />)
}
void start()
