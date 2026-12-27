import { useState } from 'react'
import { Check, Copy } from 'lucide-react'
import { packagedKit } from './packagedKit'
import './ganglion.css'

function Command({ text }: { text: string }) {
  const [status, set] = useState('')
  return (
    <div className="kit-command">
      <code>{text}</code>
      <button
        type="button"
        aria-label={'Copy ' + text}
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(text)
            set('Copied')
          } catch {
            set('Select text')
          }
          window.setTimeout(() => set(''), 2500)
        }}
      >
        {status === 'Copied' ? <Check size={16} /> : <Copy size={16} />}
        {status}
      </button>
    </div>
  )
}

export function MacSetup({ recorder = false }: { recorder?: boolean }) {
  const [mode, set] = useState(recorder ? 'usb' : 'synthetic')
  const hosted = location.origin === 'https://linked.davidtphung.com'
  const diagnostics = <a href={(recorder ? '../' : './') + 'kit/#diagnostics'}>Setup diagnostics</a>
  if (packagedKit)
    return (
      <div className="kit-guide">
        <p>The Mac launcher started the bridge for this page. Keep Terminal open during your session.</p>
        <p>
          Use battery power only. Disconnect electrodes before charging. Verify the muscle signal in
          OpenBCI GUI and quit it before connecting.
        </p>
        <p>
          To switch modes, press Control+C in Terminal and run <code>bash Start.command</code> again.
          Choose 2 to rehearse, 3 for a BLED112 or 4 for compatible built-in Bluetooth. Choose 5 for{' '}
          {diagnostics}.
        </p>
        <p>
          Use Practice in the recorder for a rehearsal. Press Control+C when finished to release the
          board.
        </p>
      </div>
    )
  return (
    <div className="kit-guide">
      <p>
        The Mac kit opens its own local studio. The commands below are for a Git checkout if you want to
        connect this page directly. For help with the downloaded kit, open {diagnostics}.
      </p>
      <p>
        Use Python 3.11 or 3.12 on the Mac connected to your kit. In Terminal, start in the project
        folder. The launcher installs BrainFlow in a local virtual environment on first use.
      </p>
      <details>
        <summary>Get the project for the first time</summary>
        <Command text="git clone --depth 1 https://github.com/davidtphung/BCI-HUD-UI.git && cd BCI-HUD-UI" />
        <p>
          For a fully local session, use Node 22.12+ and run <code>npm ci &amp;&amp; npm run dev</code>.
          Open{' '}
          <a href={recorder ? 'http://localhost:5173/recorder/' : 'http://localhost:5173/#openbci'}>
            localhost:5173
          </a>
          . Run the bridge in a second terminal in the same folder.
        </p>
      </details>
      <p>
        {recorder
          ? 'Use the latest bridge. A test signal will be rejected here. Choose Practice for a rehearsal.'
          : 'Start with a synthetic signal.'}{' '}
        Press Control+C before changing modes. Verify all four traces in OpenBCI GUI and quit it first.
      </p>
      <div className="choices wrap">
        {Object.entries({ synthetic: 'Test signal', usb: 'USB dongle', native: 'Native BLE' })
          .filter(([key]) => !recorder || key !== 'synthetic')
          .map(([key, name]) => (
            <button key={key} aria-pressed={mode === key} onClick={() => set(key)}>
              {name}
            </button>
          ))}
      </div>
      <Command text={'bash bridge/mac.sh ' + mode + (hosted ? ' --studio' : '')} />
      {mode === 'usb' && (
        <p>
          Use a compatible serial BLE dongle. Compare <code>ls /dev/cu.*</code> before and after plugging
          it in, then choose that port number.
        </p>
      )}
      {mode === 'native' && (
        <p>
          Use a compatible BLE board. Grant Bluetooth permission to Terminal on macOS when prompted.
          Close other apps connected to the board.
        </p>
      )}
      <p>
        {hosted
          ? 'Only use this command if Chrome reports a secure connection. The --studio flag lets this HTTPS site read the stream. Allow local network access when prompted. If blocked, use the local session above.'
          : 'Only the local Vite app on ports 5173 or 4173 can read this stream by default.'}{' '}
        Close the bridge with Control+C to release the board.
      </p>
      <p>
        Use battery power only. Disconnect electrodes before charging. Follow the{' '}
        <a
          href="https://docs.openbci.com/GettingStarted/Boards/GanglionGS/"
          target="_blank"
          rel="noreferrer"
        >
          OpenBCI guide
        </a>{' '}
        for wiring and electrode placement. Research prototype only.
      </p>
    </div>
  )
}
