import { useState, useRef, useEffect, useReducer } from 'react'
import { createRoot } from 'react-dom/client'
import {
  Activity,
  ArrowUpRight,
  FileText,
  Music2,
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
import { Settings, Sidebar, Report, Drawer, type Panel } from './ui/Controls'
import { DailyLife } from './ui/DailyLife'
import { ResearchCredit } from './ui/ResearchCredit'
import { Scoreboard } from './ui/Scoreboard'
import { stats } from './engine/scoring'
import type { ZeroHapticReticle } from './shaders/ZeroHapticReticle'
import { FrameMeter } from './engine/FrameMeter'
import { readPhrase } from './engine/phrase'
import type { StudioSample } from './datasets/studio'
import { IdentityBar, Engineering, Portfolio } from './ui/Portfolio'
import { DemoButton, DemoStrip, DemoOutcome } from './ui/GuidedDemo'
import { TestButton, TestStrip, ParkButton, TestSummary, TestCoach } from './ui/ComparisonView'
import './styles.css'
import './ui/portfolio.css'
import './ui/study-links.css'

const modes = [
  ['Spring Lab', Orbit, 'Aim for the mint target. Click or press Enter to select.'],
  ['WebGrid', Grid2X2, 'Compare four feedback recipes in 20-second target trials.'],
  ['Daily Life', Monitor, 'Make music and explore everyday tasks with a single input.'],
  ['HUD Atlas', Layers3, 'Five interface concepts from 1988 to 2026. Switch eras with keys 1–5.'],
] as const
function App({ sample }: { sample?: StudioSample }) {
  const [r] = useState(() => {
    const rt = new Runtime()
    if (location.hash === '#music' || readPhrase(location.hash)) rt.setMode('Daily Life')
    if (location.hash === '#atlas') rt.setMode('HUD Atlas')
    if (location.hash === '#webgrid') rt.setMode('WebGrid')
    if (sample) {
      rt.opts.frequency = sample.notch
      void rt.source('Playback', sample.adapter)
    }
    return rt
  })
  const [meter] = useState(() => new FrameMeter())
  const [, update] = useReducer((n) => n + 1, 0)
  const [panel, setPanel] = useState<Panel>(
    ['#openbci', '#camera'].includes(location.hash) ? 'Signal settings' : null,
  )
  const [showKit, setKit] = useState(location.hash === '#openbci')
  const [osc, showScope] = useState(false),
    [full, setFull] = useState(false),
    [scene, setScene] = useState(0)
  const field = useRef<HTMLCanvasElement>(null),
    gpu = useRef<HTMLCanvasElement>(null)
  const chart = useRef<HTMLCanvasElement>(null),
    wave = useRef<HTMLCanvasElement>(null)
  const sourceMenu = useRef<HTMLDetailsElement>(null)
  const scopeToggle = useRef<HTMLButtonElement>(null)
  const { mode, opts: s, demo, comparison, parked } = r
  const replay = sample && r.adapter === sample.adapter ? sample : undefined
  useEffect(() => {
    if (sample && !replay && location.hash.startsWith('#dataset/')) {
      history.replaceState(null, '', location.pathname + location.search)
    }
  }, [sample, replay])
  useEffect(() => {
    // Only reveal the chart on explicit open. Never scroll an ongoing trial.
    if (osc && !r.trial) wave.current?.parentElement?.scrollIntoView({ block: 'nearest' })
  }, [osc, r])
  function startTest() {
    showScope(false)
    r.stopComparison()
    r.panel = false
    r.startComparison()
    field.current?.focus({ preventScroll: true })
    field.current?.closest('.viewport')?.scrollIntoView({ block: 'nearest' })
  }
  function togglePark() {
    showScope(false)
    if (r.parked) r.recover()
    else r.park()
    field.current?.focus({ preventScroll: true })
  }
  function startDemo() {
    showScope(false)
    setPanel(null)
    r.panel = false
    r.startDemo()
    field.current?.closest('.viewport')?.scrollIntoView({ block: 'nearest' })
  }
  const atlas = mode === 'HUD Atlas',
    lab = mode === 'Spring Lab',
    daily = mode === 'Daily Life'
  r.refresh = update
  r.finish = () => {
    setPanel('Telemetry & export')
    setFull(false)
    update()
  }
  r.panel = !!panel || !!r.comparisonResult
  function go(m: Mode) {
    setFull(false)
    setPanel(null)
    setKit(false)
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
      meter.tick(t)
      if (!r.daily && field.current) {
        const f = field.current
        if (
          f.clientWidth &&
          f.clientHeight &&
          (f.clientWidth !== r.display.width || f.clientHeight !== r.display.height)
        )
          r.layout(f.clientWidth, f.clientHeight)
      } else if (!r.width) r.layout(720, 360)
      r.advance(t)
      const view = r.display
      if (!r.daily && field.current && r.width) {
        paint(field.current, view, view !== r ? view.frame.t_ms : t)
        const el = gpu.current!,
          show = view.elastic && !view.opts.reduce
        el.style.visibility = show ? 'visible' : 'hidden'
        if (reticle && show) {
          const { x, y } = view.engine.pos
          try {
            reticle.draw(
              view.width,
              view.height,
              x,
              y,
              view.targets[view.active],
              t,
              view.tension,
              Math.min(1, Math.abs(view.engine.sx.axis.velocity) / 1500),
            )
          } catch {
            reticle.dispose()
            reticle = undefined
            el.hidden = true
          }
        }
      }
      if (t - last >= 32) {
        if (chart.current) timeline(chart.current, view)
        if (wave.current) scope(wave.current, view)
        last = t
      }

      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (r.comparison) r.stopComparison()
        if (r.demo) r.stopDemo()
        setFull(false)
        if (sourceMenu.current) sourceMenu.current.open = false
      }
      if (e.metaKey || e.ctrlKey || e.altKey || e.repeat || r.panel || r.demo) return
      if (e.target instanceof HTMLAnchorElement) return
      if (e.key === 'Enter' && r.opts.scan && !r.comparison && !r.parked) {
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
      if (e.key.toLowerCase() === 'p' && (r.parked || r.canPark)) {
        e.preventDefault()
        togglePark()
        return
      }
      if (r.parked) return
      if ((e.key === 'n' || e.key === 'N') && !r.comparison) r.reveal = true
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
        const p = r.display.sim.pointer,
          step = e.shiftKey ? 45 : 12
        r.point(
          p.x * r.display.width + step * (+(e.key === 'ArrowRight') - +(e.key === 'ArrowLeft')),
          p.y * r.display.height + step * (+(e.key === 'ArrowDown') - +(e.key === 'ArrowUp')),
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
      meter.reset()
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
  }, [r, meter])
  const now = r.frame.t_ms
  const latest = r.display.run.events.at(-1)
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
  const traces = osc && !demo && !comparison && (
    <section id="live-scope" className="scope" aria-label="Filtered signal traces">
      <div className="row">
        <span>1–45 Hz · 2 s</span>
        <span>
          {r.frame.source} · {s.frequency} Hz notch
        </span>
        <button
          type="button"
          aria-label="Close traces"
          onClick={() => {
            showScope(false)
            scopeToggle.current?.focus()
          }}
        >
          <ChevronDown />
        </button>
      </div>
      <canvas ref={wave} aria-label="Two seconds of filtered activity on channels 1 through 4" />
    </section>
  )
  return (
    <div className={s.high ? 'root contrast' : 'root'}>
      <header>
        <IdentityBar open={setPanel} />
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
            <a href="./case-study/" target="_blank" rel="noopener noreferrer">
              <BookOpen />
              Case Study
            </a>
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
            {replay ? (
              <p>
                Simulated playback ·{' '}
                <a className="link" href={'./datasets/#' + replay.id}>
                  {replay.title}
                </a>
              </p>
            ) : (
              <p>{modes.find(([m]) => m === mode)![2]}</p>
            )}
          </div>
          {replay ? (
            <button className="outline" onClick={() => void r.source('Simulator')}>
              Stop playback
            </button>
          ) : (
            lab && (
              <div className="test-actions">
                <TestButton r={r} start={startTest} />
                <DemoButton r={r} start={startDemo} />
              </div>
            )
          )}
          <div className="sources" inert={!!comparison || !!demo || parked}>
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
                      if (v === 'Ganglion' || v === 'Playback' || v === 'Webcam')
                        setPanel('Signal settings')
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
            {comparison ? (
              <TestStrip test={comparison} stop={() => r.stopComparison()} />
            ) : demo ? (
              <DemoStrip demo={demo} stop={() => r.stopDemo()} />
            ) : (
              <div className="signal">
                <b className="live">
                  <i />
                  {parked
                    ? 'REST'
                    : active
                      ? r.seconds + 's'
                      : r.chosen === 'Playback'
                        ? 'REPLAY'
                        : 'LIVE'}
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
                {lab && (r.canPark || parked) ? (
                  <ParkButton r={r} action={togglePark} />
                ) : (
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
                )}
                <button
                  disabled={parked}
                  aria-expanded={osc}
                  ref={scopeToggle}
                  aria-controls={osc ? 'live-scope' : undefined}
                  className="scopeBtn"
                  aria-label="Four-channel oscilloscope"
                  onClick={() => showScope(!osc)}
                >
                  <AudioLines />
                  <ChevronDown />
                </button>
              </div>
            )}
            <div className="field" hidden={daily}>
              <canvas
                ref={field}
                aria-label="Target selection area"
                tabIndex={0}
                onPointerMove={moving}
                onPointerDown={(e) => {
                  if (e.button !== 0 || r.demo || r.parked) return
                  enableAudio()
                  moving(e)
                  if (!r.comparison) r.sim.pointer.down = true
                  r.trigger()
                }}
              />
              <canvas className="gpu" ref={gpu} aria-hidden="true" />
              {parked && (
                <div className="park-overlay">
                  <strong role="status">Cursor parked</strong>
                  <span>Selections paused. Recover to start from the center.</span>
                  <button onClick={togglePark}>
                    <Crosshair size={16} />
                    Recover cursor <kbd>P</kbd>
                  </button>
                </div>
              )}
              {!parked && !demo && !comparison && message && <div className="notice">{message}</div>}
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
            {daily && <DailyLife pinch={r.pinching} scene={scene} frame={r.getFrame} access={s} />}
            <div className="instructions">
              {comparison ? (
                <span className="demo-copy">
                  {comparison.arm === 'Raw'
                    ? 'Click the mint target. Elastic is next.'
                    : 'Follow the spring. Click the mint target.'}
                </span>
              ) : parked ? (
                <span>Press P or choose Recover to resume</span>
              ) : demo ? (
                <span className="demo-copy">
                  {demo.elapsed < 3000
                    ? 'Low stiffness delays visual arrival.'
                    : demo.elapsed < 7000
                      ? 'Same distance. Higher stiffness. Watch label shift fall.'
                      : 'The reticle reaches its target sooner.'}
                </span>
              ) : lab && r.demoResult ? (
                <DemoOutcome r={r} />
              ) : replay && !daily ? (
                <span>
                  Scripted cursor · {((replay.adapter.index % replay.length) / 200).toFixed(1)} /{' '}
                  {replay.length / 200} s
                </span>
              ) : daily ? (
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
              {!demo && !comparison && !r.demoResult && (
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
              )}
            </div>
            {full && traces}
          </div>
          {!full && traces}
          {comparison ? (
            <TestCoach test={comparison} />
          ) : (
            <Sidebar r={r} scene={scene} setScene={setScene} />
          )}
        </div>
        {r.sourceMessage && (
          <p className="sourceStatus">
            {r.sourceMessage}
            {r.frame.source === 'Ganglion' ? ' · ' + r.detector.status : ''}
            {r.pinching &&
              r.camera &&
              ' · ' + r.camera.pinch.status + ' · ' + r.camera.pinch.clicks + ' pinches'}
          </p>
        )}
        {!active && !demo && !comparison && !parked && (lab || daily || atlas) && (
          <section className="study-links kit-entry" aria-label="OpenBCI experiments">
            <Activity aria-hidden="true" />
            <div>
              <h2>OpenBCI Ganglion</h2>
              <p>Play four voices or use one muscle as a switch.</p>
            </div>
            <a
              href="#openbci"
              onClick={(e) => {
                e.preventDefault()
                setKit(true)
                setPanel('Signal settings')
              }}
            >
              {r.chosen === 'Ganglion' ? 'Check signal' : 'Set up kit'}
            </a>
            <a href="./kit/">
              Mac connection kit <ArrowUpRight />
            </a>
            <a href="./live/#setup">
              Electrode setup <ArrowUpRight />
            </a>
            <a href="./live/">
              Ganglion Live <ArrowUpRight />
            </a>
            <a href="./channels/">
              Channel lab <ArrowUpRight />
            </a>
            <a href="./recorder/">
              Session recorder <ArrowUpRight />
            </a>
            <a href="./case-study/#openbci" target="_blank" rel="noreferrer">
              Case studies <ArrowUpRight />
            </a>
          </section>
        )}
        {daily && scene === 0 && (
          <section className="study-links" aria-label="Return music study">
            <AudioLines aria-hidden="true" />
            <div>
              <h2>Return · A one-switch instrument</h2>
              <p>Play a chime and explore what happens when its contact report goes missing.</p>
            </div>
            <a href="./return/play/" target="_blank" rel="noopener noreferrer">
              Play Return <ArrowUpRight />
            </a>
            <a href="./return/">Explore the design</a>
          </section>
        )}
        {lab && !demo && !comparison && !active && (
          <section className="study-links" aria-label="Portfolio and usability testing">
            <Music2 aria-hidden="true" />
            <div>
              <h2>Try a usability test</h2>
              <p>Play six notes, change one setting and compare your before and after results.</p>
            </div>
            <a href="./usability/" target="_blank" rel="noopener noreferrer">
              Start usability test <ArrowUpRight />
            </a>
            <a href="./preview/?file=portfolio" target="_blank" rel="noopener noreferrer">
              <FileText />
              View portfolio
            </a>
          </section>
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
              <div className={'shift' + (demo ? ' demo-label' : '')}>
                Label shift{' '}
                <b>{(demo ? demo.shift : latest?.decoder_label_alignment_error_ms) ?? '—'} ms</b>
              </div>
            </div>
            <canvas ref={chart} />
            <div className="row chartfoot">
              <span>
                {demo
                  ? 'Demo · Intent onset to visual arrival'
                  : comparison || r.display.moved || latest
                    ? 'Live cursor X · last 3 seconds'
                    : 'Modeled step response · 1 second'}
              </span>
              {demo ? (
                <span>
                  k = {demo.k} · Peak {demo.peak ?? '—'} ms
                </span>
              ) : (
                <span>Prediction {Math.round(r.display.engine.prediction.confidence * 100)}%</span>
              )}
            </div>
          </section>
        )}
        {!daily && !comparison && !demo && (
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
          <a href="./case-study/" target="_blank" rel="noopener noreferrer">
            Independent design concept
          </a>
        </footer>
      </main>
      {r.comparisonResult && (
        <Drawer title="Raw vs Elastic" close={() => r.stopComparison()}>
          <TestSummary result={r.comparisonResult} again={startTest} />
        </Drawer>
      )}
      {panel && (
        <Drawer
          key={panel}
          title={panel}
          close={() => {
            setPanel(null)
            setKit(false)
            if (['#openbci', '#camera'].includes(location.hash))
              history.replaceState(null, '', location.pathname + location.search)
          }}
        >
          {panel === 'Portfolio' ? (
            <Portfolio
              lab={() => (lab ? setPanel(null) : go('Spring Lab'))}
              demo={
                lab &&
                !active &&
                !r.parked &&
                !r.demo &&
                !r.comparison &&
                !s.locked &&
                r.chosen === 'Simulator'
                  ? startDemo
                  : undefined
              }
              engineeringPanel={() => setPanel('Under the Hood & Deleted Ideas')}
            />
          ) : panel === 'Under the Hood & Deleted Ideas' ? (
            <Engineering meter={meter} />
          ) : panel === 'Signal settings' ? (
            <Settings
              r={r}
              showKit={showKit}
              launch={(m) => {
                enableAudio()
                s.scan = true
                s.dwell = false
                s.notesOnly = m === 'Daily Life'
                go(m)
              }}
            />
          ) : panel === 'Telemetry & export' ? (
            <Report r={r} />
          ) : (
            <>
              <h3>Choose the mint target</h3>
              <p>
                Move the white reticle with your pointer or arrow keys. Click or press Enter to select.
                Hold N to reveal the raw input. Press Z within three seconds to undo.
              </p>
              <h3>Take a break</h3>
              <p>
                In Spring Lab simulator free play, press P or choose Park to clear a pending click.
                Recover returns the cursor to the center. Move again to resume.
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

// Do not mount an insecure copy while the production head script navigates.
if (location.protocol !== 'http:' || location.host !== import.meta.env.PAGES_HOST) {
  const root = createRoot(document.getElementById('root')!)
  const hash = location.hash
  if (window.isSecureContext && hash.startsWith('#dataset/')) {
    void import('./datasets/studio')
      .then(({ studioSample }) => root.render(<App sample={studioSample(hash)} />))
      .catch(() => root.render(<App />))
  } else root.render(<App />)
}
