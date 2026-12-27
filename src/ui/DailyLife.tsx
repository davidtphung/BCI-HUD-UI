import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { Play, Square, Undo2, Trash2, Disc, Music2 } from 'lucide-react'
import { Player } from './Player'
import { renderLoop } from '../engine/wave'
import { readPhrase } from '../engine/phrase'
import { notes, playNote, enableAudio, tone } from '../engine/audio'
import type { Frame } from '../adapters/SignalAdapter'
export const scenes = ['Music maker', 'Desktop', 'Text entry', 'Smart home', 'Quick phrases', 'Joystick']
export type Access = {
  notesOnly: boolean
  scan: boolean
  dwell: boolean
  speed: number
  locked: boolean
  teleport: boolean
}
function Music({ locked }: { locked: boolean }) {
  const [listening, listen] = useState(false)
  const [imported] = useState(() => readPhrase(location.hash))
  const [steps, setSteps] = useState<number[]>(() => imported ?? Array(8).fill(-1)),
    [previous, save] = useState<number[]>()
  const [playing, play] = useState(false),
    [voice, V] = useState(0),
    [bpm, B] = useState(90)
  const [beat, T] = useState(-1),
    [record, R] = useState(false),
    [cursor, C] = useState(() => Math.max(0, steps.indexOf(-1)))
  useEffect(() => {
    if (imported) history.replaceState(history.state, '', '#music')
  }, [imported])
  const live = useRef({ steps, voice })
  live.current = { steps, voice }
  useEffect(() => {
    if (!playing || locked) {
      T(-1)
      return
    }
    let i = 0
    const tick = () => {
      const { steps, voice } = live.current
      T(i)
      if (steps[i] >= 0) playNote(steps[i], voice)
      i = (i + 1) % 8
    }
    tick()
    const id = setInterval(tick, 30000 / bpm)
    return () => clearInterval(id)
  }, [playing, bpm, locked])
  const set = (next: number[]) => {
    save(steps)
    setSteps(next)
  }
  const note = (i: number) => {
    playNote(i, voice)
    if (record) {
      set(steps.map((n, j) => (j === cursor ? i : n)))
      C((cursor + 1) % 8)
    }
  }
  return (
    <>
      <div className="flex items-center gap-2 flex-wrap">
        <Music2 size={19} />
        <b>Sound studio</b>
        <a className="live-entry" href="./live/">
          Play four channels <span aria-hidden="true">↗</span>
        </a>
        <button
          onClick={() => {
            play(false)
            listen(!listening)
          }}
        >
          {listening ? 'Create music' : 'Listen to songs'}
        </button>
        {!listening && (
          <>
            <button title="Change instrument" onClick={() => V((voice + 1) % 3)}>
              {['Glass', 'Pluck', 'Warm chord'][voice]} ⇄
            </button>
            <button onClick={() => B(bpm >= 160 ? 60 : bpm + 10)}>{bpm} BPM</button>
          </>
        )}
      </div>
      {listening ? (
        <Player locked={locked} />
      ) : (
        <>
          <p>
            {imported && steps === imported
              ? 'Your switch demo notes are ready. Play the loop or save a WAV. Select a step and then a pad to edit it.'
              : 'Play a pad to hear a note. Turn on Record to fill the eight steps, then play your loop.'}
          </p>
          <div className="pads">
            {notes.map((n, i) => (
              <button style={{ '--h': 245 - i * 12 } as CSSProperties} key={n} onClick={() => note(i)}>
                {n}
              </button>
            ))}
          </div>
          <div className="steps">
            {steps.map((v, i) => (
              <button
                key={i}
                className={beat === i ? 'lit' : record && cursor === i ? 'armed' : ''}
                aria-label={'Step ' + (i + 1) + ' ' + (notes[v] ?? 'rest')}
                onClick={() => {
                  C(i)
                  R(true)
                  if (v >= 0) playNote(v, voice)
                }}
              >
                <small>0{i + 1}</small>
                {notes[v] ?? '—'}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              className="lit"
              onClick={() => {
                enableAudio()
                play(!playing)
              }}
            >
              {playing ? <Square /> : <Play />}
              {playing ? 'Stop' : 'Play loop'}
            </button>
            <button aria-pressed={record} className={record ? 'armed' : ''} onClick={() => R(!record)}>
              <Disc />
              {record ? 'Recording' : 'Record'}
            </button>
            <button
              disabled={!previous}
              onClick={() => {
                if (previous) setSteps(previous)
                save(undefined)
                C((cursor + 7) % 8)
              }}
            >
              <Undo2 />
              Undo
            </button>
            <button
              onClick={() => {
                set(Array(8).fill(-1))
                C(0)
                play(false)
              }}
            >
              <Trash2 />
              Clear
            </button>
            <button
              disabled={steps.every((n) => n < 0)}
              onClick={() => void renderLoop(steps, bpm, voice)}
            >
              Save WAV
            </button>
          </div>
        </>
      )}
    </>
  )
}
function Desktop() {
  const [doc, D] = useState('A little more time, please.'),
    [last, L] = useState(doc),
    [clip, B] = useState('')
  const [app, A] = useState(false),
    [wheel, W] = useState(false),
    [msg, M] = useState('Select a command'),
    [scroll, S] = useState(0)
  function act(a: string) {
    if (a === 'Copy') B(doc)
    if (a === 'Paste' || a === 'Dictate') {
      L(doc)
      D(doc + ' ' + (a === 'Paste' ? clip : 'I am ready.'))
    }
    if (a === 'Undo') D(last)
    if (a === 'Switch') A(!app)
    M(a === 'Copy' ? 'Copied to simulated clipboard' : a === 'Dictate' ? 'Sample dictation inserted' : a)
    W(false)
  }
  return (
    <>
      <b>{app ? 'Inbox' : 'Notes'} · Simulated desktop</b>
      <div className="mock">
        {app ? ['Check-in at 2', 'Message from Jo', 'Music club'][scroll] : doc}
      </div>
      <div className="flex gap-2 flex-wrap">
        <button onClick={() => W(!wheel)}>Command wheel</button>
        <button onClick={() => A(!app)}>Switch app</button>
        <button
          onClick={() => {
            A(true)
            S((scroll + 1) % 3)
          }}
        >
          Scroll inbox
        </button>
        <button onClick={() => act('Undo')}>Undo</button>
      </div>
      <p>{msg}</p>
      {wheel && (
        <div className="wheel">
          {['Copy', 'Paste', 'Dictate', 'Switch', 'Undo', 'Cancel'].map((v, i) => (
            <button
              key={v}
              style={{
                left: 50 + (i < 5 ? 36 * Math.sin(i * 1.257) : 0) + '%',
                top: 50 - (i < 5 ? 36 * Math.cos(i * 1.257) : 0) + '%',
              }}
              onClick={() => act(v)}
            >
              {v}
            </button>
          ))}
        </div>
      )}
    </>
  )
}
function TextEntry() {
  const [text, T] = useState(''),
    [modern, A] = useState(true),
    [begin, B] = useState(0),
    [errors, E] = useState(0)
  const goal = 'PLAY MUSIC'
  function put(c: string) {
    if (!begin) B(Date.now())
    if (c === '⌫') T(text.slice(0, -1))
    else {
      if (!goal.startsWith(text + c)) E(errors + 1)
      T(text + c)
    }
  }
  return (
    <>
      <b>Type “PLAY MUSIC”</b>
      <button
        onClick={() => {
          A(!modern)
          T('')
          E(0)
          B(0)
        }}
      >
        {modern ? '2026 · Predictive' : '1988 · Speller'} ⇄
      </button>
      <div>
        {text || '_'} ·{' '}
        {begin ? Math.round((text.length * 60000) / Math.max(1000, Date.now() - begin)) : 0} chars/min ·{' '}
        {Math.round((errors / Math.max(1, errors + text.length)) * 100)}% errors
      </div>
      <div className="flex gap-1 flex-wrap">
        {[...'ABCDEFGHIJKLMNOPQRSTUVWXYZ', ' ', '⌫'].map((c) => (
          <button key={c} onClick={() => put(c)}>
            {c === ' ' ? 'Space' : c}
          </button>
        ))}
      </div>
      {modern && goal.startsWith(text) && text !== goal && (
        <button onClick={() => put(goal.slice(text.length))}>Complete “{goal}”</button>
      )}
    </>
  )
}
function Home() {
  const [light, L] = useState(true),
    [volume, V] = useState(3),
    [playing, P] = useState(false)
  useEffect(() => {
    if (!playing) return
    let i = 0
    const id = setInterval(
      () => tone([330, 392, 523, 440][i++ % 4], 0.6, 'sine', 0.01 * volume + 0.0001),
      420,
    )
    return () => clearInterval(id)
  }, [playing, volume])
  return (
    <>
      <h2 style={{ color: light ? '#f7d7ad' : '#8990a9' }}>
        Living room · {light ? 'Light on' : 'Dark'}
      </h2>
      <button onClick={() => L(!light)}>Toggle light</button>
      <button
        onClick={() => {
          enableAudio()
          P(!playing)
        }}
      >
        {playing ? 'Pause' : 'Play music'}
      </button>
      <div className="flex gap-3 items-center">
        <button onClick={() => V(Math.max(0, volume - 1))}>−</button>Volume {volume}
        <button onClick={() => V(Math.min(10, volume + 1))}>+</button>
      </div>
    </>
  )
}
function Phrases({ frame }: { frame: () => Frame }) {
  const [message, M] = useState(''),
    [pending, P] = useState('')
  const pick = (s: string) => {
    if (frame().confidence < 0.75 && pending !== s) P(s)
    else {
      M(s)
      P('')
    }
  }
  return (
    <>
      <h2 aria-live="polite">{pending ? 'Confirm “' + pending + '”' : message || 'Choose a phrase'}</h2>
      {['Yes', 'No', 'Please wait', 'I need help', 'I need a break'].map((v) => (
        <button key={v} onClick={() => pick(v)}>
          {v}
        </button>
      ))}
      <button
        onClick={() => {
          P('')
          M('')
        }}
      >
        Clear
      </button>
    </>
  )
}
function Joystick({ frame, locked }: { frame: () => Frame; locked: boolean }) {
  const [dir, D] = useState(0),
    [pos, P] = useState({ x: 50, y: 50 }),
    [moving, M] = useState(false)
  const until = useRef(0)
  useEffect(() => {
    const id = setInterval(() => {
      const f = frame(),
        ok =
          !locked &&
          !document.hidden &&
          !f.packet_dropped &&
          f.confidence > 0.55 &&
          ((f.source === 'Ganglion' && f.intent_energy > 0.6) ||
            (f.source === 'Simulator' && performance.now() < until.current))
      M(ok)
      if (ok)
        P((p) => ({
          x: Math.max(3, Math.min(97, p.x + Math.sin((dir * Math.PI) / 2) * 2)),
          y: Math.max(6, Math.min(94, p.y - Math.cos((dir * Math.PI) / 2) * 2)),
        }))
    }, 50)
    return () => clearInterval(id)
  }, [frame, dir, locked])
  return (
    <>
      <b>Virtual joystick · {moving ? 'Moving' : 'Safe stop'}</b>
      <div className="track">
        <span style={{ left: pos.x + '%', top: pos.y + '%' }}>◆</span>
      </div>
      <div className="flex gap-2 flex-wrap">
        {['↑', '→', '↓', '←'].map((v, i) => (
          <button key={v} className={dir === i ? 'lit' : ''} onClick={() => D(i)}>
            {v}
          </button>
        ))}
        <button
          onClick={() => {
            until.current = performance.now() + 450
          }}
        >
          Simulate burst
        </button>
      </div>
      <p>Choose direction. A calibrated muscle contraction drives the marker. No hardware actuation.</p>
    </>
  )
}
export function DailyLife({
  pinch = false,
  scene,
  access,
  frame,
}: {
  scene: number
  pinch?: boolean
  access: Access
  frame: () => Frame
}) {
  const ref = useRef<HTMLDivElement>(null)
  const [, redraw] = useState(0)
  useEffect(() => {
    const el = ref.current!
    let i = 0,
      hover: HTMLElement | undefined,
      timer = 0
    const items = () =>
      Array.from(
        (
          (access.notesOnly && scene === 0 ? el.querySelector('.pads') : null) ??
          el.querySelector('.wheel') ??
          el
        ).querySelectorAll<HTMLButtonElement>('button:not(:disabled)'),
      )
    const stale = (f: Frame) =>
      (f.source === 'Webcam' && f.packet_dropped) ||
      (f.source === 'Ganglion' &&
        ((f.packet_dropped && f.latencyMs >= 75) || performance.now() - f.t_ms >= 75))
    const focus = (b?: HTMLElement) => {
      if (b === hover) return
      hover?.classList.remove('scan')
      hover = b
      clearTimeout(timer)
      b?.classList.add('scan')
      if (b && !pinch && access.dwell && !access.scan) {
        // Recheck at activation. The bridge can disconnect or go quiet
        // between the last aim update and this timer.
        const source = frame().source
        timer = window.setTimeout(() => {
          const f = frame()
          if (!document.hidden && !access.locked && f.source === source && !stale(f) && el.contains(b))
            b.click()
        }, access.speed)
      }
    }
    const scan = window.setInterval(() => {
      if (access.scan && !access.locked) {
        const a = items()
        focus(a[i++ % a.length])
      }
    }, access.speed)
    const aim = window.setInterval(() => {
      const f = frame()
      if (
        access.scan ||
        access.locked ||
        f.source === 'Simulator' ||
        f.source === 'Synthetic' ||
        f.source === 'Unknown'
      )
        return
      if (stale(f)) {
        focus()
        return
      }
      const r = el.getBoundingClientRect()
      focus(
        (document
          .elementFromPoint(r.x + r.width * f.x, r.y + r.height * f.y)
          ?.closest('button') as HTMLButtonElement) ?? undefined,
      )
      if (hover && !el.contains(hover)) focus()
    }, 50)
    const over = (e: PointerEvent) => {
      if (access.scan || access.locked) return
      const b = (e.target as Element).closest('button')
      if (b || !access.teleport) {
        focus(b ?? undefined)
        return
      }
      const dist = (b: HTMLButtonElement) => {
        const r = b.getBoundingClientRect()
        return Math.hypot(e.clientX - r.x - r.width / 2, e.clientY - r.y - r.height / 2)
      }
      focus(items().sort((a, b) => dist(a) - dist(b))[0])
    }
    const leave = () => {
      if (!access.scan) focus()
    }
    const activate = () => {
      if (!access.locked && hover && el.contains(hover)) hover.click()
    }
    const tap = (e: MouseEvent) => {
      if (!access.scan && access.teleport && !(e.target as Element).closest('button,select,label,input'))
        activate()
    }
    el.addEventListener('pointermove', over)
    el.addEventListener('pointerleave', leave)
    el.addEventListener('click', tap)
    window.addEventListener('studio-switch', activate)
    return () => {
      clearInterval(aim)
      clearInterval(scan)
      focus()
      clearTimeout(timer)
      el.removeEventListener('pointermove', over)
      el.removeEventListener('pointerleave', leave)
      el.removeEventListener('click', tap)
      window.removeEventListener('studio-switch', activate)
    }
  }, [
    scene,
    pinch,
    access.notesOnly,
    access.scan,
    access.speed,
    access.dwell,
    access.locked,
    access.teleport,
    frame,
  ])
  return (
    <div className="daily" ref={ref} inert={access.locked}>
      {scene === 0 && access.scan && (
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={access.notesOnly}
            onChange={(e) => {
              access.notesOnly = e.target.checked
              redraw((n) => n + 1)
            }}
          />
          Scan note pads only
        </label>
      )}
      {
        [
          <Music locked={access.locked} />,
          <Desktop />,
          <TextEntry />,
          <Home />,
          <Phrases frame={frame} />,
          <Joystick frame={frame} locked={access.locked} />,
        ][scene]
      }
    </div>
  )
}
