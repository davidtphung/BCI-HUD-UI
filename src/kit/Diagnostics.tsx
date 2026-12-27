import { useRef, useState } from 'react'
import { ArrowUpRight, CheckCircle2, CircleAlert, ShieldCheck } from 'lucide-react'
import { example, interpret } from './setupReport'
import { CopyCommand, launcherCommand } from './Terminal'
import './diagnostics.css'

const command = launcherCommand('doctor')

export function Diagnostics({ onCheck }: { onCheck: () => void }) {
  const [value, setValue] = useState('')
  const [sample, setSample] = useState(false)
  const [rejected, reject] = useState(false)
  const result = interpret(value)
  const field = useRef<HTMLTextAreaElement>(null)
  function enter(text: string, demo = false) {
    setValue(text)
    setSample(demo)
    reject(false)
  }
  return (
    <section id="diagnostics" className="help diagnosis" aria-labelledby="diagnostic-heading">
      <div>
        <h2 id="diagnostic-heading">Setup diagnostics</h2>
        <p>
          Stuck on your Mac? After unzipping, run these lines in Terminal or choose <strong>5</strong> in
          the launcher. It checks the kit, Python, ports and USB candidates without installing anything
          or opening the board.
        </p>
        <p>
          Paste only the final line that starts with <code>Ganglion kit |</code>. Leave out the rest of
          the log.
        </p>
        <div className="diagnostic-privacy">
          <ShieldCheck size={17} /> Read here in your browser. No upload.
        </div>
      </div>
      <div className="terminal">
        <div className="terminal-code">
          <code>{command}</code>
          <CopyCommand value={command} label="Copy diagnostics command" />
        </div>
        <div className="summary-heading">
          <label htmlFor="kit-summary">Diagnostic summary</label>
          <button
            type="button"
            onClick={() => {
              if (value || rejected) {
                enter('')
                field.current?.focus()
              } else enter(example, true)
            }}
          >
            {value || rejected ? 'Clear summary' : 'Try an example'}
          </button>
        </div>
        <textarea
          ref={field}
          id="kit-summary"
          rows={3}
          autoComplete="off"
          autoCapitalize="off"
          autoCorrect="off"
          spellCheck={false}
          placeholder="Ganglion kit | files=ok | python=…"
          maxLength={160}
          aria-describedby="diagnosis-response"
          aria-invalid={rejected || Boolean(value && !result)}
          value={value}
          onChange={(e) => enter(e.currentTarget.value)}
          onPaste={(e) => {
            e.preventDefault()
            const line = e.clipboardData.getData('text/plain')
            if (interpret(line)) enter(line.trim())
            else {
              enter('')
              reject(true)
            }
          }}
        />
        <div role="status" id="diagnosis-response">
          {result ? (
            <div className="diagnostic-result" data-ok={!result.fixes.length}>
              {sample && <div className="example-label">Example · Simulated report</div>}
              <h3>
                {result.fixes.length ? <CircleAlert size={17} /> : <CheckCircle2 size={17} />}{' '}
                {result.next}
              </h3>
              <div className="checklist">
                {result.summary.map((item) => (
                  <span key={item}>{item}</span>
                ))}
              </div>
              {result.fixes.length ? (
                result.fixes.map((step) => <p key={step}>{step}</p>)
              ) : (
                <p>
                  Run{' '}
                  <a href="#command-heading" onClick={onCheck}>
                    Software check <ArrowUpRight size={13} />
                  </a>{' '}
                  and look for 400 generated frames.{' '}
                  {result.installation ? 'The first run installs the packages over the internet.' : ''}
                </p>
              )}
              {result.usb && <p>{result.usb}</p>}
            </div>
          ) : (
            (rejected || value) && (
              <p className="report-error">
                Use only the single summary line from option 5. Full logs and older formats cannot be
                read here.
              </p>
            )
          )}
        </div>
      </div>
    </section>
  )
}
