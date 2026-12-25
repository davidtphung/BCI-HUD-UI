import { useLayoutEffect, useState, useEffect } from 'react'
import { createRoot } from 'react-dom/client'
import {
  ArrowRight,
  ArrowLeft,
  Check,
  X,
  Headphones,
  CirclePause,
  LockKeyhole,
  Play,
  MousePointer2,
} from 'lucide-react'
import { enableAudio } from '../engine/audio'
import { changes, type Change, type Feedback, type Setup } from '../engine/studyReport'
import type { RoundSummary } from '../engine/Usability'
import { NotePreview, NoteTask, inputTip } from './NoteTask'
import { StudyResults } from './StudyResults'
import { ResearchCredit } from './ResearchCredit'
import '@fontsource-variable/inter/index.css'
import '@fontsource-variable/jetbrains-mono/index.css'
import './usability.css'

type Page = 'setup' | 'ready' | 'practice' | 'before' | 'change' | 'after' | 'review' | 'results'
const stages = ['Set up', 'Before', 'Change', 'After', 'Results']
const stage: Record<Page, number> = {
  setup: 0,
  ready: 0,
  practice: 0,
  before: 1,
  change: 2,
  after: 3,
  review: 3,
  results: 4,
}

function Steps({ page }: { page: Page }) {
  return (
    <ol className="stages" aria-label="Session progress">
      {stages.map((name, i) => (
        <li
          key={name}
          aria-current={stage[page] === i ? 'step' : undefined}
          className={stage[page] > i ? 'finished' : ''}
        >
          <b>{stage[page] > i ? <Check /> : i + 1}</b>
          {name}
        </li>
      ))}
    </ol>
  )
}
function SignUp({ start }: { start: (options: Setup) => void }) {
  const [agreed, agree] = useState(false)
  const [setup, set] = useState<Setup>({
    mode: 'Self-test',
    input: matchMedia('(pointer: coarse)').matches ? 'Touch' : 'Mouse or trackpad',
    sound: true,
  })
  return (
    <div className="setup">
      <section className="setup-lead">
        <div className="eyebrow">Usability test &nbsp; / &nbsp; Simulator</div>
        <h1>
          Play six notes. <br />
          Change one thing.
        </h1>
        <p>
          Play a short melody twice. Between rounds, change the spring or the size of the notes. Compare
          timing, missed selections and how each round felt.
        </p>
        <NotePreview />
      </section>
      <section className="paper setup-form">
        <h2>Set up a session</h2>
        <fieldset>
          <legend>Who’s playing?</legend>
          <div className="segments">
            {(['Self-test', 'Volunteer'] as const).map((mode) => (
              <button
                key={mode}
                aria-pressed={mode === setup.mode}
                onClick={() => {
                  if (mode !== setup.mode) agree(false)
                  set({ ...setup, mode })
                }}
              >
                {mode}
              </button>
            ))}
          </div>
        </fieldset>
        <label className="field-label">
          Input for both rounds
          <select
            value={setup.input}
            onChange={(e) => set({ ...setup, input: e.target.value as Setup['input'] })}
          >
            <option>Mouse or trackpad</option>
            <option>Touch</option>
            <option>Keyboard</option>
          </select>
        </label>
        <label className="sound">
          <Headphones />
          Play sound with each note
          <input
            type="checkbox"
            checked={setup.sound}
            onChange={(e) => set({ ...setup, sound: e.target.checked })}
          />
        </label>
        <div className="privacy">
          <h3>
            <LockKeyhole />
            Private by default
          </h3>
          <p>
            Participation is optional. Stop at any time. Timing, attempts and optional feedback stay in
            this tab until cleared. No camera, board or personal details are needed.
          </p>
          <label className="check">
            <input type="checkbox" checked={agreed} onChange={(e) => agree(e.target.checked)} />
            {setup.mode === 'Self-test'
              ? 'I agree to try the task and see my results.'
              : 'The volunteer understands the task and agrees to participate. They can stop or skip feedback.'}
          </label>
        </div>
        <button className="action" disabled={!agreed} onClick={() => start(setup)}>
          Continue <ArrowRight />
        </button>
      </section>
    </div>
  )
}
const blank = (): Feedback => ({ ease: null, recovery: null, note: '' })
function Debrief({
  metrics,
  save,
}: {
  metrics: RoundSummary
  save: (feedback: Feedback, change: Change) => void
}) {
  const before = metrics.condition === 'before'
  const [answers, set] = useState<Feedback>(blank)
  const [change, choose] = useState<Change>('damping')
  return (
    <div className="debrief">
      <div className="debrief-title">
        <div className="eyebrow">{before ? 'Before' : 'After'} &nbsp; / &nbsp; 6 notes played</div>
        <h1>{before ? 'How was the first round?' : 'How did that feel?'}</h1>
        <p>
          All questions are optional. Skip any you like. Keep names and health details out of the notes.
        </p>
      </div>
      <section className="paper questions">
        <fieldset>
          <legend>How easy was it to select the notes?</legend>
          <div className="segments scale">
            {[1, 2, 3, 4, 5].map((ease) => (
              <button
                key={ease}
                aria-pressed={answers.ease === ease}
                onClick={() => set({ ...answers, ease: answers.ease === ease ? null : ease })}
              >
                {ease}
              </button>
            ))}
          </div>
          <div className="scale-labels">
            <span>1 · Very hard</span>
            <span>5 · Very easy</span>
          </div>
        </fieldset>
        <label className="field-label">
          How did you resume after the break?
          <select
            value={answers.recovery ?? ''}
            onChange={(e) =>
              set({ ...answers, recovery: (e.target.value as Feedback['recovery']) || null })
            }
          >
            <option value="">Skip</option>
            <option>Without help</option>
            <option>With help</option>
            <option>Unsure</option>
          </select>
        </label>
        <label className="field-label">
          {before ? 'What told you a note had played?' : 'What, if anything, felt different?'}
          <textarea
            rows={3}
            maxLength={420}
            autoComplete="off"
            placeholder="Optional observation"
            value={answers.note}
            onChange={(e) => set({ ...answers, note: e.target.value })}
          />
        </label>
      </section>
      <section className="paper design-change">
        {before ? (
          <>
            <h2>Change one setting</h2>
            <p>Use the same input, screen and six notes. Choose one adjustment to try.</p>
            <fieldset>
              <legend className="sr-only">Adjustment</legend>
              {(['damping', 'size'] as const).map((key) => (
                <label className="choice" key={key}>
                  <input
                    type="radio"
                    name="change"
                    value={key}
                    checked={key === change}
                    onChange={() => choose(key)}
                  />
                  <span>
                    <strong>{changes[key].name}</strong>
                    <b>{changes[key].setting}</b>
                    <small>{changes[key].reason}</small>
                  </span>
                </label>
              ))}
            </fieldset>
          </>
        ) : (
          <>
            <h2>Both rounds complete</h2>
            <p>
              You played the same six notes twice. The comparison includes every attempt, even when you
              tried again.
            </p>
            <p>
              Look for a tradeoff between speed, accuracy and effort. You can review the results before
              deciding whether to save them.
            </p>
          </>
        )}
        <button
          className="action"
          onClick={() => save({ ...answers, note: answers.note.trim() }, change)}
        >
          {before ? 'Start retest' : 'See results'} <ArrowRight />
        </button>
      </section>
    </div>
  )
}

function Session({ clear }: { clear: () => void }) {
  const [page, go] = useState<Page>('setup')
  const [setup, configure] = useState<Setup>()
  const [practiced, practice] = useState(false)
  const [before, setBefore] = useState<RoundSummary>()
  const [after, setAfter] = useState<RoundSummary>()
  const [first, setFirst] = useState<Feedback>(blank)
  const [last, setLast] = useState<Feedback>(blank)
  const [change, choose] = useState<Change>('damping')
  const [size, setSize] = useState({ width: 680, height: 430 })
  const task = page === 'practice' || page === 'before' || page === 'after'
  const active = page !== 'setup' && page !== 'results'
  useLayoutEffect(() => {
    window.scrollTo(0, 0)
    if (!task) {
      const title = document.querySelector('h1')
      if (title) {
        title.tabIndex = -1
        title.focus({ preventScroll: true })
      }
    }
  }, [page, task])
  useEffect(() => {
    // Clear any in-memory answers when restoring a previously left page.
    const reset = (e: PageTransitionEvent) => {
      if (e.persisted) clear()
    }
    window.addEventListener('pageshow', reset)
    return () => window.removeEventListener('pageshow', reset)
  }, [clear])
  function begin(next: 'practice' | 'before' | 'after') {
    if (setup?.sound) enableAudio()
    if (next !== 'after')
      setSize(innerWidth < 620 ? { width: 344, height: 340 } : { width: 680, height: 430 })
    if (next === 'practice') practice(true)
    go(next)
  }
  return (
    <div className={'study-page' + (task ? ' playing' : '')}>
      <header>
        <div className="container">
          <div className="wordmark">
            <img src="../mark.svg" alt="" />
            Telepathy Studio
          </div>
          {active ? (
            <button className="plain stop" onClick={clear}>
              <X />
              Stop &amp; clear
            </button>
          ) : (
            <a href="../">
              <ArrowLeft />
              Spring Lab
            </a>
          )}
        </div>
      </header>
      <main className="container">
        <Steps page={page} />
        {page === 'setup' && (
          <SignUp
            start={(s) => {
              configure(s)
              go('ready')
            }}
          />
        )}
        {setup && page === 'ready' && (
          <div className="setup ready">
            <section className="setup-lead">
              <div className="eyebrow">Before &nbsp; / &nbsp; {setup.input}</div>
              <h1>Follow the mint note</h1>
              <p>{inputTip(setup.input)}</p>
              <NotePreview />
            </section>
            <section className="paper">
              <h2>At your own pace</h2>
              <p>
                <MousePointer2 />
                The white dot follows your input on a spring. If you miss, retry the same note. There’s
                no time limit.
              </p>
              <p>
                <CirclePause />
                After three notes the cursor will park. Choose Resume when ready. Break time and pauses
                are excluded.
              </p>
              <p>Practice one note first if you like. Timing begins when you select Start baseline.</p>
              {practiced && (
                <strong className="practice-note">Practice is excluded from your results.</strong>
              )}
              <button className="secondary" onClick={() => begin('practice')}>
                Practice one note
              </button>
              <button className="action" onClick={() => begin('before')}>
                <Play />
                Start baseline
              </button>
            </section>
          </div>
        )}
        {setup && task && (
          <NoteTask
            key={page}
            size={size}
            setup={setup}
            practice={page === 'practice'}
            condition={page === 'after' ? change : 'before'}
            endPractice={() => go('ready')}
            finish={(metrics) => {
              if (page === 'before') {
                setBefore(metrics)
                go('change')
              } else {
                setAfter(metrics)
                go('review')
              }
            }}
          />
        )}
        {page === 'change' && before && (
          <Debrief
            metrics={before}
            save={(feedback, selected) => {
              setFirst(feedback)
              choose(selected)
              begin('after')
            }}
          />
        )}
        {page === 'review' && after && (
          <Debrief
            metrics={after}
            save={(feedback) => {
              setLast(feedback)
              go('results')
            }}
          />
        )}
        {page === 'results' && setup && before && after && (
          <StudyResults
            clear={clear}
            study={{
              before: { metrics: before, feedback: first },
              after: { metrics: after, feedback: last },
              board: size,
              practiced,
              setup,
            }}
          />
        )}
      </main>
      {!task && (
        <footer className="container">
          <ResearchCredit />
          <span>Independent concept · No clinical use</span>
        </footer>
      )}
    </div>
  )
}
function App() {
  const [id, reset] = useState(0)
  return <Session key={id} clear={() => reset((n) => n + 1)} />
}
if (location.protocol !== 'http:' || location.host !== import.meta.env.PAGES_HOST) {
  createRoot(document.getElementById('root')!).render(<App />)
}
