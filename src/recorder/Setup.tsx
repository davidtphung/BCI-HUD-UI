import { useState } from 'react'
import {
  Activity,
  ArrowRight,
  AudioLines,
  ChevronRight,
  HeartPulse,
  LockKeyhole,
  Radio,
  Target,
  Unplug,
} from 'lucide-react'
import { MacSetup } from '../ui/MacSetup'
import { packagedKit } from '../ui/packagedKit'
import { Monitor } from './Monitor'
import { SignalCheck } from './SignalCheck'
import type { Controller } from './Controller'
import { OpenReport } from './Report'
import type { Review } from './files'
import { example } from './practice'

export function Setup({ c, review }: { c: Controller; review: (s: Review) => void }) {
  const [agreed, consent] = useState(false)
  const practice = c.mode === 'Practice'
  const offline = c.connection === 'offline'
  return (
    <div className="rec-setup">
      <div className="rec-lead">
        <div className="rec-kicker">OpenBCI Ganglion · Session recorder</div>
        <h1>One switch. Two takes.</h1>
        <p>
          Try the same cues and compose a phrase before and after muscle calibration. Compare what
          registered and how each round felt.
        </p>
        <div className="rec-links">
          <a className="report-link" href="../live/">
            Ganglion Live · four voices <ChevronRight size={16} />
          </a>
          <a className="report-link" href="../channels/">
            Channel lab <ChevronRight size={16} />
          </a>
          <a className="report-link" href="../datasets/">
            Run simulated datasets <ChevronRight size={16} />
          </a>
          <button className="report-link" onClick={() => review({ summary: example() })}>
            Preview simulated results <ChevronRight size={16} />
          </button>
          <OpenReport load={review} />
        </div>
        <Monitor c={c} />
        <SignalCheck
          c={c}
          startPractice={() => {
            consent(false)
            c.setMode('Practice')
          }}
        />
        <div className="rec-summary">
          <div>
            <Target />
            <strong>Accuracy</strong>
            <span>8 timed cues</span>
          </div>
          <div>
            <HeartPulse />
            <strong>Fatigue</strong>
            <span>0–10 self-rating</span>
          </div>
          <div>
            <AudioLines />
            <strong>Music</strong>
            <span>16 steps</span>
          </div>
        </div>
      </div>
      <section className="rec-paper rec-options">
        <h2>Set up a session</h2>
        <div className="rec-switch" aria-label="Signal source" role="group">
          {(['Ganglion', 'Practice'] as const).map((mode) => (
            <button
              key={mode}
              aria-pressed={mode === c.mode}
              onClick={() => {
                if (c.mode !== mode) {
                  consent(false)
                  c.setMode(mode)
                }
              }}
            >
              {mode === 'Ganglion' ? <Radio /> : <Activity />}
              {mode}
            </button>
          ))}
        </div>
        {practice ? (
          <p>
            Use Space or an on-screen switch to generate a signal. Your report will be labeled Practice.
            No kit is needed.
          </p>
        ) : (
          <>
            <p>
              {packagedKit
                ? 'Keep the launcher running in USB or native mode. Use Practice to rehearse without a board.'
                : 'Start the BrainFlow bridge on the Mac paired with your board. If you use the Mac kit, continue in the local recorder it opens.'}
            </p>
            <a href="../kit/" className="rec-kit-link">
              Mac connection kit &amp; setup guide <ChevronRight size={16} />
            </a>
            <details className="kit rec-guide">
              <summary>Mac setup and safety</summary>
              <MacSetup recorder />
            </details>
            <button
              className="rec-connect"
              disabled={!window.isSecureContext}
              onClick={() => {
                if (offline) c.connect()
                else {
                  c.disconnect()
                  c.draw()
                }
              }}
            >
              {offline ? <Radio /> : <Unplug />}
              {offline
                ? 'Connect Ganglion'
                : c.connection === 'waiting'
                  ? 'Cancel connection'
                  : 'Disconnect'}
            </button>
            <div className="rec-status" role="status">
              {!window.isSecureContext
                ? 'Use HTTPS or localhost to connect.'
                : c.message ||
                  (offline
                    ? 'No board connected'
                    : c.connection === 'waiting'
                      ? 'Waiting for 200 consecutive samples…'
                      : c.flat
                        ? 'Flat channel. Check the leads or select another channel.'
                        : 'Connected · four channels · ' + c.hz + ' frames/s')}
            </div>
          </>
        )}
        <fieldset>
          <legend>Muscle channel</legend>
          <div className="rec-switch">
            {([1, 2, 3, 4] as const).map((n) => (
              <button
                key={n}
                aria-pressed={c.settings.channel === n}
                onClick={() => c.setSettings({ channel: n })}
              >
                CH{n}
              </button>
            ))}
          </div>
        </fieldset>
        <fieldset>
          <legend>Local power frequency</legend>
          <div className="rec-switch">
            {([50, 60] as const).map((hz) => (
              <button
                key={hz}
                aria-pressed={c.settings.notch === hz}
                onClick={() => c.setSettings({ notch: hz })}
              >
                {hz} Hz
              </button>
            ))}
          </div>
        </fieldset>
        <label className="rec-audio">
          Play notes during recording
          <input
            type="checkbox"
            checked={c.sound}
            onChange={(e) => {
              c.sound = e.target.checked
              c.draw()
            }}
          />
        </label>
        <div className="rec-consent">
          <strong>
            <LockKeyhole />
            Private to this tab
          </strong>
          <p>
            Only timed tasks and calibration are recorded. Four channels, selections and optional ratings
            stay here until you save or clear them. Stop if uncomfortable.
          </p>
          <label>
            <input type="checkbox" checked={agreed} onChange={(e) => consent(e.target.checked)} />I agree
            to this local recording.
          </label>
        </div>
        {c.ready && (
          <a className="rec-check-link" href="#signal-check">
            {c.check
              ? 'Return to signal check'
              : c.checkResult
                ? 'Review signal check'
                : 'Optional signal check'}{' '}
            <ChevronRight size={16} />
          </a>
        )}
        <button
          className="rec-primary"
          disabled={!agreed || !c.ready || !!c.check}
          onClick={() => c.create()}
        >
          Start {practice ? 'practice' : 'session'} <ArrowRight />
        </button>
      </section>
    </div>
  )
}
