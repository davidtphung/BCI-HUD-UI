import { useLayoutEffect, useRef, useState } from 'react'
import { Play, Pause, RotateCcw, Volume2, VolumeX } from 'lucide-react'
import { phases, channelNumbers } from '../recorder/Rehearsal'
import { protocol } from '../recorder/protocol'
import { length, type windowSignals } from './model'
import { pitches, playNotes, renderNotes } from './notes'

const colors = ['#63ebcb', '#ab9aff', '#ffbd79', '#82caff']
type Signals = ReturnType<typeof windowSignals>
type Props = {
  signals: Signals
  selected?: number
  preview?: boolean
  autoPlay?: boolean
  onFinish?: () => void
  originMs?: number
  jump?: { sample: number }
  onChannel?: (n: 1 | 2 | 3 | 4) => void
}

export function Scope({
  signals,
  selected,
  preview = false,
  originMs = 0,
  jump,
  onChannel,
  autoPlay = false,
  onFinish,
}: Props) {
  const [mode, setMode] = useState<'raw' | 'rms'>('raw')
  const [playing, play] = useState(autoPlay)
  const [audio, listen] = useState<AudioContext | null>(null)
  const [soundError, warn] = useState(false)
  const cursor = useRef(0)
  const done = useRef(onFinish)
  useLayoutEffect(() => {
    done.current = onFinish
  }, [onFinish])
  const shell = useRef<HTMLDivElement>(null)
  const graph = useRef<HTMLCanvasElement>(null)
  const scrubber = useRef<HTMLInputElement>(null)
  const seek = useRef((_: number) => {})
  const traces = signals[mode]
  const count = traces[0].length
  // Use the same scale for each channel. Remove DC only from the *drawing*
  // of local recordings. Keep raw values and the filtered RMS unchanged.
  const offsets = traces.map((v) =>
    mode === 'raw' && !preview ? v.reduce((a, b) => a + b, 0) / count : 0,
  )
  const max = Math.max(
    ...traces.map((v, j) => v.reduce((a, b) => Math.max(a, Math.abs(b - offsets[j])), 0)),
  )
  const fullScale = Math.max(preview ? (mode === 'raw' ? 140 : 80) : 1, Math.ceil(max))
  const domain = mode === 'raw' ? '±' + fullScale : '0–' + fullScale

  useLayoutEffect(() => {
    const el = shell.current!
    const canvas = graph.current!
    const range = scrubber.current!
    const pen = canvas.getContext('2d')!
    const time = el.querySelector<HTMLElement>('.scope-clock')!
    const line = el.querySelector<HTMLElement>('.scope-hair')!
    const outputs = el.querySelectorAll<HTMLElement>('.signal-value')
    const draw = () => {
      const w = canvas.clientWidth,
        h = canvas.clientHeight
      if (!w || !h) return
      const scale = Math.min(devicePixelRatio || 1, 2)
      canvas.width = Math.round(w * scale)
      canvas.height = Math.round(h * scale)
      pen.setTransform(scale, 0, 0, scale, 0, 0)
      pen.clearRect(0, 0, w, h)
      const height = h / 4
      if (preview) {
        pen.fillStyle = '#b7aaff0c'
        pen.fillRect(w / 3, 0, w / 3, h)
      }
      for (let i = 0; i <= 24; i++) {
        pen.fillStyle = i % 8 === 0 ? '#ffffff26' : '#ffffff0a'
        pen.fillRect(Math.floor((i * w) / 24), 0, 1, h)
      }
      for (let c = 0; c < 4; c++) {
        const center = height * (c + (mode === 'raw' ? 0.5 : 0.84))
        const factor = (height * (mode === 'raw' ? 0.42 : 0.74)) / fullScale
        pen.fillStyle = '#ffffff1c'
        pen.fillRect(0, center, w, 1)
        if (selected === c + 1) {
          pen.fillStyle = colors[c] + '0a'
          pen.fillRect(0, c * height, w, height)
        }
        pen.beginPath()
        const v = traces[c]
        for (let i = 0; i < count; i++)
          pen.lineTo((i / (count - 1)) * w, center - (v[i] - offsets[c]) * factor)
        pen.lineWidth = mode === 'raw' ? 1.15 : 1.85
        pen.strokeStyle = colors[c]
        pen.lineJoin = 'round'
        pen.stroke()
      }
    }
    const move = (n: number) => {
      const i = Math.max(0, Math.min(Math.floor(n), count - 1))
      cursor.current = i
      const seconds = (i * protocol.stepMs + originMs) / 1000
      // Keep the cursor tied to the plot even during a resize, before the
      // observer redraws the canvas. Account for the one-pixel line at the end.
      const fraction = i / (count - 1)
      line.style.left = 'calc(' + 100 * fraction + '% - ' + fraction + 'px)'
      range.value = String(i)
      range.setAttribute('aria-valuetext', seconds.toFixed(3) + ' seconds')
      time.textContent = seconds.toFixed(3) + ' s'
      outputs.forEach((el, j) => {
        el.textContent = traces[j][i].toFixed(1)
      })
    }
    seek.current = move
    const resize = new ResizeObserver(() => {
      draw()
      move(cursor.current)
    })
    resize.observe(canvas)
    draw()
    move(cursor.current)
    return () => resize.disconnect()
  }, [traces, selected, mode, count, originMs, preview, fullScale])

  // Retain the user's Raw/RMS view across routing changes. A marker selects
  // the exact sample in the six-second window, including at either edge.
  useLayoutEffect(() => {
    if (autoPlay) seek.current(0)
    else if (!preview) seek.current(jump ? jump.sample - originMs / protocol.stepMs : 0)
    play(autoPlay)
  }, [autoPlay, signals, jump, preview, originMs])

  useLayoutEffect(() => {
    if (!playing) return
    const start = performance.now()
    const first = cursor.current
    let frame = 0
    const tick = (t: number) => {
      const n = first + Math.max(0, t - start) / protocol.stepMs
      seek.current(n)
      if (n >= count - 1) {
        play(false)
        done.current?.()
      } else frame = requestAnimationFrame(tick)
    }
    const pause = () => {
      if (document.hidden) play(false)
    }
    document.addEventListener('visibilitychange', pause)
    frame = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(frame)
      document.removeEventListener('visibilitychange', pause)
    }
  }, [playing, count, signals])

  useLayoutEffect(() => {
    if (!audio) return
    return () => void audio.close().catch(() => {})
  }, [audio])

  useLayoutEffect(() => {
    if (!preview || !playing || !audio) return
    try {
      const start = autoPlay && selected ? ((selected - 1) * count) / protocol.hz : 0
      const notes = renderNotes(signals.raw, start)
      return playNotes(audio, notes, cursor.current / protocol.hz)
    } catch {
      warn(true)
      listen(null)
    }
  }, [audio, preview, playing, signals, selected, autoPlay, count])

  function sound() {
    if (audio) {
      listen(null)
      return
    }
    try {
      const ctx = new AudioContext()
      listen(ctx)
      warn(false)
      void ctx.resume().catch(() => {
        if (ctx.state === 'closed') return
        warn(true)
        listen((current) => (current === ctx ? null : current))
      })
    } catch {
      warn(true)
    }
  }

  function reposition(n: number) {
    play(false)
    seek.current(n)
  }
  function toggle() {
    if (!playing && cursor.current === count - 1) seek.current(0)
    play(!playing)
  }
  return (
    <div className="channel-scope" ref={shell}>
      <div className="scope-top">
        <div>
          <span className="indicator" />
          {preview ? 'Simulation' : 'File preview'} <span>· 200 Hz</span>
        </div>
        <div className="signal-mode" role="group" aria-label="Signal display">
          <button aria-pressed={mode === 'raw'} onClick={() => setMode('raw')}>
            Raw
          </button>
          <button aria-pressed={mode === 'rms'} onClick={() => setMode('rms')}>
            RMS
          </button>
        </div>
      </div>
      <div className="scope-axis">
        {preview ? (
          phases.map((label, i) => (
            <button
              key={label}
              onClick={() => reposition(200 + 400 * i)}
              aria-label={'Jump to ' + label}
            >
              {label}
            </button>
          ))
        ) : (
          <span>Six seconds · sample order</span>
        )}
      </div>
      <div className="signals-grid">
        <div className="scope-labels">
          {channelNumbers.map((n) => {
            const contents = (
              <>
                <strong>CH{n}</strong>
                <span className="signal-value" />
                {audio && <span className="scope-note">{pitches[n - 1]}</span>}
              </>
            )
            return onChannel ? (
              <button
                key={n}
                onClick={() => onChannel(n)}
                aria-pressed={n === selected}
                aria-label={'Trace CH' + n}
              >
                {contents}
              </button>
            ) : (
              <div key={n}>{contents}</div>
            )
          })}
        </div>
        <div className="scope-plot">
          <canvas
            ref={graph}
            role="img"
            aria-label={
              preview
                ? 'Simulated signals during rest, hold and release'
                : 'Six-second preview of the four file channels'
            }
          />
          <i className="scope-hair" />
        </div>
      </div>
      <div className="scope-transport">
        <button
          className="scope-play"
          aria-label={playing ? 'Pause trace' : 'Play trace'}
          onClick={toggle}
        >
          {playing ? <Pause size={16} fill="currentColor" /> : <Play size={16} fill="currentColor" />}
        </button>
        <button aria-label="Reset time" onClick={() => reposition(0)}>
          <RotateCcw size={17} />
        </button>
        <input
          aria-label="Trace time"
          type="range"
          ref={scrubber}
          min={0}
          max={length - 1}
          step={1}
          defaultValue={0}
          onChange={(e) => reposition(e.currentTarget.valueAsNumber)}
        />
        <span className="scope-clock" />
      </div>
      <div className="scope-caption">
        <span>
          {mode === 'raw' ? (
            preview ? (
              'Raw amplitude'
            ) : (
              'Mean-centered trace · raw labels'
            )
          ) : (
            <>
              <span className="link-extra">Filtered </span>RMS · 100 ms
            </>
          )}
        </span>
        {preview && (
          <button
            className="scope-sound"
            aria-label="Hear simulated notes"
            title="Play C4, E4, G4 and C5 with the four simulated channels"
            aria-pressed={!!audio}
            onClick={sound}
          >
            {audio ? <Volume2 size={15} /> : <VolumeX size={15} />}
            Sound {audio ? 'on' : 'off'}
          </button>
        )}
        <span>{domain} µV</span>
      </div>
      {soundError && <div role="status">Audio unavailable. The visual traces still work.</div>}
    </div>
  )
}
