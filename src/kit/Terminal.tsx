import { useState } from 'react'
import { Bluetooth, Check, Copy, FlaskConical, SquareTerminal, Usb, Waves } from 'lucide-react'
import { packagedKit } from '../ui/packagedKit'

export const electrodeSetup = packagedKit ? '../live/?source=ganglion#setup' : '../live/#setup'

const modes = [
  {
    command: 'check',
    icon: FlaskConical,
    name: 'Software check',
    tip: 'Start here. Look for PASS and 400 synthetic frames. The check exits on its own without opening a board.',
  },
  {
    command: 'practice',
    icon: Waves,
    name: 'Rehearse',
    tip: 'Choose Connect bridge in the local studio to see four test traces. In the recorder, select Practice and use Space or tap the switch.',
  },
  {
    command: 'usb',
    icon: Usb,
    name: 'USB dongle',
    tip: 'After checking the signal in OpenBCI GUI, quit the GUI. Select the new /dev/cu.* port for your BLED112 and confirm with y.',
  },
  {
    command: 'native',
    icon: Bluetooth,
    name: 'Native BLE',
    tip: 'Use built-in Bluetooth only with a compatible Ganglion. Quit OpenBCI GUI, grant Bluetooth access to your trusted Terminal and confirm with y.',
  },
]

export function launcherCommand(mode: string) {
  return 'cd "$HOME/Downloads/Telepathy-Ganglion-Mac" &&\nbash Start.command ' + mode
}

export function CopyCommand({ value, label: name }: { value: string; label?: string }) {
  const [label, setLabel] = useState('Copy')
  return (
    <button
      type="button"
      aria-label={name}
      className="copy-command"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(value)
          setLabel('Copied')
        } catch {
          setLabel('Select manually')
        }
      }}
    >
      {label === 'Copied' ? <Check size={15} /> : <Copy size={15} />}
      <span aria-live="polite">{label}</span>
    </button>
  )
}

export function Terminal({ index, choose }: { index: number; choose: (i: number) => void }) {
  const mode = modes[index]
  const [live, setLive] = useState(false)
  const physical = mode.command === 'usb' || mode.command === 'native'
  const value = launcherCommand(mode.command + (physical && live ? ' --music' : ''))
  return (
    <section className="terminal" aria-labelledby="command-heading">
      <h3 id="command-heading">
        <SquareTerminal size={18} /> Terminal on Mac
      </h3>
      <div className="modes" role="group" aria-label="Launcher mode">
        {modes.map(({ command, icon: Icon, name }, i) => (
          <button key={command} aria-pressed={index === i} onClick={() => choose(i)}>
            <Icon size={17} /> {name}
          </button>
        ))}
      </div>
      {physical && (
        <label className="music-option">
          <input type="checkbox" checked={live} onChange={(e) => setLive(e.target.checked)} />
          Open Ganglion Live with electrode setup
        </label>
      )}
      <div className="terminal-code">
        <pre>
          <code>{value}</code>
        </pre>
        <CopyCommand key={value} value={value} />
      </div>
      <p role="status">
        {mode.tip}
        {physical && live && ' The local tab opens the nine-electrode guide.'}
      </p>
      <details>
        <summary>Moved the folder or prefer a menu?</summary>
        <p>
          Type <code>cd</code> followed by a space, drag the extracted folder into Terminal, then press
          Return. Run <code>bash Start.command</code> for the menu. Press 1 for the check, 2 to rehearse,
          3 for USB, 4 for native Bluetooth, 5 for <a href="#diagnostics">setup diagnostics</a> or 6 for
          <a href={electrodeSetup}> Ganglion Live</a>.
        </p>
      </details>
    </section>
  )
}
