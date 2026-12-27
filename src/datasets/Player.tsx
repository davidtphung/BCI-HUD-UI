import { useCallback, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { Pause, Play, RotateCcw, StepForward, Volume2, VolumeX } from 'lucide-react'
import { enableAudio, playNote } from '../engine/audio'
import { protocol as p } from '../recorder/protocol'
import { blockNames, type Dataset } from './model'
import { createScope } from './scope'

export function Player({ data }: { data: Dataset }) {
  const scope = useMemo(() => createScope(data), [data])
  const canvas = useRef<HTMLCanvasElement>(null)
  const bar = useRef<HTMLInputElement>(null)
  const clock = useRef<HTMLTimeElement>(null)
  const notice = useRef<HTMLSpanElement>(null)
  const cursor = useRef(0)
  const [playing, play] = useState(false)
  const [audio, sound] = useState(true)
  const [unavailable, fail] = useState(false)
  const [speed, rate] = useState(1)
  const [block, select] = useState(0)
  const previous = useRef(0)
  const threshold = data.segments[block].thresholdUv
  const move = useCallback(
    (i: number) => {
      if (!canvas.current || !bar.current || !clock.current || !notice.current) return
      const { block, label, description, state } = scope.at(i)
      if (block !== previous.current) {
        select(block)
        previous.current = block
      }
      cursor.current = i
      scope.draw(canvas.current, i)
      bar.current.value = String(i)
      bar.current.setAttribute('aria-valuetext', description)
      clock.current.textContent = scope.format(i)
      const message = state ? label + ' · ' + state : label
      if (notice.current.textContent !== message) notice.current.textContent = message
    },
    [scope],
  )
  useLayoutEffect(() => {
    const draw = () => move(cursor.current)
    const stop = () => play(false)
    const hide = () => {
      if (document.hidden) stop()
    }
    const observer = new ResizeObserver(draw)
    observer.observe(canvas.current!)
    document.addEventListener('visibilitychange', hide)
    window.addEventListener('pagehide', stop)
    void document.fonts.ready.then(draw)
    draw()
    return () => {
      observer.disconnect()
      window.removeEventListener('pagehide', stop)
      document.removeEventListener('visibilitychange', hide)
    }
  }, [move])
  useLayoutEffect(() => {
    if (!playing) return
    let id = 0
    let last = performance.now()
    let time = cursor.current * p.stepMs
    const tick = (now: number) => {
      // Read the mutable cursor so an in-flight seek doesn't replay skipped notes.
      if (Math.floor(time / p.stepMs) !== cursor.current) time = cursor.current * p.stepMs
      const from = time
      time += Math.max(0, now - last) * speed
      last = now
      if (audio && time - from < 400 * speed) {
        for (const note of scope.score) {
          if (note.start_ms > from && note.start_ms <= time) playNote(note.pitch!, 1)
        }
      }
      const i = Math.min(scope.end, Math.floor(time / p.stepMs))
      if (i !== cursor.current) move(i)
      if (i === scope.end) play(false)
      else id = requestAnimationFrame(tick)
    }
    id = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(id)
  }, [playing, scope, move, audio, speed])
  function enable() {
    try {
      if (enableAudio()) return true
    } catch {
      /* sound is optional */
    }
    fail(true)
    sound(false)
    return false
  }
  function toggle() {
    if (!playing && audio) enable()
    if (!playing && cursor.current === scope.end) move(0)
    play(!playing)
  }
  function next() {
    const target = scope.bursts.find((b) => b.start_ms > cursor.current * p.stepMs) ?? scope.bursts[0]
    move((target.start_ms + 100) / p.stepMs)
  }
  return (
    <section className="scope" aria-label="Signal player">
      <div className="scope-heading">
        <div>
          <h2>{data.config.title}</h2>
          <span>
            CH{data.config.channel} switch · {data.config.notch} Hz notch
          </span>
        </div>
        <div className="transport">
          <button
            className="icon"
            onClick={() => {
              play(false)
              move(0)
            }}
            aria-label="Rewind"
            title="Rewind"
          >
            <RotateCcw />
          </button>
          <button className="icon" onClick={next} aria-label="Next burst" title="Next burst">
            <StepForward />
          </button>
          <button
            className="icon"
            disabled={unavailable}
            onClick={() => sound(!audio && enable())}
            aria-label={audio ? 'Mute notes' : 'Enable notes'}
            title={audio ? 'Mute notes' : 'Enable notes'}
          >
            {audio ? <Volume2 /> : <VolumeX />}
          </button>
          <select
            aria-label="Playback speed"
            value={speed}
            onChange={(e) => rate(Number(e.target.value))}
          >
            {[0.5, 1, 2, 4, 8].map((n) => (
              <option key={n} value={n}>
                {n}×
              </option>
            ))}
          </select>
          <button className="play" onClick={toggle}>
            {playing ? <Pause /> : <Play />}
            {playing ? 'Pause' : 'Play'}
          </button>
        </div>
      </div>
      <div className="readout">
        <span ref={notice} />
        <span>{threshold ? threshold.toFixed(1) + ' µV threshold' : 'Calibrating'}</span>
      </div>
      <canvas
        ref={canvas}
        aria-label="Four raw channels and filtered RMS in microvolts. Gold dots mark switch pulses."
        onPointerDown={(e) => {
          const bounds = e.currentTarget.getBoundingClientRect()
          const { left, right, first, size } = scope.span(bounds.width, cursor.current)
          const offset = (e.clientX - bounds.left - left) / (right - left)
          move(first + Math.round(size * Math.max(0, Math.min(1, offset))))
        }}
      />
      <div className="scope-key">
        <span>±{scope.extent} µV</span>
        <span>Switch channel</span>
        <span>Filtered RMS</span>
        <span>Pulse</span>
      </div>
      <div className="scrub">
        <time ref={clock} />
        <input
          type="range"
          aria-label="Session time"
          min={0}
          max={scope.end}
          step={1}
          defaultValue={0}
          ref={bar}
          onInput={(e) => move(e.currentTarget.valueAsNumber)}
        />
        <span>{(data.durationMs / 1000).toFixed(1)} s</span>
      </div>
      <div className="blocks" role="group" aria-label="Jump to a block">
        {blockNames.map((name, i) => (
          <button
            key={name}
            aria-label={name}
            aria-pressed={block === i}
            onClick={() => move(scope.starts[i])}
          >
            <small>{i < 2 ? 'Before' : i === 2 ? 'Rest/hold' : 'After'}</small>
            {['Cues', 'Music', 'Calibrate', 'Cues', 'Music'][i]}
          </button>
        ))}
      </div>
      {unavailable && <div role="status">Audio unavailable. Watch the step labels for notes.</div>}
    </section>
  )
}
