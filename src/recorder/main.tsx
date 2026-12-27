import { useEffect, useLayoutEffect, useReducer, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { ArrowLeft, ArrowUpRight, Check, Download, X } from 'lucide-react'
import '@fontsource-variable/inter/index.css'
import '@fontsource-variable/jetbrains-mono/index.css'
import '../styles.css'
import { ResearchCredit } from '../ui/ResearchCredit'
import { Controller } from './Controller'
import { recorderSettings } from './Rehearsal'
import { Report } from './Report'
import { Setup } from './Setup'
import { Brief, TaskView } from './Tasks'
import { saveJson, type Review } from './files'
import './recorder.css'

const phases = ['Setup', 'Before', 'Calibration', 'After', 'Results']
function Recorder() {
  const [, redraw] = useReducer((n) => n + 1, 0)
  const [c] = useState(() => {
    const controller = new Controller(redraw)
    controller.settings = recorderSettings(location.search)
    return controller
  })
  const [review, view] = useState<Review>()
  const s = c.session
  const summary = s?.summary ?? review?.summary
  const active = !!s && !s.finished
  const step = summary
    ? 4
    : !s
      ? 0
      : s.screen === 'calibration' || s.screen === 'calibrate'
        ? 2
        : s.condition === 'after'
          ? 3
          : 1
  function reset() {
    c.clear()
    view(undefined)
  }
  useLayoutEffect(() => {
    if (location.hash === '#signal-check') {
      const panel = document.getElementById('signal-check')
      if (panel) {
        panel.focus({ preventScroll: true })
        panel.scrollIntoView({ block: 'center' })
        return
      }
    }
    window.scrollTo(0, 0)
    const title = document.querySelector('main h1')
    if (title instanceof HTMLElement) {
      title.tabIndex = -1
      title.focus({ preventScroll: true })
    }
  }, [s?.screen, review])
  useEffect(() => {
    const keyboard = (e: KeyboardEvent) => {
      if (
        e.code !== 'Space' ||
        !(c.session?.active || c.check) ||
        c.mode !== 'Practice' ||
        e.altKey ||
        e.metaKey ||
        e.ctrlKey
      )
        return
      if (
        e.target instanceof HTMLElement &&
        e.target.closest('button, input, summary, a, select') &&
        !e.target.closest('.rec-pulse')
      ) {
        if (e.type === 'keyup' && c.held) c.press(false)
        return
      }
      e.preventDefault()
      if (!e.repeat) c.press(e.type === 'keydown')
    }
    const release = () => {
      if (c.held) c.press(false)
    }
    const visibility = () => {
      if (document.hidden) c.hide()
    }
    const leave = () => {
      c.clear()
      view(undefined)
    }
    window.addEventListener('keydown', keyboard)
    window.addEventListener('keyup', keyboard)
    window.addEventListener('blur', release)
    window.addEventListener('pagehide', leave)
    document.addEventListener('visibilitychange', visibility)
    return () => {
      c.disconnect()
      window.removeEventListener('keydown', keyboard)
      window.removeEventListener('keyup', keyboard)
      window.removeEventListener('blur', release)
      window.removeEventListener('pagehide', leave)
      document.removeEventListener('visibilitychange', visibility)
    }
  }, [c])
  return (
    <div className="recorder">
      <header>
        <div className="rec-shell">
          <div className="rec-brand">
            <img src="../mark.svg" alt="" />
            Telepathy Studio
          </div>
          {active ? (
            <button className="rec-stop" onClick={reset}>
              <X />
              Stop &amp; clear
            </button>
          ) : summary || s ? (
            <button className="report-link" onClick={reset}>
              <ArrowLeft />
              Clear &amp; return
            </button>
          ) : (
            <div className="rec-nav">
              <a href="../case-study/#session">
                Case study <ArrowUpRight />
              </a>
              <a href="../">
                <ArrowLeft />
                Spring Lab
              </a>
            </div>
          )}
        </div>
      </header>
      <main className="rec-shell">
        <ol className="rec-steps" aria-label="Session progress">
          {phases.map((name, i) => (
            <li
              key={name}
              aria-current={i === step ? 'step' : undefined}
              className={i < step ? 'done' : ''}
            >
              <b>{i < step ? <Check /> : i + 1}</b>
              {name}
            </li>
          ))}
        </ol>
        {summary ? (
          <div className="rec-results">
            <div className="rec-kicker">
              Session report · {summary.source === 'Example' ? 'Simulated example' : summary.source}
            </div>
            <h1>Before and after calibration</h1>
            <div className="rec-paper">
              <Report summary={summary} session={s} segments={review?.segments} imported={!!review} />
            </div>
            <button className="report-link" onClick={reset}>
              <ArrowLeft />
              Clear &amp; return to setup
            </button>
          </div>
        ) : !s ? (
          <Setup
            c={c}
            review={(report) => {
              c.clear()
              view(report)
            }}
          />
        ) : s.screen === 'interrupted' ? (
          <div className="rec-center">
            <h1>Recording interrupted</h1>
            <div className="rec-paper rec-brief">
              <p role="alert">{s.reason}</p>
              <p>Recording stopped. No scores will be compared or combined with a new session.</p>
              {s.segments.length > 0 && (
                <button
                  className="report-link"
                  onClick={() => saveJson(s.recording(), s.source.toLowerCase() + '-incomplete')}
                >
                  <Download />
                  Save incomplete recording
                </button>
              )}
              <button className="rec-primary" onClick={reset}>
                Clear and start over
              </button>
            </div>
          </div>
        ) : s.active ? (
          <TaskView c={c} />
        ) : (
          <Brief key={s.screen} c={c} />
        )}
      </main>
      <footer className="rec-shell">
        <ResearchCredit />
        <span>Independent research prototype · For nonclinical use</span>
      </footer>
    </div>
  )
}
if (location.protocol !== 'http:' || location.host !== import.meta.env.PAGES_HOST) {
  createRoot(document.getElementById('root')!).render(<Recorder />)
}
