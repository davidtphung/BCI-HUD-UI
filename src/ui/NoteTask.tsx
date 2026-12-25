import { useEffect, useLayoutEffect, useRef, useState, type PointerEvent } from 'react'
import { CirclePause, Play, RotateCcw, Volume2, VolumeX } from 'lucide-react'
import { playNote, tone } from '../engine/audio'
import { UsabilityRound, notes, sequence, type Condition, type RoundSummary } from '../engine/Usability'
import type { Setup } from '../engine/studyReport'

type BoardSize = { width: number; height: number }

export function inputTip(input: Setup['input']) {
  if (input === 'Touch')
    return 'Drag toward the mint note. Lift your finger once the white dot is inside.'
  if (input === 'Keyboard')
    return 'Aim with the arrow keys. Press Enter when the white dot is inside the mint note.'
  return 'Move to aim. Click when the white dot is inside the mint note.'
}

// All geometry and hit tests use the same logical coordinates for both rounds.
// CSS scales the canvas on rotation without changing the underlying task.
function paintBoard(el: HTMLCanvasElement, round: UsabilityRound, miss: boolean) {
  const { width: w, height: h, targets, active, pos, aim } = round
  const scale = Math.min(window.devicePixelRatio || 1, 2)
  const pw = Math.round(el.clientWidth * scale),
    ph = Math.round(el.clientHeight * scale)
  if (!pw || !ph) return
  if (el.width !== pw || el.height !== ph) {
    el.width = pw
    el.height = ph
  }
  const g = el.getContext('2d')!
  g.setTransform(pw / w, 0, 0, ph / h, 0, 0)
  g.clearRect(0, 0, w, h)
  function ring(x: number, y: number, r: number, color: string, line = 0) {
    g.beginPath()
    g.arc(x, y, r, 0, 2 * Math.PI)
    if (line) {
      g.lineWidth = line
      g.strokeStyle = color
      g.stroke()
    } else {
      g.fillStyle = color
      g.fill()
    }
  }
  const orbit = Math.abs(targets[0].y - h / 2)
  g.setLineDash([3, 6])
  ring(w / 2, h / 2, orbit, '#7979bc60', 1)
  g.setLineDash([])
  for (const [i, { x, y, r, label }] of targets.entries()) {
    const live = i === active
    const hovered = live && Math.hypot(x - pos.x, y - pos.y) <= r
    if (live) {
      if (el.hasAttribute('data-aligned') !== hovered) el.toggleAttribute('data-aligned', hovered)
      g.shadowBlur = 24
      g.shadowColor = '#63efd365'
      ring(x, y, r + 5, hovered ? '#a0ffe4' : '#70efcaaa', hovered ? 2 : 1)
      g.shadowBlur = 0
    }
    ring(x, y, r, live ? (hovered ? '#baffec' : '#65efd0') : '#252842')
    if (!live) ring(x, y, r, '#505470', 1)
    g.fillStyle = live ? '#07281f' : '#c2c5e3'
    g.font = '620 ' + Math.round(Math.min(w, h) * 0.046) + 'px "Inter Variable", sans-serif'
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    g.fillText(label, x, y)
  }
  if (Math.hypot(pos.x - aim.x, pos.y - aim.y) > 7) {
    g.strokeStyle = '#c4adff99'
    g.lineWidth = 1.2
    g.beginPath()
    g.moveTo(aim.x, aim.y)
    g.lineTo(pos.x, pos.y)
    g.stroke()
    ring(aim.x, aim.y, 4, '#d5ceff', 1.5)
  }
  const x = Math.min(w - 5, Math.max(5, pos.x)),
    y = Math.min(h - 5, Math.max(5, pos.y))
  g.shadowColor = miss ? '#ff9368' : '#8651ff'
  g.shadowBlur = 12
  ring(x, y, 13, miss ? '#ffab74' : '#bba8ff', 2)
  ring(x, y, 6, '#11152d')
  ring(x, y, 4, 'white')
  g.shadowBlur = 0
}

export function NotePreview() {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const el = ref.current!
    const preview = new UsabilityRound('before', 410, 326, 0)
    const draw = () => paintBoard(el, preview, false)
    const observer = new ResizeObserver(draw)
    observer.observe(el)
    void document.fonts.ready.then(draw)
    return () => observer.disconnect()
  }, [])
  return (
    <div className="notes-preview board-bg">
      <div className="board-label">
        <span>Six-note sequence</span>
        <span>Preview</span>
      </div>
      <canvas
        ref={ref}
        width={410}
        height={326}
        aria-label="Preview of six musical targets arranged around a spring cursor"
      />
      <div className="preview-sequence" aria-label="Notes and rest">
        {sequence.map((id, i) => (
          <span key={id}>
            {i === 3 && <small>REST</small>}
            <b>{notes[id]}</b>
          </span>
        ))}
      </div>
    </div>
  )
}

interface TaskProps {
  setup: Setup
  size: BoardSize
  condition: Condition
  practice: boolean
  finish: (summary: RoundSummary) => void
  endPractice: () => void
}

export function NoteTask({ setup, size, condition, practice, finish, endPractice }: TaskProps) {
  const [round] = useState(() => new UsabilityRound(condition, size.width, size.height))
  const canvas = useRef<HTMLCanvasElement>(null)
  const resume = useRef<HTMLButtonElement>(null)
  const contact = useRef<number | null>(null)
  const flashUntil = useRef(0)
  const [signal, setSignal] = useState('')
  const [, refresh] = useState(0)
  const running = round.state === 'running'
  const touch = setup.input === 'Touch'
  function pause() {
    if (round.state !== 'running') return
    round.pause()
    contact.current = null
    refresh((n) => n + 1)
  }
  function resumeRound() {
    round.resume()
    setSignal('')
    refresh((n) => n + 1)
  }
  useLayoutEffect(() => {
    if (running) canvas.current?.focus({ preventScroll: true })
    else resume.current?.focus({ preventScroll: true })
  }, [running])
  useEffect(() => {
    const hide = () => {
      if (document.hidden) pause()
    }
    const escape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') pause()
    }
    document.addEventListener('visibilitychange', hide)
    window.addEventListener('keydown', escape)
    let raf = 0
    function tick(t: number) {
      if (canvas.current) {
        round.advance(t)
        paintBoard(canvas.current, round, t < flashUntil.current)
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(raf)
      document.removeEventListener('visibilitychange', hide)
      window.removeEventListener('keydown', escape)
      round.discard()
    }
  }, [round])
  function select() {
    const target = round.active
    const result = round.trigger()
    if (!result) return
    if (result === 'hit') {
      if (setup.sound) playNote(target, 0)
      if (practice) {
        endPractice()
        return
      }
      if (round.summary) {
        finish(round.summary)
        return
      }
      setSignal(notes[target] + ' played')
    } else {
      flashUntil.current = performance.now() + 260
      if (setup.sound) tone(145, 0.09, 'sine', 0.035)
      setSignal('Missed · try ' + notes[target] + ' again')
    }
    refresh((n) => n + 1)
  }
  function point(e: PointerEvent<HTMLCanvasElement>) {
    const rect = e.currentTarget.getBoundingClientRect()
    round.point(
      ((e.clientX - rect.left) * size.width) / rect.width,
      ((e.clientY - rect.top) * size.height) / rect.height,
    )
  }
  return (
    <section className="note-task" aria-label="Musical target task">
      <div className="task-top">
        <h1>{practice ? 'Practice' : condition === 'before' ? 'Before' : 'After'}</h1>
        <span className="task-count">{practice ? 'One note' : round.hits + ' of 6 played'}</span>
        <button className="secondary" onClick={pause} disabled={!running}>
          <CirclePause />
          Pause
        </button>
      </div>
      <div className="board-bg live-board">
        <div className="board-label">
          <strong aria-live="polite">Play {notes[round.active]}</strong>
          {!practice && (
            <div className="dots" aria-hidden="true">
              {sequence.map((n, i) => (
                <i key={n} className={i < round.hits ? 'filled' : i === round.hits ? 'current' : ''} />
              ))}
            </div>
          )}
          <span aria-label={setup.sound ? 'Sound on' : 'Sound off'}>
            {setup.sound ? <Volume2 /> : <VolumeX />}
          </span>
        </div>
        <canvas
          className={size.width === 680 ? 'wide' : 'compact'}
          width={size.width}
          height={size.height}
          tabIndex={running ? 0 : -1}
          ref={canvas}
          aria-label={'Note board. Play ' + notes[round.active] + '. ' + inputTip(setup.input)}
          onPointerMove={(e) => {
            if (!running) return
            if (
              (setup.input === 'Mouse or trackpad' && e.pointerType === 'mouse') ||
              contact.current === e.pointerId
            )
              point(e)
          }}
          onPointerDown={(e) => {
            if (!running || !e.isPrimary || e.button !== 0 || setup.input === 'Keyboard') return
            if (touch && e.pointerType !== 'mouse') {
              contact.current = e.pointerId
              e.currentTarget.setPointerCapture(e.pointerId)
              point(e)
            } else if (!touch && e.pointerType === 'mouse') {
              point(e)
              select()
            }
          }}
          onPointerUp={(e) => {
            if (e.pointerId !== contact.current) return
            contact.current = null
            point(e)
            select()
          }}
          onLostPointerCapture={() => {
            contact.current = null
          }}
          onPointerCancel={() => {
            contact.current = null
          }}
          onKeyDown={(e) => {
            if (setup.input !== 'Keyboard' || !running) return
            const key = e.key
            if (key === 'Enter') {
              e.preventDefault()
              if (!e.repeat) select()
              return
            }
            if (!key.startsWith('Arrow')) return
            e.preventDefault()
            const d = e.shiftKey ? 32 : 12
            round.point(
              round.aim.x + d * (+(key === 'ArrowRight') - +(key === 'ArrowLeft')),
              round.aim.y + d * (+(key === 'ArrowDown') - +(key === 'ArrowUp')),
            )
          }}
        />
        <div className="board-foot" aria-live="polite">
          <span
            className={(signal.startsWith('Missed') ? 'miss ' : '') + (touch ? 'touch-message' : '')}
          >
            {signal || 'Aim for the mint note'}
          </span>
          {touch && <span className="lift">Lift to play {notes[round.active]}</span>}
          {!practice && (
            <span>
              {round.errors} {round.errors === 1 ? 'miss' : 'misses'}
            </span>
          )}
        </div>
        {!running && (
          <div className="rest-cover">
            <CirclePause />
            <h2>{round.state === 'rest' ? 'Take a break' : 'Round paused'}</h2>
            <p>
              {round.state === 'rest'
                ? 'Three notes down. The cursor will restart in the center.'
                : 'Your place is saved.'}{' '}
              This time is excluded.
            </p>
            <button ref={resume} onClick={resumeRound} className="action">
              <Play />
              Resume
            </button>
          </div>
        )}
      </div>
      <div className="task-tip">
        <p>
          {inputTip(setup.input)} {setup.input === 'Keyboard' && 'Hold Shift for bigger steps.'}
        </p>
        {practice && (
          <button className="plain" onClick={endPractice}>
            <RotateCcw />
            Exit practice
          </button>
        )}
      </div>
    </section>
  )
}
