import { useEffect, useMemo, useRef, useState } from 'react'
import { Check, Download, Music2, Trash2, Waves } from 'lucide-react'
import { CopyCommand } from '../kit/Terminal'
import { midiFile, renderWav } from './audio'
import { drawTake, timer } from './scope'
import { indices, keys, noteName } from './instrument'
import { filename, playedNotes, type Take } from './take'
import type { LiveSession } from './Session'

export const describeMask = (mask: number, key = false) =>
  indices
    .filter((i) => mask & (1 << i))
    .map((i) => (key ? keys[i] : 'CH' + (i + 1)))
    .join(' + ')
function save(file: Blob, name: string) {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(file)
  a.download = name
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 10000)
}

function Audition({ take }: { take: Take }) {
  const [busy, setBusy] = useState(false)
  const [file, setFile] = useState<Blob>()
  const [error, fail] = useState(false)
  const audio = useRef<HTMLAudioElement>(null)
  useEffect(() => {
    if (!file || !audio.current) return
    const url = URL.createObjectURL(file)
    audio.current.src = url
    audio.current.volume = 0.4
    return () => URL.revokeObjectURL(url)
  }, [file])
  return (
    <>
      {file && <audio ref={audio} aria-label="Rendered performance" controls />}
      <button
        disabled={busy}
        onClick={async () => {
          if (file) {
            save(file, filename(take) + '.wav')
            return
          }
          setBusy(true)
          fail(false)
          try {
            setFile(await renderWav(take))
          } catch {
            fail(true)
          } finally {
            setBusy(false)
          }
        }}
      >
        {file ? <Download /> : <Waves />}
        {busy ? 'Rendering…' : file ? 'Save WAV' : 'Preview WAV'}
      </button>
      <button onClick={() => save(midiFile(take), filename(take) + '.mid')}>
        <Music2 />
        Save MIDI
      </button>
      {error && <small role="alert">Audio rendering failed. Save MIDI or try a shorter take.</small>}
    </>
  )
}

function TrialReview({ take, onEdit }: { take: Take; onEdit: () => void }) {
  const active = take.cues.filter((c) => c.target_mask !== 0)
  if (!active.length) return null
  return (
    <details className="trial-review">
      <summary>
        Review training cues · {active.length - take.excluded_trials.length} of {active.length} included
      </summary>
      <p>
        Uncheck any cue you missed or performed differently. This excludes the gesture and its preceding
        rest from training. All raw rows stay in the file. The percentage shows when the detected notes
        matched the cue during the final second.
      </p>
      <div>
        {active.map((c) => {
          const start = Math.max(c.start, c.end - 200)
          const match = take.samples.slice(start, c.end).filter((s) => s.voices === c.target_mask).length
          const included = !take.excluded_trials.includes(c.trial)
          return (
            <label key={c.trial}>
              <input
                type="checkbox"
                checked={included}
                onChange={() => {
                  take.excluded_trials = included
                    ? [...take.excluded_trials, c.trial]
                    : take.excluded_trials.filter((n) => n !== c.trial)
                  onEdit()
                }}
              />
              {c.trial}. {describeMask(c.target_mask)}
              <span>{Math.round((match * 100) / (c.end - start))}%</span>
            </label>
          )
        })}
      </div>
    </details>
  )
}

export function Review({ session: s, take }: { session: LiveSession; take: Take }) {
  const ref = useRef<HTMLCanvasElement>(null)
  const [confirm, ask] = useState(false)
  const notes = useMemo(() => playedNotes(take), [take])
  const guided = take.mode !== 'free'
  const practice = take.source === 'Practice'
  const trainable = guided && take.status === 'complete'
  const command =
    'bash Train.command ' +
    (practice ? '--practice ' : '') +
    (trainable ? '' : '--prepare-only ') +
    '"' +
    '$HOME/Downloads/' +
    filename(take) +
    '.json"'
  useEffect(() => {
    const canvas = ref.current!
    const observer = new ResizeObserver(() => drawTake(take, canvas))
    observer.observe(canvas)
    return () => observer.disconnect()
  }, [take])
  return (
    <section className="review panel" aria-label="Recording review">
      <div className="review-top">
        <div>
          <div className="eyebrow">
            {practice
              ? take.scripted
                ? 'Generated example'
                : 'Practice'
              : 'Ganglion · board ' + take.board_id}{' '}
            / {take.status}
          </div>
          <h2>
            {timer(take.samples.length, true)} · {notes.length} {notes.length === 1 ? 'note' : 'notes'}
          </h2>
          <p>{take.samples.length.toLocaleString('en-US')} samples per channel · raw µV · 200 Hz</p>
        </div>
        <div className="review-actions">
          <button
            className="primary"
            onClick={() => {
              save(
                new Blob([JSON.stringify(take)], { type: 'application/json' }),
                filename(take) + '.json',
              )
              s.saved = true
              s.render()
            }}
          >
            {s.saved ? <Check /> : <Download />}Save signals · JSON
          </button>
          {notes.length > 0 && <Audition take={take} />}
        </div>
      </div>
      <div className="take-preview">
        <div>
          {take.settings.map((v, i) => (
            <b key={i}>{noteName(v.midi)}</b>
          ))}
        </div>
        <canvas ref={ref} aria-label="Four tracks of detected notes in this take" />
      </div>
      {take.status !== 'complete' && (
        <p className="warning">
          {take.reason} The captured samples can be saved for inspection. Record a complete guided take
          for training.
        </p>
      )}
      {!notes.length && <p>No notes crossed the gates. The four raw channels are still available.</p>}
      {guided && (
        <TrialReview
          take={take}
          onEdit={() => {
            s.saved = false
            s.render()
          }}
        />
      )}
      <details className="training-command" open={s.saved || undefined}>
        <summary>{trainable ? 'Train on this take' : 'Prepare this take for PyTorch'}</summary>
        <p>
          In the extracted Mac kit folder, run this after saving JSON to Downloads. Adjust the path if
          your browser renamed the file.{' '}
          {trainable
            ? 'The last round is reserved for evaluation.'
            : 'This command creates raw arrays only. Choose a guided recording for labels.'}
        </p>
        <div className="command">
          <code>{command}</code>
          <CopyCommand value={command} label="Copy take command" />
        </div>
        {practice && <p>This is generated practice data. Keep it separate from hardware sessions.</p>}
      </details>
      <div className="discard">
        <small>
          {s.saved
            ? 'Check your Downloads before clearing this take.'
            : 'Only in this tab. Save JSON before clearing or closing.'}
        </small>
        {confirm && <button onClick={() => ask(false)}>Keep take</button>}
        <button onClick={() => (confirm ? s.clear() : ask(true))}>
          <Trash2 />
          {confirm ? 'Confirm clear' : 'Clear take'}
        </button>
      </div>
    </section>
  )
}
