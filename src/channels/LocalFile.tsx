import { useMemo, useRef, useState } from 'react'
import { FileUp, X } from 'lucide-react'
import { length, windowSignals } from './model'
import { readGui, maxFileBytes } from './readGui'
import { Scope } from './Scope'
import { protocol, type Settings } from '../recorder/protocol'

function Preview({ trace, notch }: { trace: ReturnType<typeof readGui>; notch: Settings['notch'] }) {
  const [start, seek] = useState(0)
  const [jump, setJump] = useState<{ sample: number }>()
  const signals = useMemo(
    () => windowSignals(trace.frames.slice(start, start + length), notch),
    [trace, start, notch],
  )
  const first = trace.warnings[0]
  return (
    <div className="local-preview">
      <div>
        <strong>
          {trace.synthetic
            ? 'Synthetic playback'
            : trace.board === 'BoardGanglionNative'
              ? 'Ganglion native file'
              : 'Ganglion BLED112 file'}
        </strong>
        <p>
          {trace.frames.length.toLocaleString('en-US')} samples per channel · {trace.warnings.length}{' '}
          timing or sequence warnings.
        </p>
        {trace.markers.length > 0 && (
          <label>
            Jump to a marker
            <select
              aria-label="Jump to a marker"
              value=""
              onChange={(e) => {
                const sample = Number(e.target.value)
                setJump({ sample })
                seek(Math.min(Math.max(0, sample - 2 * protocol.hz), trace.frames.length - length))
              }}
            >
              <option value="" disabled>
                {trace.markers.length} markers{trace.markers.length > 100 ? ' · first 100 listed' : ''}
              </option>
              {trace.markers.slice(0, 100).map((m) => (
                <option key={m.sample} value={m.sample}>
                  {(m.sample / protocol.hz).toFixed(3)} s · {m.value}
                </option>
              ))}
            </select>
          </label>
        )}
        {first !== undefined && (
          <p>
            The first warning is at sample {first + 1}. Check the original in OpenBCI GUI. Timing alone
            cannot establish packet loss.
          </p>
        )}
        {trace.frames.length > length && (
          <label>
            Start of preview · {(start / protocol.hz).toFixed(3)} s
            <input
              aria-label="Start of preview"
              type="range"
              min={0}
              max={trace.frames.length - length}
              step={1}
              value={start}
              onChange={(e) => {
                setJump(undefined)
                seek(e.currentTarget.valueAsNumber)
              }}
            />
          </label>
        )}
        <p>
          Each view shows 1,200 consecutive rows. Time follows sample order. The {notch} Hz filter
          restarts at the left edge. Allow 0.5 s for settling.
        </p>
      </div>
      <Scope signals={signals} originMs={start * protocol.stepMs} jump={jump} />
    </div>
  )
}

export function LocalFile({ notch }: { notch: Settings['notch'] }) {
  const [data, setData] = useState<ReturnType<typeof readGui>>()
  const [notice, setNotice] = useState('')
  const input = useRef<HTMLInputElement>(null)
  const generation = useRef(0)
  function reset() {
    generation.current++
    setNotice('')
    setData(undefined)
    if (input.current) input.current.value = ''
  }
  async function load(file: File) {
    reset()
    const current = generation.current
    if (
      !window.isSecureContext ||
      !file.name.toLowerCase().endsWith('.txt') ||
      file.size > maxFileBytes
    ) {
      setNotice('Choose a GUI .txt file up to 16 MB on HTTPS or localhost.')
      return
    }
    setNotice('Reading on this device…')
    try {
      const text = await file.text()
      if (current !== generation.current) return
      setData(readGui(text))
      setNotice('Preview only. No recording or scores created.')
    } catch (e) {
      if (current === generation.current)
        setNotice(e instanceof Error ? e.message : 'Unable to read file.')
    }
  }
  return (
    <section className="paper local-file" id="inspect">
      <div className="tool-heading">
        <div>
          <div className="eyebrow">OpenBCI GUI · Local only</div>
          <h2>Inspect a recording</h2>
          <p>
            Open a four-channel Ganglion EXG text file or try the simulated TXT above. Use at least six
            seconds, up to 16 MB. The file stays in this tab.
          </p>
        </div>
        <input
          type="file"
          accept=".txt,text/plain"
          aria-label="Local OpenBCI GUI file"
          hidden
          ref={input}
          disabled={!window.isSecureContext}
          onChange={(e) => {
            const file = e.currentTarget.files?.[0]
            if (file) void load(file)
          }}
        />
        {window.isSecureContext ? (
          <button className="solid" onClick={() => input.current?.click()}>
            <FileUp size={17} />
            Open GUI file
          </button>
        ) : (
          <a href="https://linked.davidtphung.com/channels/#inspect">Open securely</a>
        )}
      </div>
      {notice && (
        <div className="load-message">
          <p role="status">{notice}</p>
          <button onClick={reset}>
            <X size={16} />
            Clear file
          </button>
        </div>
      )}
      {data && <Preview trace={data} notch={notch} />}
    </section>
  )
}
