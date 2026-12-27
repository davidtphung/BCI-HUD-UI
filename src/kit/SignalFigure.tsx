import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import {
  ArrowUpRight,
  AudioLines,
  Music2,
  Play,
  RotateCcw,
  Square,
  Volume2,
  VolumeX,
} from 'lucide-react'
import { notes, playNote } from '../engine/audio'
import { switchRefractoryMs } from '../engine/dsp'
import { phraseHash } from '../engine/phrase'
import { count, melody, modelGesture, onset, quietAmplitude, quietCalibration } from './gesture'
import './instrument.css'

const clear = modelGesture(76)
const soft = modelGesture(quietAmplitude)
const calibration = quietCalibration()
const displayUv = (value: number) => Number(value.toFixed(1)) + ' µV'
const x = (i: number) => (480 * i) / count
const y = (v: number) => 73 - v * 0.79
const clickDelay = 30_000 / 90

function Chart({ signal, strike }: { signal: typeof clear; strike: number }) {
  const line = (key: 'raw' | 'rms') =>
    signal.points.map((p, i) => x(i) + ',' + y(p[key]).toFixed(2)).join(' ')
  return (
    <div className="pulse-chart">
      <svg
        viewBox="0 0 480 142"
        preserveAspectRatio="none"
        role="img"
        aria-label={
          'Simulated filtered EMG with a ' +
          signal.peak.toFixed(1) +
          ' microvolt RMS peak. ' +
          (signal.hit === null
            ? 'Below threshold.'
            : 'Crosses the threshold after ' + signal.lag + ' milliseconds.')
        }
      >
        <defs>
          <pattern id="grid" width="40" height="18" patternUnits="userSpaceOnUse">
            <path d="M40 0H0V18" fill="none" stroke="#838bc24a" />
          </pattern>
          <linearGradient id="below" x1="0" y1="0" x2="0" y2="1">
            <stop stopColor="#62e7ce" stopOpacity=".32" />
            <stop offset="1" stopColor="#62e7ce" stopOpacity="0" />
          </linearGradient>
        </defs>
        <rect width="480" height="142" fill="url(#grid)" />
        <path
          d={'M0 ' + y(signal.threshold) + 'H480'}
          stroke="#e4dfff"
          strokeDasharray="4 5"
          opacity=".75"
        />
        <polygon points={'0,73 ' + line('rms') + ' 480,73'} fill="url(#below)" />
        <polyline
          points={line('raw')}
          stroke="#ac9cff"
          strokeWidth="1.6"
          strokeLinejoin="round"
          fill="none"
        />
        <polyline
          points={line('rms')}
          stroke="#75f5cf"
          strokeWidth="2.6"
          strokeLinejoin="round"
          fill="none"
        />
        {signal.hit !== null && (
          <>
            <path
              d={'M' + x(signal.hit) + ' ' + y(signal.threshold) + 'V136'}
              stroke="#80f2d9"
              strokeDasharray="2 4"
              opacity=".64"
            />
            <circle cx={x(signal.hit)} cy={y(signal.threshold)} r="9" fill="#7bf7d43d" />
            <circle
              cx={x(signal.hit)}
              cy={y(signal.threshold)}
              r="4.3"
              fill="#92ffdc"
              stroke="#192038"
              strokeWidth="1.6"
            />
          </>
        )}
        {strike > 0 && (
          <g key={strike} className="sweep">
            <path d={'M' + x(onset) + ' 0V142'} stroke="white" strokeWidth="2" />
          </g>
        )}
      </svg>
      <span className="threshold" style={{ top: (y(signal.threshold) / 142) * 100 + '%' }}>
        {displayUv(signal.threshold)}
      </span>
      <span className="emg-label">CH1 · 200 Hz</span>
      <span className="peak">{signal.peak.toFixed(1)} µV RMS</span>
    </div>
  )
}

function suppressRepeat(e: KeyboardEvent<HTMLElement>) {
  if (e.repeat && (e.code === 'Space' || e.code === 'Enter')) e.preventDefault()
}

export function SignalFigure() {
  const [phrase, setPhrase] = useState<number[]>([])
  const [quiet, setQuiet] = useState(false)
  const [fitted, setFitted] = useState(false)
  const [muted, mute] = useState(false)
  const [audioUnavailable, warn] = useState(false)
  const [strike, setStrike] = useState(0)
  const [beat, setBeat] = useState(-1)
  const [hint, explain] = useState('')
  const next = melody[phrase.length]
  const full = phrase.length === melody.length
  const signal = quiet ? (fitted && calibration ? calibration.signal : soft) : clear
  const playing = beat !== -1
  const last = useRef(-Infinity)
  const timer = useRef<number | undefined>(undefined)
  const audio = useRef<AudioContext | null>(null)
  const playButton = useRef<HTMLButtonElement>(null)

  function silence() {
    const context = audio.current
    audio.current = null
    if (context && context.state !== 'closed') void context.close().catch(() => {})
  }
  function stop() {
    window.clearInterval(timer.current)
    timer.current = undefined
    setBeat(-1)
    silence()
  }
  useEffect(() => {
    const pause = () => {
      if (document.hidden) stop()
    }
    // Leave normal typing, focused controls and scrolling past the demo alone.
    const switchKey = (e: globalThis.KeyboardEvent) => {
      if (
        e.code !== 'Space' ||
        e.target !== document.body ||
        e.defaultPrevented ||
        e.isComposing ||
        e.shiftKey ||
        e.altKey ||
        e.ctrlKey ||
        e.metaKey ||
        document.hidden
      )
        return
      const button = playButton.current
      if (!button) return
      const rect = button.getBoundingClientRect()
      if (rect.top < 0 || rect.bottom > window.innerHeight) return
      e.preventDefault()
      if (!e.repeat) button.click()
    }
    document.addEventListener('keydown', switchKey)
    document.addEventListener('visibilitychange', pause)
    window.addEventListener('pagehide', stop)
    return () => {
      window.clearInterval(timer.current)
      silence()
      document.removeEventListener('keydown', switchKey)
      document.removeEventListener('visibilitychange', pause)
      window.removeEventListener('pagehide', stop)
    }
  }, [])

  function sound(index: number, delay = 0) {
    if (muted) return
    try {
      const ctx = (audio.current ??= new AudioContext())
      if (ctx.state === 'suspended') void ctx.resume().catch(() => warn(true))
      playNote(index, 0, ctx, delay / 1000)
    } catch {
      warn(true)
    }
  }

  function tap(index: number) {
    if (playing || full) return
    const now = performance.now()
    if (now - last.current < switchRefractoryMs) {
      explain('Too soon. Leave at least ' + switchRefractoryMs + ' ms between notes.')
      return
    }
    setStrike((s) => s + 1)
    if (signal.lag === null) {
      explain('Below ' + displayUv(signal.threshold) + '. Calibrate the example and try again.')
      return
    }
    last.current = now
    sound(index, signal.lag)
    setPhrase((p) => [...p, index])
    explain(
      notes[index] + ' detected at +' + signal.lag + ' ms · ' + (phrase.length + 1) + ' of 8 notes',
    )
  }
  function replay() {
    if (playing) {
      stop()
      return
    }
    if (!phrase.length) return
    // Schedule audio against the audio clock. The timer only paints the beat.
    phrase.forEach((pitch, i) => sound(pitch, i * clickDelay))
    let i = 0
    const tick = () => {
      if (i >= phrase.length) {
        window.clearInterval(timer.current)
        timer.current = undefined
        setBeat(-1)
        return
      }
      setBeat(i++)
    }
    tick()
    timer.current = window.setInterval(tick, clickDelay)
  }
  function reset() {
    stop()
    setPhrase([])
    setQuiet(false)
    setFitted(false)
    explain('')
    setStrike(0)
    last.current = -Infinity
    playButton.current?.focus({ preventScroll: true })
  }
  return (
    <section
      className="instrument"
      id="switch"
      onKeyDown={suppressRepeat}
      aria-label="Simulated switch instrument"
    >
      <div className="instrument-heading">
        <h2>
          <AudioLines size={19} /> Try one switch
        </h2>
        <span>Simulated EMG</span>
        <button
          type="button"
          aria-label={muted ? 'Unmute demo' : 'Mute demo'}
          title={muted ? 'Unmute' : 'Mute'}
          onClick={() => {
            if (!muted) stop()
            mute(!muted)
          }}
        >
          {muted ? <VolumeX size={17} /> : <Volume2 size={17} />}
        </button>
      </div>
      <Chart signal={signal} strike={strike} />
      <div className="demo-settings">
        <span>Signal</span>
        <div role="group" aria-label="Simulated signal strength">
          {[false, true].map((v) => (
            <button
              key={String(v)}
              type="button"
              disabled={playing || full}
              aria-pressed={quiet === v}
              onClick={() => {
                if (v !== quiet) {
                  setQuiet(v)
                  setFitted(false)
                  setStrike(0)
                  explain(v ? 'Try a pulse below the selection threshold.' : 'Ready for the next note.')
                }
              }}
            >
              {v ? 'Quiet' : 'Clear'}
            </button>
          ))}
        </div>
        <span className="demo-peak">
          {signal.lag === null ? 'Below threshold' : 'Crossing +' + signal.lag + ' ms'}
        </span>
      </div>
      <div className="demo-keys" role="group" aria-label="Choose a pitch">
        {notes.map((note, i) => (
          <button
            type="button"
            key={note}
            aria-label={'Choose ' + note}
            disabled={playing || full}
            data-cue={playing ? phrase[beat] === i : next === i}
            onClick={() => tap(i)}
          >
            {note}
          </button>
        ))}
      </div>
      <div className="demo-actions">
        <button
          type="button"
          ref={playButton}
          className="demo-play"
          aria-keyshortcuts="Space"
          disabled={!full && playing}
          onClick={() => (full ? replay() : tap(next))}
        >
          {full ? (
            playing ? (
              <>
                <Square size={15} /> Stop
              </>
            ) : (
              <>
                <Play size={15} /> Replay
              </>
            )
          ) : (
            <>
              <Music2 size={16} /> Play {notes[next]}
            </>
          )}
          <kbd aria-hidden="true">Space</kbd>
        </button>
        {!full && (
          <button type="button" className="listen" disabled={!phrase.length} onClick={replay}>
            {playing ? (
              <>
                <Square size={15} /> Stop
              </>
            ) : (
              <>
                <Play size={15} /> Replay
              </>
            )}
          </button>
        )}
        <button
          type="button"
          disabled={!phrase.length && !strike && !quiet}
          className="demo-reset"
          aria-label="Clear phrase"
          title="Clear phrase"
          onClick={reset}
        >
          <RotateCcw size={16} />
        </button>
      </div>
      <div role="status" className="demo-status">
        {hint || 'Tap a pad or use the play button for a guided melody.'}
        {audioUnavailable && ' Sound unavailable. You can still see each note.'}
      </div>
      {quiet && calibration && !full && (
        <div className="demo-fit">
          <div>
            {fitted ? (
              <>
                Rest {displayUv(calibration.restUv)} · Active {displayUv(calibration.activeUv)}
                <br />
                Threshold {displayUv(signal.threshold)} · Demo only
              </>
            ) : (
              <>Use 5 s each of simulated rest and activation to set the threshold.</>
            )}
          </div>
          <button
            type="button"
            disabled={playing}
            onClick={() => {
              setFitted(!fitted)
              setStrike(0)
              explain(
                fitted
                  ? 'Fixed threshold restored. Try the quiet pulse again.'
                  : 'Same pulse, lower threshold. Try the same note again.',
              )
            }}
          >
            {fitted ? 'Restore ' + displayUv(soft.threshold) : 'Calibrate example'}
          </button>
        </div>
      )}
      {phrase.length > 0 && (
        <div className="phrase-strip">
          <span aria-label="Your phrase">
            {phrase.map((note, i) => (
              <b key={i} data-now={beat === i}>
                {notes[note]}
              </b>
            ))}
          </span>
          <a href={'../' + phraseHash(phrase)}>
            Edit in studio <ArrowUpRight size={15} />
          </a>
        </div>
      )}
    </section>
  )
}
