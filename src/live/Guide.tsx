import { ArrowRight, ArrowUpRight, Bluetooth, Check, HardDrive, Terminal, Usb } from 'lucide-react'
import { useState } from 'react'
import { CopyCommand, launcherCommand } from '../kit/Terminal'
import { packagedKit } from '../ui/packagedKit'

const doc =
  'https://github.com/OpenBCI/Documentation/blob/e168ecdce018c1d2ce7a4fa0c545c8def4776eec/website/docs/GettingStarted/Biosensing-Setups/02-EMG-Setup.md#obtain-emg-data-with-openbci-ganglion-board'
const repo = 'https://github.com/davidtphung/BCI-HUD-UI/tree/claw/'
export function Guide() {
  const [usb, setUsb] = useState(true)
  const cmd = launcherCommand((usb ? 'usb' : 'native') + ' --music')
  return (
    <div className="instructions">
      <section id="connect" className="panel" aria-label="Mac connection steps">
        <div className="eyebrow">
          <HardDrive /> Mac setup
        </div>
        <h2>Play from your Ganglion</h2>
        <ol>
          <li>
            <b>Check your leads.</b> Use battery power only. Disconnect electrodes before charging. For
            four differential EMG inputs, OpenBCI specifies switches up, four +/− pairs and one shared
            bottom D_G lead. That’s nine leads and nine electrodes.{' '}
            <a href="#setup">
              Open placement map <ArrowRight />
            </a>
            {' · '}
            <a href={doc} target="_blank" rel="noreferrer">
              OpenBCI guide <ArrowUpRight />
            </a>
          </li>
          <li>
            <b>Verify each input</b> in OpenBCI GUI with a comfortable gesture. Quit the GUI. Keep only
            the intended board powered nearby.
          </li>
          <li>
            <b>{packagedKit ? 'Start the kit' : 'Extract the Mac kit'}</b> in Downloads. Use Python 3.11
            or 3.12. In Terminal, run the command below and confirm the board when prompted.
          </li>
        </ol>
        <div className="switch small">
          <button aria-pressed={usb} onClick={() => setUsb(true)}>
            <Usb /> BLED112
          </button>
          <button aria-pressed={!usb} onClick={() => setUsb(false)}>
            <Bluetooth /> Native BLE
          </button>
        </div>
        <div className="command">
          <code>{cmd}</code>
          <CopyCommand key={cmd} value={cmd} label="Copy Mac launch command" />
        </div>
        <p>
          {usb
            ? 'Choose the new /dev/cu.* port that appeared when you plugged in the receiver.'
            : 'On compatible Macs, allow Bluetooth for your trusted Terminal app.'}{' '}
          Keep Terminal open.
        </p>
        <p>
          In the local tab, choose Test channels, connect, set the line filter and run all four checks
          (24 s). Choose Play music to use those settings. The 15 s calibration on the instrument is an
          alternative. Use Control+C in Terminal to release the board after saving.
        </p>
        <a className="next" href="../kit/">
          {packagedKit ? 'Kit diagnostics' : 'Get the Mac kit'} <ArrowRight />
        </a>
      </section>
      <section id="train" className="panel" aria-label="Training steps">
        <div className="eyebrow">
          <Terminal /> PyTorch
        </div>
        <h2>From signals to a model</h2>
        <ol>
          <li>
            <b>Record a guided take.</b> Follow each rest and gesture cue in three rounds. Choose single
            notes first. Add chords when the pairs are comfortable.
          </li>
          <li>
            <b>Review and save JSON.</b> Exclude missed cues. Labels record the prompts you saw. Only you
            can confirm what you did. Free play has no training labels.
          </li>
          <li>
            <b>Run the command under your take</b> from the Mac kit folder. The first run installs
            PyTorch in a separate environment. Only the packages require internet.
          </li>
        </ol>
        <div className="tensor">
          <span>One training window</span>
          <strong>
            4 <i>×</i> 100
          </strong>
          <span>channels × samples · 0.5 s</span>
        </div>
        <p>
          Open <b>Cue report.html</b> to compare your notes with the model on the third round. To try it,
          open <b>voice-model.json</b> under Voice settings after calibration. Keep recordings, weights
          and metrics private.
        </p>
        <a className="next" href={repo + 'analysis/live/'} target="_blank" rel="noreferrer">
          Training code &amp; guide <ArrowUpRight />
        </a>
      </section>
      <small>
        <Check />{' '}
        <span>
          Experimental surface EMG instrument. It does not decode thoughts or provide medical advice.
          Stop if a gesture is uncomfortable. <a href="../channels/">Rehearse in the channel lab</a>.
        </span>
      </small>
    </div>
  )
}
