import { useLayoutEffect, useRef } from 'react'
import { ArrowRight, Check, RotateCcw, Waves, X } from 'lucide-react'
import type { Controller } from './Controller'
import { phases, type CheckResult } from './Rehearsal'
import { ChannelTable } from './ChannelTable'
import { PracticeSwitch } from './Tasks'
import { protocol } from './protocol'
import './signal-check.css'

const titles = {
  weak: 'No clear increase',
  held: 'Signal stayed elevated',
  released: 'Rise and release detected',
}

function describeChannels(result: CheckResult, selected: number) {
  const others = result.channels.flatMap((reading, i) =>
    i + 1 !== selected && reading.outcome === 'released' ? ['CH' + (i + 1)] : [],
  )
  if (others.length) {
    const observed = result.outcome === 'released' ? ['CH' + selected, ...others] : others
    return (
      observed.join(', ') +
      ' showed a rise and release. CH' +
      selected +
      ' stays selected. Check for movement or crossed leads before recording.'
    )
  }
  if (result.outcome === 'released')
    return (
      'Only CH' +
      selected +
      ' showed a rise and release. Verify it matches the pair you intended to use.'
    )
  return 'No input showed a clear rise and release. Check your leads in OpenBCI GUI, then try again when comfortable.'
}

function feedback({ outcome, levels }: CheckResult, practice: boolean) {
  if (outcome === 'weak')
    return practice
      ? 'Wait for Hold, then keep Space or the switch pressed until Release.'
      : 'Rest and recheck the muscle channel in OpenBCI GUI before retrying. Avoid straining.'
  if (outcome === 'held')
    return practice
      ? 'Let go of Space or the switch at the start of Release.'
      : 'Rest before trying again. If activity stays high, recheck the signal in OpenBCI GUI.'
  if (levels[0] >= protocol.baselineUv || levels[2] >= protocol.baselineUv)
    return 'Activity outside Hold reached the 40 µV baseline. Recheck at rest before recording.'
  if (levels[1] <= protocol.baselineUv)
    return 'The hold stayed at or below 40 µV. You can continue at this comfortable effort.'
  return 'The hold level rose above the 40 µV baseline. You can start a session when ready.'
}

export function SignalCheck({ c, startPractice }: { c: Controller; startPractice: () => void }) {
  const panel = useRef<HTMLElement>(null)
  const returnToStart = useRef(false)
  const { check, checkResult: result, settings } = c
  const practice = c.mode === 'Practice'
  const offline = !practice && c.connection === 'offline'
  const active = !!check
  const levels = check?.levels ?? result?.levels
  const cue = [
    'Stay relaxed',
    practice ? 'Hold Space or the switch' : 'Hold a gentle activation',
    practice ? 'Let go of the switch' : 'Release and relax',
  ]
  useLayoutEffect(() => {
    const el = panel.current!
    if (!active && !result) {
      if (returnToStart.current) el.querySelector<HTMLButtonElement>('.check-start')?.focus()
      returnToStart.current = false
      return
    }
    if (active || document.activeElement === document.body) {
      el.querySelector<HTMLButtonElement>(
        active ? (practice ? '.rec-pulse' : '.check-stop') : '.check-retry',
      )?.focus({ preventScroll: true })
      el.scrollIntoView({ block: 'nearest' })
    }
  }, [active, practice, result])
  const begin = () => {
    if (offline) startPractice()
    c.beginCheck()
  }
  const stop = () => {
    returnToStart.current = true
    c.stopCheck()
  }
  return (
    <section
      id="signal-check"
      className="rec-check"
      ref={panel}
      aria-label="Optional signal check"
      tabIndex={-1}
    >
      <div className="check-heading">
        <h3>
          <Waves size={18} /> Signal check
        </h3>
        <span>
          {levels
            ? (practice ? 'Simulated' : 'Ganglion') + ' · CH' + settings.channel
            : 'Optional · 6 s'}
        </span>
      </div>
      {levels ? (
        <>
          <div className="check-reading">
            <strong role="status">{result ? titles[result.outcome] : cue[check!.phase]}</strong>
            <span>{check ? Math.ceil((1 - check.progress) * 2) + ' s · µV' : 'Median RMS · µV'}</span>
          </div>
          <ol className="check-levels" aria-label="Filtered RMS by phase">
            {phases.map((name, i) => {
              const current = i === check?.phase
              const value = levels[i] ?? (current ? check.rms : null)
              return (
                <li key={name} aria-current={current ? 'step' : undefined}>
                  {result ? (
                    <meter
                      aria-label={name + ' RMS in microvolts'}
                      max={Math.max(...levels, protocol.baselineUv)}
                      value={levels[i]}
                    />
                  ) : (
                    <progress
                      aria-label={name}
                      max="1"
                      value={current ? check.progress : i < levels.length ? 1 : 0}
                    />
                  )}
                  <span>
                    {name}
                    {i < levels.length && <Check size={13} />}
                  </span>
                  <b>{value === null ? '—' : value.toFixed(1)}</b>
                </li>
              )
            })}
          </ol>
          {check && (
            <div className="check-actions">
              {practice ? <PracticeSwitch c={c} /> : <p>Stop if uncomfortable.</p>}
              <button className="check-stop" onClick={stop}>
                <X size={16} />
                Stop check
              </button>
            </div>
          )}
          {result && (
            <>
              <p>{feedback(result, practice)}</p>
              <details open={!practice}>
                <summary>Compare all four channels · µV</summary>
                <ChannelTable result={result} channel={settings.channel} />
                <p>
                  {practice
                    ? 'Practice generates the activation on CH' +
                      settings.channel +
                      '. The remaining traces simulate background activity.'
                    : describeChannels(result, settings.channel)}
                </p>
              </details>
              <div className="check-actions">
                <button className="check-retry" onClick={begin}>
                  <RotateCcw size={15} />
                  Retry check
                </button>
                <button className="check-stop" onClick={stop}>
                  Clear check
                </button>
              </div>
            </>
          )}
        </>
      ) : (
        <div className="check-intro">
          <p role="status">
            {c.checkNotice ||
              (offline
                ? 'Use a simulated signal to try rest, hold and release. No recording.'
                : !c.ready
                  ? 'Wait for a steady stream on your selected muscle channel.'
                  : practice
                    ? 'Use Space or the switch to practice a simulated hold. No recording.'
                    : 'With consent, compare all four channels. Check CH' +
                      settings.channel +
                      ' at rest, during a gentle hold and on release. No recording.')}
          </p>
          <button className="check-start" disabled={!offline && !c.ready} onClick={begin}>
            {offline ? 'Try with Practice' : 'Start signal check'} <ArrowRight size={16} />
          </button>
        </div>
      )}
    </section>
  )
}
