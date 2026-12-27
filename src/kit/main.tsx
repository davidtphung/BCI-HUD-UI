import { useLayoutEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import {
  ArrowRight,
  ArrowDown,
  ArrowUpRight,
  Download,
  FileText,
  Github,
  CirclePlay,
  LockKeyhole,
  ShieldCheck,
} from 'lucide-react'
import '@fontsource-variable/inter/index.css'
import '@fontsource-variable/jetbrains-mono/index.css'
import { ResearchCredit } from '../ui/ResearchCredit'
import { packagedKit } from '../ui/packagedKit'
import { SignalFigure } from './SignalFigure'
import { Terminal } from './Terminal'
import { Diagnostics } from './Diagnostics'
import './kit.css'

const source = 'https://github.com/davidtphung/BCI-HUD-UI'
const docs =
  'https://github.com/OpenBCI/Documentation/blob/master/website/docs/GettingStarted/Biosensing-Setups/'
const live = 'https://' + import.meta.env.PAGES_HOST + '/kit/'
// The ZIP is generated after Vite builds, so development links use the published kit.
const files = import.meta.env.DEV ? live : './'

function Intro() {
  return (
    <section className="intro">
      <div>
        <div className="label">OpenBCI · EXG Experiment Bundle</div>
        <h1>Ganglion on Mac</h1>
        <p>
          Play four notes with four muscle signals, record a performance or collect examples for PyTorch.
          The Mac kit runs Telepathy Studio locally.
        </p>
        <div className="actions">
          {packagedKit ? (
            <a className="primary" href="../recorder/">
              Open local recorder <ArrowRight size={18} />
            </a>
          ) : window.isSecureContext ? (
            <a
              className="primary"
              href={files + 'Telepathy-Ganglion-Mac.zip'}
              download="Telepathy-Ganglion-Mac.zip"
            >
              <Download size={18} /> Download Mac kit
            </a>
          ) : (
            <a className="primary" href={live}>
              <LockKeyhole size={16} /> Open secure kit page
            </a>
          )}
          <a href="./Ganglion-Mac-Quick-Start.pdf" target="_blank" rel="noreferrer">
            <FileText size={17} /> View one-page PDF <ArrowUpRight size={15} />
          </a>
        </div>
        <div className="meta">
          {packagedKit ? (
            <>
              <ShieldCheck size={16} /> You’re using the local copy of the kit.
            </>
          ) : (
            <>
              ZIP · Launcher, studio, PyTorch trainer &amp; guide{' '}
              {window.isSecureContext && (
                <a href={files + 'SHA256.txt'} target="_blank" rel="noreferrer">
                  SHA-256
                </a>
              )}
            </>
          )}
        </div>
        <div className="kit-shortcuts">
          <a href={packagedKit ? '../live/?source=ganglion' : '../live/'}>
            Ganglion Live <ArrowUpRight size={15} />
          </a>
          <a href="../channels/">
            Channel lab <ArrowUpRight size={15} />
          </a>
          <a href="../datasets/">
            Signal datasets <ArrowUpRight size={15} />
          </a>
          <a href="../videos/#switch">
            <CirclePlay size={16} /> Watch demo · 25s
          </a>
          <a href="../recorder/#signal-check" aria-label="Try a signal check">
            Signal check <ArrowUpRight size={15} />
          </a>
          <a href="#diagnostics">
            Setup help <ArrowDown size={15} />
          </a>
        </div>
      </div>
      <SignalFigure />
    </section>
  )
}

function Guide() {
  const [mode, choose] = useState(0)
  return (
    <>
      <section className="guide" aria-labelledby="steps">
        <div className="guide-heading">
          <h2 id="steps">Setup guide</h2>
          <a href={source + '/blob/claw/Start.command'} target="_blank" rel="noreferrer">
            <Github size={17} /> Launcher source <ArrowUpRight size={15} />
          </a>
        </div>
        <ol>
          <li>
            <div className="step">
              <h3>Check the software</h3>
              <p>
                Unzip the whole kit in <strong>Downloads</strong>. Keep the files together. To replay
                simulated data offline, open <strong>Open Signal Lab.html</strong>. For the launcher,
                you’ll need{' '}
                <a href="https://www.python.org/downloads/macos/" target="_blank" rel="noreferrer">
                  Python 3.11 or 3.12
                </a>{' '}
                and internet for the first run. The launcher installs BrainFlow inside the kit folder.
              </p>
              <p>
                Open Terminal, paste both lines and press Return. Try <strong>Rehearse</strong> after the
                check passes. Press <kbd>Control</kbd>&nbsp;+&nbsp;<kbd>C</kbd> in Terminal before
                switching modes.
              </p>
            </div>
            <Terminal index={mode} choose={choose} />
          </li>
          <li>
            <div className="step">
              <h3>Verify the muscle signal</h3>
              <p>
                Read the{' '}
                <a
                  href="https://docs.openbci.com/GettingStarted/Boards/GanglionGS/"
                  target="_blank"
                  rel="noreferrer"
                >
                  Ganglion guide
                </a>{' '}
                for your board revision. Follow one wiring example and use the matching channel and
                switch positions.
              </p>
              <p>
                <strong>Use battery power only.</strong> Disconnect electrodes before charging. Stop if
                uncomfortable or unsure of the setup.
              </p>
            </div>
            <div className="notes">
              <div className="channels">
                <a
                  href={docs + '02-EMG-Setup.md#obtain-emg-data-with-openbci-ganglion-board'}
                  target="_blank"
                  rel="noreferrer"
                >
                  CH1 · Forearm EMG <ArrowUpRight size={15} />
                </a>
                <a
                  href={docs + '04-ExG-Setup.md#exg-measurement-with-ganglion-boards'}
                  target="_blank"
                  rel="noreferrer"
                >
                  CH4 · Combined EXG <ArrowUpRight size={15} />
                </a>
              </div>
              <p>
                For a BLED112 receiver, run <code>ls /dev/cu.*</code> before and after plugging it in.
                Note the new port.
              </p>
              <p>
                In{' '}
                <a
                  href="https://github.com/OpenBCI/OpenBCI_GUI/releases"
                  target="_blank"
                  rel="noreferrer"
                >
                  OpenBCI GUI
                </a>
                , choose Ganglion (live), the receiver and your board ID. Check that a gentle flex and
                release change the intended channel. <strong>Quit the GUI</strong> before launching the
                bridge.
              </p>
            </div>
          </li>
          <li>
            <div className="step">
              <h3>Record two takes</h3>
              <p>
                Keep only your intended board powered on nearby. Run the <strong>USB dongle</strong>{' '}
                command above for a BLED112, or <strong>Native BLE</strong> for compatible built-in
                Bluetooth. Confirm with <kbd>y</kbd>. Keep Terminal open.
              </p>
              <p>
                Use the <strong>local recorder</strong> that opens after the check passes. The kit
                accepts connections only from its own page at <code>127.0.0.1:4173</code>.
              </p>
            </div>
            <div className="notes">
              <p>
                Click <strong>Connect Ganglion</strong>. Choose your verified muscle channel and local 50
                or 60 Hz setting. Try the optional six-second signal check. Rest, activate gently and
                release for two seconds each. Start a session only with recording consent.
              </p>
              <p>
                Follow eight cues, then compose a phrase. Calibrate with five seconds each of rest and
                gentle activation. Repeat both tasks to compare accuracy, optional fatigue ratings and
                music.
              </p>
              <p>
                Save only what you need. Raw JSON contains private four-channel signals. Closing the page
                clears the recording. Press <kbd>Control</kbd>&nbsp;+&nbsp;<kbd>C</kbd> in Terminal to
                release the board.
              </p>
            </div>
          </li>
        </ol>
      </section>
      <Diagnostics onCheck={() => choose(0)} />
    </>
  )
}

function Help() {
  return (
    <section className="help" aria-labelledby="help">
      <h2 id="help">Connection help</h2>
      <div>
        <details>
          <summary>Python or installation error</summary>
          <p>
            Use Python 3.11 or 3.12. With Homebrew, run <code>brew install python@3.12</code>, reopen
            Terminal and try a fresh copy in a writable folder. The first install needs access to PyPI.
            Keep certificate checks enabled.
          </p>
        </details>
        <details>
          <summary>No USB port or board found</summary>
          <p>
            Check the battery, receiver and USB adapter. Use only the new <code>/dev/cu.*</code> entry.
            Quit other signal apps and keep the receiver close to the board. Verify the connection in
            OpenBCI GUI, quit it, then try again.
          </p>
        </details>
        <details>
          <summary>Port in use or the page won’t open</summary>
          <p>
            Stop earlier bridges and previews on ports 4173 and 8765. The software check exits without
            opening a page. For other modes use the exact address printed in Terminal on the same Mac.
            Avoid opening a second bridge.
          </p>
        </details>
        <details>
          <summary>The recorder rejects my signal</summary>
          <p>
            The recorder checks for an actual Ganglion stream. Use Practice with the test signal. If a
            hardware stream drops or the selected channel stays flat, stop the bridge and recheck the
            channel in the GUI. Start a fresh session once it’s stable.
          </p>
        </details>
        <details>
          <summary>How do I play music outside a session?</summary>
          <p>
            For four voices, choose <strong>6 · Ganglion Live</strong> in the Mac launcher and select
            your receiver. In the local tab, connect, enable sound at low volume and calibrate. Choose a
            guided take for PyTorch labels. <a href="../live/#connect">See the music setup</a>.
          </p>
          <p>
            For one-switch play, open Signal settings in the studio. Choose Ganglion, connect the bridge,
            select one muscle channel, calibrate and choose Scan notes.
          </p>
        </details>
      </div>
    </section>
  )
}

function Kit() {
  useLayoutEffect(() => {
    if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView()
  }, [])
  return (
    <>
      <header>
        <nav>
          <a href="../" className="brand">
            <img src="../mark.svg" alt="" width="33" height="33" />
            Telepathy Studio
          </a>
          <a href="../case-study/#session">Case study</a>
          <a href="../recorder/">
            Session recorder <ArrowRight size={16} />
          </a>
        </nav>
      </header>
      <main>
        <Intro />
        <Guide />
        <Help />
      </main>
      <footer>
        <ResearchCredit />
        <span>Independent research prototype · For nonclinical use</span>
        <a href={source + '/tree/claw/bridge'} target="_blank" rel="noreferrer">
          GitHub <ArrowUpRight size={15} />
        </a>
      </footer>
    </>
  )
}

if (location.protocol !== 'http:' || location.host !== import.meta.env.PAGES_HOST)
  createRoot(document.getElementById('root')!).render(<Kit />)
