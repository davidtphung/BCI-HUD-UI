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
  ScanLine,
  LockKeyhole,
  ShieldCheck,
} from 'lucide-react'
import '@fontsource-variable/inter/index.css'
import '@fontsource-variable/jetbrains-mono/index.css'
import { ResearchCredit } from '../ui/ResearchCredit'
import { packagedKit } from '../ui/packagedKit'
import { SignalFigure } from './SignalFigure'
import { Terminal, electrodeSetup } from './Terminal'
import { Diagnostics } from './Diagnostics'
import './kit.css'

const source = 'https://github.com/davidtphung/BCI-HUD-UI'
const docs =
  'https://github.com/OpenBCI/Documentation/blob/master/website/docs/GettingStarted/Biosensing-Setups/'
const live = 'https://' + import.meta.env.PAGES_HOST + '/kit/'
// The ZIP is generated after Vite builds, so development links use the published kit.
const files = import.meta.env.DEV ? live : './'

function Intro() {
  const setup = (
    <a className={packagedKit ? 'primary' : 'setup-action'} href={electrodeSetup}>
      <ScanLine size={18} /> Electrode setup <ArrowRight size={16} />
    </a>
  )
  return (
    <section className="intro">
      <div>
        <div className="label">OpenBCI · EXG Experiment Bundle</div>
        <h1>Ganglion on Mac</h1>
        <p>
          Map nine electrodes and test four muscle signals. Play chords, record music and collect
          examples for PyTorch on your Mac.
        </p>
        <div className="actions">
          {packagedKit ? (
            setup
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
          {packagedKit ? (
            <a href="../recorder/">
              Open local recorder <ArrowRight size={18} />
            </a>
          ) : (
            setup
          )}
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
          <div className="guide-links">
            <a href="./Ganglion-Mac-Quick-Start.pdf" target="_blank" rel="noreferrer">
              <FileText size={17} /> View one-page PDF <ArrowUpRight size={15} />
            </a>
            <a href={source + '/blob/claw/Start.command'} target="_blank" rel="noreferrer">
              <Github size={17} /> Launcher source <ArrowUpRight size={15} />
            </a>
          </div>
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
              <h3>Place nine electrodes</h3>
              <p>
                <a href={electrodeSetup}>Open the placement map</a>. Check your revision in the{' '}
                <a
                  href="https://docs.openbci.com/GettingStarted/Boards/GanglionGS/"
                  target="_blank"
                  rel="noreferrer"
                >
                  Ganglion guide
                </a>
                . For four muscle inputs, set all four switches up. Connect four +/− pairs, one per
                muscle, plus the shared bottom D_G lead.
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
                  OpenBCI EMG instructions <ArrowUpRight size={15} />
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
                , choose Ganglion (live), the receiver and your board ID. Check each channel with a
                gentle flex and release. <strong>Quit the GUI</strong> before launching the bridge.
              </p>
            </div>
          </li>
          <li>
            <div className="step">
              <h3>Test all four channels</h3>
              <p>
                Choose <strong>6 · Ganglion Live</strong> in the launcher. Or select your receiver above,
                check <strong>Open Ganglion Live</strong> and run the command. Confirm with <kbd>y</kbd>.
                Keep only the intended board powered on nearby. Leave Terminal open.
              </p>
              <p>
                The live setup opens at <code>127.0.0.1:4173</code> on your Mac. Keep this tab visible.
              </p>
            </div>
            <div className="notes">
              <p>
                Connect the board in the local guide. Choose 50 or 60 Hz to match local power. For each
                six-second check, rest, gently activate one muscle and release for two seconds each. If
                another trace rises, check the leads and try again.
              </p>
              <p>
                Continue to the instrument in the same tab to use your calibration. Start at low volume.
                Choose <strong>Single notes</strong> or <strong>With chords</strong> for PyTorch labels.
                Save your signal JSON before closing the tab. Press <kbd>Control</kbd> + <kbd>C</kbd> in
                Terminal to release the board.
              </p>
            </div>
          </li>
          <li>
            <div className="step">
              <h3>Optional one-switch study</h3>
              <p>
                To compare two takes using one muscle, choose <strong>3 · Ganglion USB</strong> or
                <strong> 4 · Ganglion native</strong> in the launcher. Confirm with <kbd>y</kbd>. Keep
                Terminal open.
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
            your receiver. Run the four signal checks in the local tab, then enable sound at low volume.
            Choose a guided take for PyTorch labels. <a href={electrodeSetup}>See the music setup</a>.
          </p>
          <p>
            For one-switch play, open Signal settings in the studio. Choose Ganglion, connect the bridge,
            select one muscle channel, calibrate and choose Scan notes.
          </p>
        </details>
        <details>
          <summary>Can I use the combined EXG example?</summary>
          <p>
            OpenBCI’s{' '}
            <a
              href={docs + '04-ExG-Setup.md#exg-measurement-with-ganglion-boards'}
              target="_blank"
              rel="noreferrer"
            >
              CH4 · Combined EXG
            </a>{' '}
            example has different wiring and switch positions. Use the four-muscle EMG setup for Ganglion
            Live.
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
