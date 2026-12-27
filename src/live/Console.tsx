import { useRef, useState } from 'react'
import {
  Activity,
  ChevronDown,
  Circle,
  Keyboard,
  Cable,
  SlidersHorizontal,
  Square,
  Volume2,
  VolumeX,
  FileUp,
} from 'lucide-react'
import type { LiveSession } from './Session'
import { calibrationLength, indices, keys, noteName, presets, thresholds } from './instrument'
import { span } from './take'
import { timer } from './scope'
import { describeMask } from './Review'

export type Panel = { session: LiveSession }
function Transport({ session: s }: Panel) {
  const rec = s.recording
  const step = s.step
  const cue = s.cue
  const mask = step && step.channel >= 0 ? 1 << step.channel : (cue?.target_mask ?? 0)
  const next =
    step && step.next >= 0
      ? 1 << step.next
      : cue && !mask
        ? rec!.data.cues[cue.start / span + 1]?.target_mask
        : 0
  const text = (m: number) => describeMask(m, !s.physical && !s.auto)
  const action = s.auto ? 'Playing' : s.physical ? 'Activate' : 'Hold'
  return (
    <div className={'prompt' + (s.busy ? ' running' : '')}>
      {s.busy ? (
        <>
          <div className="step" role="status">
            <div>
              {step
                ? 'Calibration'
                : rec?.data.mode === 'free'
                  ? 'Free play'
                  : (s.auto ? 'Example · ' : '') + 'Round ' + cue!.round + ' / 3'}
            </div>
            <b>
              {step || cue
                ? mask
                  ? action + ' ' + text(mask)
                  : 'Rest' + (next ? ' · next ' + text(next) : '')
                : 'Recording four channels'}
            </b>
          </div>
          {(step || cue) && <span className="countdown" />}
          <div className="time">
            <span className="take-time" /> / {timer(rec?.length ?? calibrationLength)}
          </div>
          <button className="stop" onClick={() => s.stop()}>
            <Square fill="currentColor" />
            {step ? 'Cancel' : 'Stop'}
          </button>
          <progress className="take-progress" value={0} max={1} aria-label="Take progress" />
        </>
      ) : (
        <>
          <div className="how">
            {s.physical ? <Activity /> : <Keyboard />}
            {s.physical
              ? !s.ready
                ? 'Waiting for a verified four-channel stream.'
                : !s.playable
                  ? 'Calibrate before playing. You can also record raw signals.'
                  : s.playable + ' of 4 voices ready. Combine gestures to play chords.'
              : 'Hold A, S, D, F or press the pads. Combine notes for chords.'}
          </div>
          {s.ready && (
            <button className="calibrate" onClick={() => s.calibrate()}>
              <Activity />
              Calibrate · 15s
            </button>
          )}
        </>
      )}
    </div>
  )
}

function Strip({ session: s, i }: { session: LiveSession; i: number }) {
  const v = s.settings[i]
  const active = !!(s.instrument.mask & (1 << i))
  const held = !!(s.held & (1 << i))
  const target = s.step?.channel === i || !!((s.cue?.target_mask ?? 0) & (1 << i))
  const status = s.instrument.flat[i]
    ? 'Flat'
    : v.muted
      ? 'Muted'
      : !s.ready
        ? 'Offline'
        : !v.profile
          ? 'Uncalibrated'
          : v.profile.status === 'ready'
            ? active
              ? 'Playing'
              : 'Ready'
            : v.profile.status
  return (
    <div className={'strip ch' + i + (target ? ' target' : '') + (active ? ' playing' : '')}>
      <div className="row">
        <span className="channel">CH{i + 1}</span>
        <span className="gate-state">
          <i />
          {status}
        </span>
      </div>
      <div className="row level">
        <b>{noteName(v.midi)}</b>
        <span>
          <span className="level-value" /> µV
        </span>
      </div>
      <canvas
        className="scope"
        aria-label={'Channel ' + (i + 1) + ' raw trace, auto-scaled, last second'}
      />
      <div className="level-track">
        <div className="level-fill" />
        <i className="gate-mark" />
      </div>
      {s.physical || s.auto ? (
        <div className="pad signal">
          {target
            ? 'Cue · CH' + (i + 1)
            : active
              ? 'Sustain'
              : v.muted
                ? 'Muted'
                : s.auto
                  ? 'Example'
                  : s.ready
                    ? 'EMG ' + (i + 1)
                    : 'No input'}
        </div>
      ) : (
        <button
          className={'pad' + (held ? ' pressed' : '')}
          aria-label={'Play ' + noteName(v.midi) + ' on channel ' + (i + 1)}
          aria-pressed={held}
          aria-keyshortcuts={keys[i]}
          onPointerDown={(e) => {
            if (e.button !== 0) return
            e.preventDefault()
            e.currentTarget.setPointerCapture(e.pointerId)
            s.down(i)
          }}
          onPointerUp={() => s.up(i)}
          onLostPointerCapture={() => s.up(i)}
          onPointerCancel={() => s.up(i)}
          onContextMenu={(e) => e.preventDefault()}
          onKeyDown={(e) => {
            if (e.key === ' ' || e.key === 'Enter') {
              e.preventDefault()
              if (!e.repeat) s.down(i)
            }
          }}
          onKeyUp={(e) => {
            if (e.key === ' ' || e.key === 'Enter') s.up(i)
          }}
          onBlur={() => s.up(i)}
          onClick={(e) => {
            if (e.detail === 0) {
              s.down(i)
              s.up(i)
            }
          }}
        >
          <kbd>{keys[i]}</kbd>
          {target ? 'Hold now' : active ? 'Playing' : v.muted ? 'Muted' : 'Play'}
        </button>
      )}
    </div>
  )
}
function ModelControl({ session: s }: Panel) {
  const input = useRef<HTMLInputElement>(null)
  const [message, feedback] = useState('')
  const learned = !!s.instrument.predictor
  const locked =
    !window.isSecureContext ||
    s.busy ||
    !s.ready ||
    (!learned && !s.settings.some((v) => v.profile?.status === 'ready'))
  return (
    <div className="local-model">
      <div className="row">
        <b>{learned ? 'PyTorch · ' + s.source + ' model' : 'Optional PyTorch model'}</b>
        <input
          hidden
          disabled={locked}
          accept=".json"
          ref={input}
          type="file"
          aria-label="Voice model JSON"
          onChange={async (e) => {
            const file = e.target.files?.[0]
            e.target.value = ''
            if (!file || locked) return
            try {
              if (file.size > 8192)
                throw Error('Choose the small voice-model.json file from the training folder.')
              const current = s.instrument
              const json = await file.text()
              if (current !== s.instrument || s.busy) return
              s.useModel(json)
              feedback('')
            } catch (error) {
              feedback(error instanceof Error ? error.message : 'Could not open the model.')
            }
          }}
        />
        <button disabled={locked} onClick={() => (learned ? s.useModel() : input.current?.click())}>
          {learned ? <Activity /> : <FileUp />}
          {learned ? 'Use RMS gates' : 'Load voice model'}
        </button>
      </div>
      {message && <small role="alert">{message}</small>}
      <p>
        {learned
          ? 'Gates now use the model score from the last 500 ms, updated every 50 ms. The voltage readouts still show RMS.'
          : 'Calibrate first, then open voice-model.json from a training run with this source, line frequency and lead layout. It stays in memory for this connection.'}
      </p>
    </div>
  )
}
function Settings({ session: s }: Panel) {
  const learned = !!s.instrument.predictor
  return (
    <details className="mixer">
      <summary>
        <SlidersHorizontal />
        Voice settings {s.midi.active && <b>· MIDI on</b>}
        <span>Pitch, sensitivity, MIDI &amp; model</span>
        <ChevronDown />
      </summary>
      <fieldset disabled={s.busy}>
        <legend className="sr">Four independent voices</legend>
        {s.settings.map((v, i) => {
          const p = v.profile
          const limits = thresholds(v, learned)
          const label = 'CH' + (i + 1)
          const update = (change: Partial<typeof v>) =>
            s.adjust((value, j) => {
              if (i === j) Object.assign(value, change)
            })
          return (
            <div key={i} className={'ch' + i}>
              <div className="row">
                <b>{label}</b>
                <label>
                  <input
                    type="checkbox"
                    checked={v.muted}
                    aria-label={'Mute ' + label}
                    onChange={(e) => update({ muted: e.target.checked })}
                  />
                  Mute
                </label>
              </div>
              <label>
                Pitch{' '}
                <select
                  aria-label={label + ' pitch'}
                  value={v.midi}
                  onChange={(e) => update({ midi: +e.target.value })}
                >
                  {Array.from({ length: 37 }, (_, j) => (
                    <option key={j} value={j + 48}>
                      {noteName(j + 48)}
                    </option>
                  ))}
                </select>
              </label>
              <div className="row">
                Gate{' '}
                <span>
                  {limits
                    ? learned
                      ? Math.round(limits.on * 100) + '%'
                      : limits.on.toFixed(1) + ' µV'
                    : '—'}
                </span>
              </div>
              <input
                aria-label={label + ' gate'}
                type="range"
                min="15"
                max="90"
                value={Math.round(v.threshold * 100)}
                disabled={!limits}
                onChange={(e) => update({ threshold: +e.target.value / 100 })}
              />
              <small>
                {p
                  ? 'Rest ' + p.rest_uv.toFixed(1) + ' · hold ' + p.active_uv.toFixed(1) + ' µV'
                  : 'Calibrate to set the gate.'}
              </small>
              {p && p.status !== 'ready' && (
                <small className="flag">
                  {p.status === 'flat'
                    ? 'Flat signal. Check leads.'
                    : p.status === 'weak'
                      ? 'Weak contrast. Check contact.'
                      : 'Overlaps another gesture. Try separate muscle sites.'}{' '}
                  Voice off.
                </small>
              )}
            </div>
          )
        })}
      </fieldset>
      <p>
        Raise a gate to reduce false notes. Lower it to pick up a softer gesture. A mute affects the note
        only. All four inputs remain in the recording.
      </p>
      <ModelControl session={s} key={s.source + s.connection + s.instrument.notch} />
      <div className="local-model midi">
        <div className="row">
          <b>Live MIDI output</b>
          {s.midi.configured ? (
            <select
              aria-label="MIDI destination"
              value={s.midi.id}
              disabled={s.busy || s.midi.busy}
              onChange={(e) => s.routeMidi(e.target.value)}
            >
              <option value="">Off</option>
              {s.midi.outputs.map((p, i) => (
                <option key={p.id} value={p.id}>
                  {p.name || 'Output ' + (i + 1)}
                </option>
              ))}
            </select>
          ) : (
            <button
              disabled={
                !window.isSecureContext ||
                !navigator.requestMIDIAccess ||
                s.busy ||
                !s.ready ||
                s.midi.busy
              }
              onClick={() => void s.midi.list()}
            >
              <Cable />
              Show MIDI outputs
            </button>
          )}
        </div>
        {s.midi.error && <small role="alert">{s.midi.error}</small>}
        <p>
          {!navigator.requestMIDIAccess
            ? 'Live MIDI requires a compatible browser such as Chrome. '
            : ''}
          {s.midi.configured && !s.midi.outputs.length ? 'No outputs found. ' : ''}
          In Audio MIDI Setup, enable an IAC bus and choose it here to send notes on MIDI channels 1–4.
          Sound controls the browser synth only. Esc disconnects MIDI.
        </p>
      </div>
    </details>
  )
}
export function Console({ session: s }: Panel) {
  const selected = Object.entries(presets).find(([, notes]) =>
    notes.every((n, i) => s.settings[i].midi === n),
  )?.[0]
  return (
    <section className="console" aria-label="Four-channel instrument">
      <div className="bar">
        <div className="source">
          {s.physical ? <Cable /> : <Keyboard />}
          <b>
            {s.physical
              ? s.ready
                ? s.board === 1
                  ? 'Ganglion · USB'
                  : 'Ganglion · BLE'
                : 'Ganglion'
              : 'Practice'}
          </b>
          <span>
            {s.physical
              ? s.ready
                ? s.hz + ' Hz observed'
                : s.connection === 'waiting'
                  ? 'Checking…'
                  : 'Disconnected'
              : 'Simulated · 200 Hz'}
          </span>
        </div>
        <div className="controls">
          <select
            disabled={s.busy}
            value={selected ?? 'Custom'}
            aria-label="Note preset"
            onChange={(e) => {
              const notes = presets[e.target.value as keyof typeof presets]
              if (notes) s.adjust((v, i) => (v.midi = notes[i]))
            }}
          >
            {!selected && <option disabled>Custom</option>}
            {Object.keys(presets).map((n) => (
              <option key={n}>{n}</option>
            ))}
          </select>
          <button
            className={'sound' + (s.audio.active ? ' on' : '')}
            aria-pressed={s.audio.active}
            onClick={() => s.toggleSound()}
          >
            {s.audio.active ? <Volume2 /> : <VolumeX />}
            {s.audio.active ? 'Sound on' : 'Enable sound'}
          </button>
          <input
            type="range"
            aria-label="Monitor volume"
            min="0"
            max="100"
            defaultValue={s.audio.volume * 100}
            onChange={(e) => (s.audio.volume = +e.target.value / 100)}
          />
          <button
            className="panic"
            aria-label="Stop and silence"
            title="Stop and silence"
            onClick={() => s.panic('Stopped. Sound off.')}
          >
            <Square fill="currentColor" />
            Esc
          </button>
        </div>
      </div>
      <Transport session={s} />
      <div className="strips">
        {indices.map((i) => (
          <Strip key={i} session={s} i={i} />
        ))}
      </div>
      <div className="history">
        <span>
          <Circle />
          Notes · 8s
        </span>
        <canvas className="roll" aria-label="Rolling eight-second note history" />
        <span>Now</span>
      </div>
      <div className="technical">
        1 s traces · auto-scaled{' '}
        <span>{s.instrument.predictor ? 'Model · 500 ms' : 'RMS · 100 ms'} · white gate</span>
      </div>
      <Settings session={s} />
    </section>
  )
}
