import { useLayoutEffect, useState } from 'react'
import { ArrowRight, Check, CirclePause, Crosshair, Music2, RotateCcw } from 'lucide-react'
import type { Controller } from './Controller'
import { notes, enableAudio } from '../engine/audio'
import { protocol as p, pitch, position, windows, type Segment } from './protocol'

function Rating({ value, set }: { value: number | null; set: (n: number | null) => void }) {
  return (
    <fieldset className="rec-rating">
      <legend>How fatigued do you feel right now?</legend>
      <p>Optional. Leave this blank to skip.</p>
      <div className="rec-scale">
        {Array.from({ length: 11 }, (_, n) => (
          <button key={n} aria-pressed={value === n} onClick={() => set(value === n ? null : n)}>
            {n}
          </button>
        ))}
      </div>
      <div className="rec-scale-caption">
        <span>0 · None</span>
        <span>10 · Extreme</span>
      </div>
    </fieldset>
  )
}

export function Brief({ c }: { c: Controller }) {
  const [fatigue, rate] = useState<number | null>(null)
  const s = c.session!
  const after = s.condition === 'after'
  const screen = s.screen
  const practice = s.source === 'Practice'
  const gesture = practice ? 'Press Space or tap the switch' : 'Gently activate the selected muscle'
  const name = after ? 'After' : 'Before'
  const weak = screen === 'calibrate' ? s.rejected.at(-1) : null
  const title =
    screen === 'brief'
      ? 'Follow the mint cues'
      : screen === 'musicIntro'
        ? 'Create a phrase'
        : screen === 'rate'
          ? 'Take a moment'
          : weak
            ? 'Try calibration again'
            : 'Calibrate your switch'
  const action =
    screen === 'brief'
      ? 'Start cues'
      : screen === 'musicIntro'
        ? 'Start music'
        : screen === 'rate'
          ? after
            ? 'See results'
            : 'Review calibration'
          : weak
            ? 'Retry calibration'
            : 'Start calibration'
  return (
    <div className="rec-center">
      <div className="rec-kicker">
        {screen === 'calibrate'
          ? 'Calibration · 10 seconds'
          : name + ' · ' + s.threshold.toFixed(1) + ' µV'}
      </div>
      <h1>{title}</h1>
      <section className="rec-paper rec-brief">
        {screen === 'brief' && (
          <>
            <p>
              {after
                ? 'The new threshold comes from your rest and activation levels. Repeat both tasks at the same pace.'
                : 'First use the fixed 40 µV threshold. A quiet switch is a valid result. Keep your effort comfortable, even if an action is missed.'}
            </p>
            <div className="rec-instructions">
              <div>
                <Crosshair />
                <b>Select</b>
                <span>{gesture} once, then release.</span>
              </div>
              <div>
                <CirclePause />
                <b>Rest</b>
                <span>Do nothing until the next cue.</span>
              </div>
            </div>
            <p>There are eight cues, each lasting 1.6 seconds. The two-second countdown is unscored.</p>
          </>
        )}
        {screen === 'musicIntro' && (
          <>
            <div className="rec-preview-pads">
              {p.pitches.map((note) => (
                <span key={note}>{notes[note]}</span>
              ))}
            </div>
            <p>
              {gesture} when a note lights up. Release between notes. Leave a step silent by doing
              nothing.
            </p>
            <p>
              Make any phrase you like. The scan passes through four notes four times, at 800 ms per
              note. The first click in a step records the note.
            </p>
          </>
        )}
        {screen === 'calibrate' && (
          <>
            {weak && (
              <div className="rec-warning" role="alert">
                The signal levels were too close. Rest {weak.restUv.toFixed(1)} µV · Active{' '}
                {weak.activeUv.toFixed(1)} µV.{' '}
                {practice
                  ? 'Keep the switch held during the activation phase.'
                  : 'Check your signal and rest before retrying. Do not strain.'}
              </div>
            )}
            <p>
              Keep the same channel and body position. You can rest as long as you need before starting.
            </p>
            <div className="rec-instructions">
              <div>
                <CirclePause />
                <b>Rest · 5 s</b>
                <span>Stay relaxed with the switch open.</span>
              </div>
              <div>
                <Crosshair />
                <b>Activate · 5 s</b>
                <span>
                  {practice
                    ? 'Hold Space or the switch until the countdown ends.'
                    : 'Hold a gentle, comfortable contraction and release at the end.'}
                </span>
              </div>
            </div>
            <p>The new threshold will be halfway between these levels. Stop if you feel discomfort.</p>
          </>
        )}
        {screen === 'rate' && (
          <p>
            {name} round complete. Rate how you feel now, then rest.{' '}
            {after ? 'The stream has stopped.' : 'Your first take is stored in this tab.'}
          </p>
        )}
        {(screen === 'brief' || screen === 'rate') && <Rating value={fatigue} set={rate} />}
        <button
          className="rec-primary"
          onClick={() => {
            if (c.sound) enableAudio()
            c.advance(fatigue)
          }}
        >
          {action} {weak ? <RotateCcw /> : <ArrowRight />}
        </button>
      </section>
    </div>
  )
}

function Targets({ segment: s }: { segment: Segment }) {
  const index = Math.floor(s.elapsed / p.targetMs)
  const select = p.targets[index]
  const count = s.pulses.filter((t) => t >= index * p.targetMs).length
  return (
    <>
      <div className="rec-task-count">
        Cue {index + 1} / {p.targets.length}
      </div>
      <div className={'rec-cue ' + (select ? 'go' : 'rest')} role="status" key={index}>
        {count > 0 ? <Check /> : select ? <Crosshair /> : <CirclePause />}
        <b>{select ? 'Select' : 'Rest'}</b>
        <span>{count > 0 ? count + ' detected' : select ? 'Once, then release' : 'Stay relaxed'}</span>
      </div>
      <progress
        key={'cue' + index}
        className="rec-countdown"
        max={p.targetMs}
        value={p.targetMs - (s.elapsed % p.targetMs)}
        aria-label="Time left for this cue"
      />
    </>
  )
}

function Music({ segment: s }: { segment: Segment }) {
  const slot = Math.floor(s.elapsed / p.slotMs)
  const recorded = new Set(s.pulses.map((t) => Math.floor(t / p.slotMs)))
  return (
    <>
      <div className="rec-task-count">
        Bar {1 + Math.floor(slot / 4)} / 4 · Step {slot + 1} / 16
      </div>
      <div className="rec-pads" aria-label="Scanned notes">
        {p.pitches.map((note, i) => (
          <span key={i} aria-current={i === slot % 4 ? 'step' : undefined}>
            {notes[note]}
            {i === slot % 4 && recorded.has(slot) && <Check />}
          </span>
        ))}
      </div>
      <ol className="rec-roll" aria-label="Recorded notes">
        {Array.from({ length: p.slots }, (_, i) => (
          <li
            key={i}
            className={recorded.has(i) ? 'filled' : ''}
            aria-current={i === slot ? 'step' : undefined}
          >
            {recorded.has(i) ? notes[pitch(i)] : '–'}
          </li>
        ))}
      </ol>
      <div className="rec-task-count">
        <Music2 size={16} />
        {recorded.size} notes recorded
      </div>
    </>
  )
}

function Calibrate({ segment: s }: { segment: Segment }) {
  const rest = s.elapsed < 5000
  return (
    <>
      <div className="rec-task-count">Calibration · {rest ? '1' : '2'} / 2</div>
      <div className={'rec-cue ' + (rest ? 'rest' : 'go')} role="status">
        <b>{rest ? 'Rest' : 'Activate'}</b>
        <span>{rest ? 'Keep relaxed' : 'Hold gently'}</span>
        <strong>{Math.ceil((5000 - (s.elapsed % 5000)) / 1000)} s</strong>
      </div>
      <progress
        className="rec-countdown"
        max={5000}
        value={5000 - (s.elapsed % 5000)}
        aria-label="Time left in calibration phase"
      />
    </>
  )
}

export function PracticeSwitch({ c }: { c: Controller }) {
  return (
    <button
      className="rec-primary rec-pulse"
      aria-pressed={c.held}
      onPointerDown={(e) => {
        if (e.button !== 0) return
        e.currentTarget.setPointerCapture(e.pointerId)
        c.press(true)
      }}
      onLostPointerCapture={() => c.press(false)}
      onPointerUp={() => c.press(false)}
      onPointerCancel={() => c.press(false)}
      onKeyDown={(e) => {
        if (e.key === 'Enter') c.press(true)
      }}
      onKeyUp={(e) => {
        if (e.key === 'Enter') c.press(false)
      }}
      onBlur={() => c.press(false)}
      onContextMenu={(e) => e.preventDefault()}
    >
      Practice switch · Space
    </button>
  )
}

export function TaskView({ c }: { c: Controller }) {
  const session = c.session!,
    s = session.active!
  const index = position(s.task, s.elapsed)
  useLayoutEffect(() => {
    c.markCue(index)
  }, [c, s, index])
  const title =
    s.task === 'targets'
      ? 'Target selection'
      : s.task === 'music'
        ? 'Music creation'
        : 'Switch calibration'
  const setup = s.elapsed < 0
  const practice = session.source === 'Practice'
  return (
    <div className="rec-task">
      <div className="rec-task-header">
        <h1>{title}</h1>
        <span className="rec-kicker">
          {session.source} · CH{c.settings.channel}
        </span>
      </div>
      <div className="rec-stage">
        <div className="rec-stage-head">
          <span>
            <i />
            Recording
          </span>
          <span>
            {s.condition === 'calibration'
              ? 'Calibration'
              : session.condition === 'after'
                ? 'After'
                : 'Before'}
          </span>
          <span>{Math.ceil((windows[s.task] - s.elapsed) / 1000)} s left</span>
        </div>
        <div className="rec-stage-content">
          {setup ? (
            <div className="rec-cue ready" role="status">
              <b>{Math.ceil(-s.elapsed / 1000)}</b>
              <span>Get ready</span>
            </div>
          ) : s.task === 'targets' ? (
            <Targets segment={s} />
          ) : s.task === 'music' ? (
            <Music segment={s} />
          ) : (
            <Calibrate segment={s} />
          )}
        </div>
        <div className="rec-stage-bottom">
          <span>
            RMS <b>{s.rms.toFixed(1)} µV</b>
          </span>
          {s.thresholdUv !== null && (
            <span>
              Threshold <b>{s.thresholdUv.toFixed(1)} µV</b>
            </span>
          )}
          <span>{practice ? 'Simulated' : c.hz + ' Hz'}</span>
        </div>
      </div>
      {practice ? (
        <PracticeSwitch c={c} />
      ) : (
        <p className="rec-board-hint">
          Only the selected muscle channel can trigger a click. Keep this tab visible.
        </p>
      )}
    </div>
  )
}
