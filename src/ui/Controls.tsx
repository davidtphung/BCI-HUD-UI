import { useEffect, useRef, useState, type ReactNode, type CSSProperties } from 'react'
import { X, RotateCcw, SlidersHorizontal, Play, Square, FileDown, Image, ArrowRight } from 'lucide-react'
import type { Runtime } from '../engine/Runtime'
import { defaultOptions, labels } from '../engine/Runtime'
import { defaults, Playback, type Source } from '../adapters/SignalAdapter'
import { saveJSON, savePNG, Scoreboard } from './Scoreboard'
import { enableAudio } from '../engine/audio'
import { scenes } from './DailyLife'
import { ResearchCredit } from './ResearchCredit'

export function Slider({
  name,
  value,
  min,
  max,
  step = 1,
  change,
  unit = '',
  symbol = '',
}: {
  name: string
  value: number
  min: number
  max: number
  step?: number
  change: (v: number) => void
  unit?: string
  symbol?: string
}) {
  return (
    <label className="slider">
      <span>
        {name} {symbol && <em>({symbol})</em>}
      </span>
      <output>
        {value.toFixed(step < 1 ? 1 : 0)}
        {unit}
      </output>
      <input
        type="range"
        aria-label={name}
        min={min}
        max={max}
        step={step}
        value={value}
        style={{ '--percent': (100 * (value - min)) / (max - min) + '%' } as CSSProperties}
        onChange={(e) => change(+e.target.value)}
      />
    </label>
  )
}
type Key = keyof typeof defaultOptions
export function Toggle({ r, name, k }: { r: Runtime; name: string; k: Key }) {
  return (
    <button
      role="switch"
      aria-checked={!!r.opts[k]}
      className="toggle"
      onClick={() => {
        Object.assign(r.opts, { [k]: !r.opts[k] })
        if (k === 'sound') enableAudio()
        r.refresh()
      }}
    >
      {name}
      <i />
    </button>
  )
}
export function Sidebar({
  r,
  scene,
  setScene,
}: {
  r: Runtime
  scene: number
  setScene: (s: number) => void
}) {
  const { opts: s, mode, era } = r,
    atlas = mode === 'HUD Atlas',
    lab = mode === 'Spring Lab',
    bench = mode === 'WebGrid'
  function reset() {
    if (r.trial) r.cancel()
    Object.assign(s, {
      k: 180,
      c: 18,
      m: 1,
      locked: false,
      magnetic: true,
      teleport: true,
      recipe: 1,
      grid: 5,
      dwell: false,
      scan: false,
      speed: 800,
    })
    r.reset()
    r.refresh()
  }
  function physics(k: 'k' | 'c' | 'm', name: string, min: number, max: number, step = 1) {
    return (
      <Slider
        name={name}
        value={s[k]}
        min={min}
        max={max}
        step={step}
        symbol={k}
        change={(v) => {
          s[k] = v
          r.refresh()
        }}
      />
    )
  }
  return (
    <aside className="side card">
      <div className="row">
        <h2>
          <SlidersHorizontal />
          {lab ? 'Spring controls' : bench ? 'Benchmark' : atlas ? era.name : 'Daily activities'}
        </h2>
        <button
          className="icon reset"
          aria-label="Reset controls"
          title="Reset controls"
          onClick={reset}
        >
          <RotateCcw />
        </button>
      </div>
      {atlas && (
        <div className="constraint">
          <b>DESIGN CONSTRAINT</b>
          <p>{era.noiseMasking}</p>
        </div>
      )}
      {(lab || (atlas && era.id === 5)) && (
        <div className="sliders">
          {physics('k', 'Stiffness', 20, 400)}
          {physics('c', 'Damping', 2, 44)}
          {lab && physics('m', 'Mass', 0.2, 3, 0.1)}
        </div>
      )}
      {atlas && era.id !== 5 && (
        <>
          <p>{era.hint}</p>
          <Slider
            name="Decoder latency"
            min={0}
            max={120}
            value={r.sim.settings.latency}
            unit=" ms"
            change={(v) => {
              r.sim.settings.latency = v
              r.refresh()
            }}
          />
          {era.id === 4 ? (
            <Toggle r={r} k="compensate" name="Drift compensation" />
          ) : (
            <Slider
              name="Dwell time"
              min={300}
              max={2000}
              step={50}
              value={s.speed}
              unit=" ms"
              change={(v) => {
                s.speed = v
                r.refresh()
              }}
            />
          )}
        </>
      )}
      {bench && (
        <>
          <div className="row">
            <b>Grid size</b>
            <div className="choices">
              {[4, 5, 6].map((n) => (
                <button
                  key={n}
                  aria-pressed={s.grid === n}
                  disabled={!!r.trial}
                  onClick={() => {
                    s.grid = n
                    r.reset()
                    r.refresh()
                  }}
                >
                  {n}×{n}
                </button>
              ))}
            </div>
          </div>
          <div className="radios">
            <b>Feedback recipe</b>
            {labels.map((v, i) => (
              <button
                key={v}
                aria-pressed={s.recipe === i}
                disabled={!!r.trial}
                onClick={() => {
                  s.recipe = i
                  if (i === 3) {
                    enableAudio()
                    s.sound = true
                  }
                  r.reset()
                  r.refresh()
                }}
              >
                <span />
                {v}
              </button>
            ))}
          </div>
        </>
      )}
      {r.daily && (
        <div className="radios">
          {scenes.map((v, i) => (
            <button key={v} aria-pressed={scene === i} onClick={() => setScene(i)}>
              <span />
              {v}
            </button>
          ))}
        </div>
      )}
      <div className="toggles">
        {lab && <Toggle r={r} k="magnetic" name="Magnetic targets" />}
        {(r.daily || (atlas && era.id === 5)) && (
          <Toggle r={r} k="teleport" name="Cursor teleportation" />
        )}
        {r.daily && <Toggle r={r} k="scan" name="Single-switch scan" />}
        {!atlas && <Toggle r={r} k="locked" name="Neural lock" />}
      </div>
      {!r.daily && (
        <div className="startArea">
          <button
            className={'primary ' + (r.trial ? 'stop' : '')}
            onClick={() => {
              enableAudio()
              if (r.trial) r.cancel()
              else r.start()
            }}
          >
            {r.trial ? <Square size={14} fill="currentColor" /> : <Play size={16} fill="currentColor" />}
            {r.trial ? 'Stop trial' : 'Start trial'}
            <span>{r.trial ? r.seconds : 20}s</span>
          </button>
          {atlas && !r.trial && (
            <button
              className="link"
              onClick={() => {
                enableAudio()
                r.start(true)
              }}
            >
              Guided tour · 60 seconds <ArrowRight size={14} />
            </button>
          )}
        </div>
      )}
    </aside>
  )
}
export type Panel = 'Signal settings' | 'Telemetry & export' | 'Case study' | 'How to play' | null
export function Drawer({
  title,
  close,
  children,
}: {
  title: string
  close: () => void
  children: ReactNode
}) {
  const ref = useRef<HTMLDialogElement>(null)
  const closeButton = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    const d = ref.current!
    d.showModal()
    closeButton.current?.focus({ preventScroll: true })
    return () => d.close()
  }, [])
  return (
    <dialog
      ref={ref}
      aria-label={title}
      onCancel={close}
      onClick={(e) => {
        if (e.target === e.currentTarget) close()
      }}
    >
      <article>
        <div className="row">
          <ResearchCredit />
          <button ref={closeButton} aria-label="Close" className="icon" onClick={close}>
            <X />
          </button>
        </div>
        <h1>{title}</h1>
        {children}
      </article>
    </dialog>
  )
}
export function Settings({ r }: { r: Runtime }) {
  const s = r.sim.settings,
    [error, setError] = useState('')
  const sim = (k: keyof typeof s, name: string, max: number, unit = '', step = 1) => (
    <Slider
      name={name}
      min={0}
      max={max}
      value={s[k]}
      step={step}
      unit={unit}
      change={(v) => {
        s[k] = v
        r.refresh()
      }}
    />
  )
  return (
    <>
      <h3>Input source</h3>
      <div className="choices wrap">
        {(['Simulator', 'Webcam', 'Ganglion', 'Playback'] as Source[]).map((v) => (
          <button
            key={v}
            disabled={!window.isSecureContext && v !== 'Simulator'}
            aria-pressed={r.chosen === v}
            onClick={() => void r.source(v)}
          >
            {v}
          </button>
        ))}
      </div>
      <p>{r.sourceMessage}</p>
      {r.chosen === 'Simulator' && (
        <>
          <div className="row">
            <h3>Signal constraints</h3>
            <button
              className="link"
              onClick={() => {
                Object.assign(s, defaults)
                r.refresh()
              }}
            >
              Reset
            </button>
          </div>
          {sim('latency', 'Decoder latency', 120, ' ms')}
          {sim('drop', 'Packet drop', 15, '%')}
          {sim('jitter', 'Gaussian jitter', 15, ' px', 0.5)}
          {sim('drift', 'Baseline drift', 8, '%', 0.1)}
          {sim('spikes', 'False spikes', 30, ' / min')}
          {sim('emi', '60 Hz interference', 20, ' µV')}
        </>
      )}
      {r.chosen === 'Webcam' && (
        <p>
          Camera frames stay on this device. Turn and tilt your head to aim. Press your lips to
          approximate a clench, blink left to select, right to undo, or raise your brows to cancel.
        </p>
      )}
      {r.chosen === 'Playback' && (
        <>
          <p>
            Loop a synthetic four-channel stream or replay the most recent completed trial in a session
            file.
          </p>
          <input
            type="file"
            accept=".json"
            onChange={async (e) => {
              const input = e.currentTarget
              const f = input.files?.[0]
              if (!f) return
              if (f.size > 64 * 1024 * 1024) {
                setError('Choose a session file of 64 MiB or less.')
                return
              }
              try {
                const text = await f.text()
                if (!input.isConnected || input.files?.[0] !== f) return
                const rows = JSON.parse(text).runs.findLast(
                  (v: { complete: boolean }) => v?.complete === true,
                )?.frames
                if (!rows) throw Error()
                void r.source('Playback', new Playback(rows))
                setError('Recording loaded')
              } catch {
                setError('Choose a session JSON with a completed trial.')
              }
            }}
          />
          <p>{error}</p>
        </>
      )}
      {r.chosen === 'Ganglion' && (
        <>
          <p>
            Run the BrainFlow bridge on this computer at ws://localhost:8765. Aim with a pointer or use
            scanning. CH1 measures EMG, CH2 checks for EOG blinks.
          </p>
          <button
            className="primary"
            disabled={r.frame.source !== 'Ganglion'}
            onClick={() => r.detector.start()}
          >
            Calibrate · 5 s rest + 5 s clench
          </button>
          <p aria-live="polite">
            {r.detector.status} · Threshold {r.detector.threshold.toFixed(1)} µV
          </p>
        </>
      )}
      <h3>Signal processing</h3>
      <div className="row">
        <span>Notch filter</span>
        <div className="choices">
          {[50, 60].map((hz) => (
            <button
              key={hz}
              aria-pressed={r.opts.frequency === hz}
              onClick={() => {
                r.opts.frequency = hz
                r.kernel.dsp_reset(hz)
                r.refresh()
              }}
            >
              {hz} Hz
            </button>
          ))}
        </div>
      </div>
      <h3>Accessibility</h3>
      <Toggle r={r} k="scan" name="Single-switch scan (Enter)" />
      <Toggle r={r} k="dwell" name="Dwell to select" />
      <Slider
        name="Scan / dwell time"
        min={300}
        max={2000}
        step={50}
        value={r.opts.speed}
        unit=" ms"
        change={(v) => {
          r.opts.speed = v
          r.refresh()
        }}
      />
      <Toggle r={r} k="high" name="High contrast" />
      <Toggle r={r} k="reduce" name="Reduced motion" />
      <p>
        Photosensitivity notice: the P300 concept cycles highlighted rows and columns. Enable reduced
        motion for a static speller. Take breaks between trials.
      </p>
    </>
  )
}
export function Report({ r }: { r: Runtime }) {
  const runs = r.allRuns
  return (
    <>
      <p>
        Session data stays in this tab. JSON includes input samples from timed trials. Review recordings
        before sharing.
      </p>
      <div className="flex flex-wrap gap-2">
        <button
          className="outline"
          onClick={() => saveJSON(runs, { options: r.opts, signal: r.sim.settings })}
        >
          <FileDown size={17} />
          Session JSON
        </button>
        <button className="outline" onClick={() => savePNG(runs)}>
          <Image size={17} />
          Summary PNG
        </button>
      </div>
      <Scoreboard runs={runs} />
      <h3>Recent selections</h3>
      {runs
        .flatMap((v) => v.events)
        .slice(-10)
        .reverse()
        .map((e, i) => (
          <div className="row event" key={i}>
            <span>
              {e.target} → {e.selected} {e.undone ? '· undone' : ''}
            </span>
            <span>{e.selection_ms} ms</span>
            <b>{e.false_clicks ? 'Miss' : 'Hit'}</b>
          </div>
        ))}
      {!runs.some((v) => v.events.length) && (
        <p>Make a selection in the viewport to see its timing here.</p>
      )}
    </>
  )
}
export function Study() {
  return (
    <>
      <p>
        How can someone feel a click when there is no key to push back? Telepathy Studio explores
        selection under noisy, delayed input.
      </p>
      <h3>01 &nbsp; Fidelity ladder</h3>
      {[
        'Sketch · locate intent, arrival and confirmation on one line.',
        'Wireframe · keep the target visible while changing a setting.',
        'Shader prototype · deform the ring as tension rises.',
        'Benchmark · change one feedback cue per timed run.',
      ].map((v) => (
        <p key={v}>{v}</p>
      ))}
      <h3>02 &nbsp; Constraint tradeoffs</h3>
      <p>
        A 200 Hz four-channel stream delivers 800 values per second. At 45 ms the decoder is nine samples
        behind. Smoothing absorbs noise but adds visual lag. Hold N to reveal the difference.
      </p>
      <p>
        Four channels are a tight budget. This prototype assigns one to muscle activity and one to
        blinks. Scanning lets a single event replace continuous control. Packet loss holds the cursor.
        Weak prediction hides the preview.
      </p>
      <h3>03 &nbsp; Deleted ideas</h3>
      <p>
        <b>Mandatory long dwell.</b> It charges time for every correct choice. Keep dwell adjustable and
        allow an earlier switch pulse.
      </p>
      <p>
        <b>Always-on EEG traces.</b> Movement competes with the target. Keep a compact status strip and
        expand on demand.
      </p>
      <p>
        <b>Bouncy springs.</b> Overshoot can look like a second intention. Start near critical damping
        and let the operator test alternatives.
      </p>
      <h3>04 &nbsp; Evidence and limits</h3>
      <p>
        The eras are design concepts. Scores come from your own session. These design decisions have not
        been validated in a patient study. Independent project with no Neuralink affiliation or clinical
        use.
      </p>
    </>
  )
}
