import { useState } from 'react'
import { ArrowRight, ArrowUpRight, BookOpen, Github, Copy } from 'lucide-react'
import { channelNumbers } from '../recorder/Rehearsal'
import { studio, setupGuide, teachingRelease } from './links'
import { batchCode, batchSizes, sampleCounts, firstLabels } from './batch'
import type { Settings } from '../recorder/protocol'

const root = 'https://github.com/'
const notebook = 'davidtphung/BCI-HUD-UI/blob/claw/analysis/datasets/Ganglion.ipynb'
const bio =
  'OpenBCI/Documentation/blob/e168ecdce018c1d2ce7a4fa0c545c8def4776eec/website/docs/GettingStarted/Biosensing-Setups/02-EMG-Setup.md#obtain-emg-data-with-openbci-ganglion-board'
const gui = 'OpenBCI/OpenBCI_GUI'
const reference = gui + '/tree/e23869e7b5cc621e733d8fa0d81f05d477264306/OpenBCI_GUI/data/EEG_Sample_Data'

export function Wiring({
  channel,
  onChannel,
  recorder,
}: {
  channel: Settings['channel']
  onChannel: (n: Settings['channel']) => void
  recorder: string
}) {
  const [pairs, count] = useState(1)
  return (
    <section className="paper prepare" id="kit">
      <div>
        <div className="eyebrow">02 · Prepare the board</div>
        <h2>Match each pair to its trace</h2>
        <p>
          Start with one muscle channel for a single switch. Select a row to change the input in the
          simulator.
        </p>
        <div className="pin-labels">
          <span>Ganglion</span>
          <span>Pair</span>
          <span>GUI column</span>
        </div>
        <div className="pin-map" role="group" aria-label="Channel map">
          {channelNumbers.map((n) => (
            <button
              key={n}
              aria-label={'Map CH' + n}
              aria-pressed={n === channel}
              onClick={() => onChannel(n)}
            >
              <strong>CH{n}</strong>
              <span>
                <b>+{n}</b>
                <b>−{n}</b>
              </span>
              <span>EXG Channel {n - 1}</span>
            </button>
          ))}
        </div>
        <div className="ground">
          <strong>D_G</strong>One shared driven ground
        </div>
        <label className="lead-count">
          Muscle channels
          <select
            aria-label="Number of muscles"
            value={pairs}
            onChange={(e) => count(Number(e.target.value))}
          >
            {channelNumbers.map((n) => (
              <option key={n}>{n}</option>
            ))}
          </select>
          <output>{pairs * 2 + 1} electrodes</output>
        </label>
        <p className="fine">
          Count two snap leads and electrodes per pair, plus one shared ground. Check your supplies
          before adding channels.
        </p>
      </div>
      <div className="board-steps">
        <h3>Ganglion · Surface EMG</h3>
        <ol>
          <li>
            <strong>Use battery power.</strong> Follow OpenBCI’s safety instructions. Disconnect all
            electrodes before charging. Stop if uncomfortable.
          </li>
          <li>
            <strong>Check the labels.</strong> With power off, use the default UP switch positions for
            this differential EMG setup. Connect +{channel} and −{channel} as a pair and use the bottom
            D_G for the shared ground.
          </li>
          <li>
            <strong>Verify in OpenBCI GUI.</strong> Look for a change on CH{channel} during a gentle,
            comfortable hold and a return toward rest. Close the GUI before you open the Mac launcher.
          </li>
          <li>
            <strong>Choose one switch.</strong> Start the bridge via BLED112 or compatible native
            Bluetooth. In Recorder, connect and run the six-second check with consent. Compare all inputs
            before starting a session.
          </li>
        </ol>
        <a href={root + bio} target="_blank" rel="noreferrer">
          OpenBCI’s EMG instructions <ArrowUpRight size={15} />
        </a>
        <div className="inline-links">
          <a href={setupGuide} target="_blank" rel="noreferrer">
            Two-page guide <ArrowUpRight size={15} />
          </a>
          <a href={studio + 'kit/'}>
            Mac setup guide <ArrowRight size={15} />
          </a>
          <a href={recorder}>
            Check CH{channel} <ArrowRight size={15} />
          </a>
        </div>
      </div>
    </section>
  )
}

function Code({ width, count }: { width: number; count: number }) {
  const code = batchCode(width, count)
  const [action, update] = useState<{ code: string; label: string }>()
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code)
      update({ code, label: 'Copied' })
    } catch {
      update({ code, label: 'Select text below' })
    }
  }
  return (
    <details className="lesson-results code-details">
      <summary>Show Python for this batch</summary>
      <p>
        Run sections 1 and 2 in the notebook, then paste this code into a new cell. It takes the first{' '}
        {count} windows of {width} samples each from Quiet gestures. A label is true when a gesture fills
        at least half a window.
      </p>
      <div className="batch-example">
        <button onClick={() => void copy()}>
          <Copy size={14} />
          {action?.code === code ? action.label : 'Copy code'}
        </button>
        <pre tabIndex={0} aria-label="Batch example">
          <code>{code}</code>
        </pre>
      </div>
      <p>
        Expected output{' '}
        <code>
          torch.Size([{count}, 4, {width}]) torch.Size([{count}])
        </code>
      </p>
    </details>
  )
}

export function Lesson() {
  const [window, change] = useState(20)
  const [batch, size] = useState(32)
  const labels = firstLabels(window, batch)
  const positives = labels.filter(Boolean).length
  return (
    <section className="paper lesson" id="pytorch">
      <div className="eyebrow">03 · Learn PyTorch</div>
      <h2>From a waveform to a training batch</h2>
      <p>
        Run the notebook on a CPU with five labeled simulations. The notebook checks the dataset before
        loading it, then trains two small models to find intended gestures.
      </p>
      <div className="inline-links">
        <a
          className="solid"
          target="_blank"
          href={'https://colab.research.google.com/github/' + notebook}
          rel="noreferrer"
        >
          <BookOpen size={16} />
          Open in Colab <ArrowUpRight size={15} />
        </a>
        <a target="_blank" href={root + notebook} rel="noreferrer">
          <Github size={16} />
          Preview notebook
        </a>
        <a href={teachingRelease} target="_blank" rel="noreferrer">
          Dataset bundle <ArrowUpRight size={15} />
        </a>
      </div>
      <div className="batch-grid">
        <div>
          <h3>Build a batch</h3>
          <p>
            Each channel produces 200 readings per second. Try changing the duration of each window and
            how many windows a model sees at once.
          </p>
          <div className="pick-batch">
            <label>
              Window
              <select
                aria-label="Window duration"
                value={window}
                onChange={(e) => change(+e.target.value)}
              >
                {sampleCounts.map((n) => (
                  <option value={n} key={n}>
                    {n * 5} ms
                  </option>
                ))}
              </select>
            </label>
            <label>
              Batch size
              <select aria-label="Batch size" value={batch} onChange={(e) => size(+e.target.value)}>
                {batchSizes.map((n) => (
                  <option key={n}>{n}</option>
                ))}
              </select>
            </label>
          </div>
        </div>
        <div className="tensor">
          <div className="tensor-shape" aria-label="Tensor shape" role="status">
            <span>
              <b>{batch}</b>windows
            </span>
            ×
            <span>
              <b>4</b>channels
            </span>
            ×
            <span>
              <b>{window}</b>samples
            </span>
          </div>
          <code>
            torch.Size([{batch}, 4, {window}])
          </code>
          <p>
            {(batch * 4 * window).toLocaleString('en-US')} readings ·{' '}
            {((batch * 4 * window * 4) / 1024).toLocaleString('en-US')} KiB as float32
          </p>
          <div className="batch-strip" aria-hidden="true">
            {labels.map((value, i) => (
              <span key={i} data-active={value} />
            ))}
          </div>
          <p role="status" className="batch-count">
            Quiet gestures ·{' '}
            <b>
              {positives} of {batch}
            </b>{' '}
            windows labeled positive
          </p>
        </div>
      </div>
      {positives === 0 && (
        <p className="empty-batch">
          The longest gesture lasts 190 ms. A 400 ms window needs at least 200 ms of gesture time for a
          positive label. Try 100 ms before training.
        </p>
      )}
      <Code width={window} count={batch} />
      <details className="lesson-results">
        <summary>Turn the four channels into music</summary>
        <p>
          Turn on Sound under the simulated traces, then choose Play all 4 channels. Each input controls
          one pitch, from CH1 through CH4 in order. Listen for C4, E4, G4 and C5. The volume follows 100
          ms blocks of raw signal amplitude. Start with your volume low.
        </p>
        <p>
          Run the sound notebook to make the same 24-second phrase. Try muting CH2 in the last exercise.
          The second cue stays at eight seconds, but its E4 disappears. Only the simulated signals drive
          the notes. The imported file preview stays silent.
        </p>
        <div className="inline-links">
          <a
            href="https://colab.research.google.com/github/davidtphung/BCI-HUD-UI/blob/claw/analysis/datasets/Ganglion-Sound.ipynb"
            target="_blank"
            rel="noreferrer"
          >
            Sound notebook <ArrowUpRight size={15} />
          </a>
          <a href={studio + 'videos/#channels'}>
            Watch the walkthrough <ArrowRight size={15} />
          </a>
        </div>
      </details>
      <details className="lesson-results">
        <summary>See the model results and their limits</summary>
        <p>
          Using 100 ms windows, we trained on Quiet gestures, Clean reference and Double taps. We kept
          the other two simulations for evaluation. The identical after recordings, lead-ins and
          calibration never entered training or evaluation.
        </p>
        <table aria-label="PyTorch simulation results">
          <thead>
            <tr>
              <th>Test</th>
              <th>Feature</th>
              <th>False alarms</th>
              <th>Missed</th>
              <th>F1</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Hum</td>
              <td>Peak</td>
              <td>224</td>
              <td>0</td>
              <td>0.222</td>
            </tr>
            <tr>
              <td>Hum</td>
              <td>Relative</td>
              <td>1</td>
              <td>4</td>
              <td>0.918</td>
            </tr>
            <tr>
              <td>Artifacts</td>
              <td>Peak</td>
              <td>9</td>
              <td>0</td>
              <td>0.877</td>
            </tr>
            <tr>
              <td>Artifacts</td>
              <td>Relative</td>
              <td>9</td>
              <td>0</td>
              <td>0.877</td>
            </tr>
          </tbody>
        </table>
        <p>
          Each test has 224 negative and 32 positive windows. Subtracting the median channel RMS from the
          peak helps with shared hum. Both models still mistake unwanted movements for gestures. F1
          balances precision and recall. These are simulated window counts. Several windows can belong to
          one click.
        </p>
        <a href={studio + 'datasets/#artifacts'}>
          Hear the unwanted clicks <ArrowRight size={15} />
        </a>
      </details>
      <p className="public-note">
        <strong>Want an example recorded on hardware?</strong> The last cell can fetch{' '}
        <a href={root + reference} rel="noreferrer" target="_blank">
          OpenBCI’s Cyton sample
        </a>
        . Its eight channels run at 250 Hz, with no gesture labels for this task. Keep personal
        recordings on your own computer.
      </p>
    </section>
  )
}
export function Sources() {
  return (
    <div className="channel-sources">
      <strong>Reference code</strong>
      <a href={root + gui} rel="noreferrer" target="_blank">
        OpenBCI GUI <ArrowUpRight size={14} />
      </a>
      <a href={root + 'OpenBCI/OpenBCI_Ganglion_Library'} rel="noreferrer" target="_blank">
        Ganglion firmware <ArrowUpRight size={14} />
      </a>
      <a href={root + 'brainflow-dev/brainflow'} rel="noreferrer" target="_blank">
        BrainFlow <ArrowUpRight size={14} />
      </a>
      <a
        href={root + 'davidtphung/BCI-HUD-UI/tree/claw/analysis/datasets'}
        rel="noreferrer"
        target="_blank"
      >
        Python tools <ArrowUpRight size={14} />
      </a>
    </div>
  )
}
