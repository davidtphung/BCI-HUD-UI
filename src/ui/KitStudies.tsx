import { useEffect, useState } from 'react'
import { ArrowRight } from 'lucide-react'
import { OpenReport, Report } from '../recorder/Report'
import { takeSummary } from '../recorder/files'
import { example } from '../recorder/practice'
import type { Summary } from '../recorder/protocol'
import { Detector } from '../engine/dsp'

// A controlled envelope with one unintended excursion and three requested gestures.
// Feed 5 ms values to the same rising-edge detector used by the board.
const values = Array.from({ length: 800 }, (_, i) => {
  const peak = (at: number, uv: number) => uv * Math.exp(-(((i - at) / 34) ** 2))
  return 4 + peak(110, 6) + peak(295, 14) + peak(485, 21) + peak(683, 13)
})
function SwitchStudy() {
  const [threshold, choose] = useState(14)
  const detector = new Detector()
  detector.status = 'Calibrated'
  detector.threshold = threshold
  const hits = values.flatMap((v, i) => (detector.step(5 * i, v, 0) ? [i] : []))
  const errors = hits.filter((i) => i < 200).length
  const x = (i: number) => 20 + i * 0.55
  const y = (v: number) => 150 - v * 5
  const score = hits.length - errors + '/3 intended · ' + errors + ' extra'
  return (
    <figure className="motion-plot kit-plot">
      <div className="plot-head">
        <span>Detected clicks</span>
        <strong aria-live="polite">{score}</strong>
      </div>
      <svg
        viewBox="0 0 480 184"
        role="img"
        aria-label={'One unintended peak, then three gestures. ' + score}
      >
        {['Noise', 'Gesture 1', 'Gesture 2', 'Gesture 3'].map((name, i) => (
          <g key={name}>
            <rect
              x={x(i * 200)}
              width="108"
              y="10"
              height="140"
              rx="4"
              fill={i === 0 ? '#ff967e16' : '#ffffff06'}
            />
            <text x={x(i * 200) + 54} textAnchor="middle" y="174">
              {name}
            </text>
          </g>
        ))}
        <path
          stroke="#c8adff"
          strokeWidth="2"
          strokeDasharray="4 4"
          d={'M20 ' + y(threshold) + 'h440'}
        />
        <polyline
          points={values.map((v, i) => x(i) + ',' + y(v)).join(' ')}
          fill="none"
          stroke="#77efda"
          strokeWidth="2.6"
        />
        {hits.map((i) => (
          <circle key={i} cx={x(i)} cy={y(values[i])} r="5" fill={i < 200 ? '#ffa990' : 'white'} />
        ))}
      </svg>
      <figcaption>
        <span>Threshold</span>
        {[8, 14, 20].map((v) => (
          <button key={v} aria-pressed={threshold === v} onClick={() => choose(v)}>
            {v} µV
          </button>
        ))}
      </figcaption>
      <small>Simulated EMG envelope · 4 seconds · 200 Hz · dots mark accepted clicks</small>
    </figure>
  )
}

function ScanStudy() {
  const [speed, set] = useState(800)
  return (
    <figure className="shift-bench kit-scan">
      <div className="bench-head">
        <span>Time for one cycle</span>
        <strong>{speed} ms / item</strong>
      </div>
      {[22, 8].map((n) => (
        <div key={n}>
          <div className="scan-bar">
            <span>{n === 22 ? 'All controls' : 'Note pads'}</span>
            <b>{((n * speed) / 1000).toFixed(1)} s</b>
          </div>
          <svg viewBox="0 0 438 20" aria-hidden="true">
            {Array.from({ length: n }, (_, i) => (
              <rect
                key={i}
                width="16"
                height="20"
                x={20 * i}
                rx="3"
                fill={n === 22 ? '#9c92cb' : '#6137df'}
              />
            ))}
          </svg>
        </div>
      ))}
      <label>
        Scan interval
        <input
          aria-label="Scan interval"
          type="range"
          min="300"
          max="2000"
          step="50"
          value={speed}
          onChange={(e) => set(+e.target.value)}
        />
      </label>
      <figcaption>
        Calculated from the empty music editor. Each block is one enabled button. Undo and Save WAV
        become available as you record.
      </figcaption>
    </figure>
  )
}

function SessionStudy() {
  const [result, set] = useState<Summary | null>(() => takeSummary())
  const [sample] = useState(example)
  useEffect(() => {
    const clear = () => set(null)
    window.addEventListener('pagehide', clear)
    return () => window.removeEventListener('pagehide', clear)
  }, [])
  return (
    <section id="session">
      <h2>
        <span>11 / OpenBCI · Recorded sessions</span>What changed after calibration?
      </h2>
      <div>
        <p>
          A lower switch threshold can recover quiet gestures. It can also play a note when a musician
          intended silence. <a href="../kit/#switch">Try the quiet pulse</a>, calibrate the example and
          play it again. The samples stay the same. Only the threshold changes.
        </p>
        <p>
          Use the same muscle channel for two rounds of eight cues and sixteen music steps. Start with a
          fixed 40 µV threshold. Between rounds, measure five seconds each of rest and gentle activation.
          Rate fatigue before and after each round if you want to track effort. The optional{' '}
          <a href="../recorder/#signal-check">six-second signal check</a> lets you rehearse the movement
          without adding it to the results.
        </p>
        <div className="proof-links rec-study-links">
          <a className="case-cta" href="../recorder/">
            Open session recorder <ArrowRight size={16} />
          </a>
          <a href="../kit/">
            Mac connection kit &amp; setup guide <ArrowRight size={16} />
          </a>
          <OpenReport load={(review) => set(review.summary)} />
          <a href="../datasets/">
            Run simulated datasets <ArrowRight size={16} />
          </a>
          <a href="../channels/#pytorch">
            Try the PyTorch lesson <ArrowRight size={16} />
          </a>
          {result && (
            <button className="report-link" onClick={() => set(null)}>
              Clear local results
            </button>
          )}
        </div>
        <p className="session-disclosure">
          {result
            ? 'You are viewing a private summary in this tab. File source labels are supplied by the file. Nothing has been published.'
            : 'The example below replays identical simulated gestures at both thresholds. Open a session JSON to replace it locally. No participant data is published.'}
        </p>
        <Report
          key={result ? 'loaded' : 'example'}
          summary={result ?? sample}
          caseStudy
          imported={!!result}
        />
        <p>
          Compare missed cues with extra clicks before deciding which setting to keep. If more notes
          register but fatigue increases, ask which version the player would use again. One session
          cannot establish a clinical benefit.
        </p>
      </div>
    </section>
  )
}

export function KitStudies() {
  return (
    <>
      <section id="openbci">
        <h2>
          <span>09 / OpenBCI · Target selection</span>Can one gesture produce just one click?
        </h2>
        <div>
          <p>
            A person who can briefly tense a muscle may still struggle to aim a cursor. In WebGrid, a
            highlight moves between targets. A muscle contraction selects the highlighted target.
          </p>
          <p>
            Too sensitive, and a small disturbance selects a tile. Too strict, and a lighter gesture
            disappears. Try each threshold on the same four seconds of simulated input.
          </p>
          <SwitchStudy />
          <p>
            The prototype learns a threshold from rest and activity, waits for release, then ignores
            repeat clicks for 350 ms. Blink input starts off so a second channel cannot silently add
            clicks.
          </p>
          <p>
            <b>Try it on the kit.</b> Calibrate, rest for ten seconds and check for stray clicks. Reset
            the count and try three gestures. Then choose Scan targets and run a 20-second trial. Compare
            false clicks and selection time at two scan speeds.
          </p>
          <a className="case-cta" href="../#openbci">
            Set up the Ganglion <ArrowRight size={16} />
          </a>
        </div>
      </section>
      <section id="note-scan">
        <h2>
          <span>10 / OpenBCI · Music</span>How long until the next note?
        </h2>
        <div>
          <p>
            Imagine missing G while recording a phrase. In the full editor, the highlight passes the
            sequencer and transport controls before G comes back. A musician who uses a single switch has
            to wait through every step.
          </p>
          <ScanStudy />
          <p>
            Scanning just the eight pads shortens the cycle. The tradeoff is access to Record, Undo and
            playback. Keep the full scan when working independently, or have a partner set up recording
            before switching to pads.
          </p>
          <p>
            <b>Try it on the kit.</b> Choose Scan notes. Play C, E, G and C′ twice, once with each scan
            mode. Keep the interval fixed. Count missed notes and extra activations, time each phrase and
            ask which pace felt sustainable.
          </p>
          <p>
            These are engineering examples and proposed usability tasks. The charts contain no
            participant or patient data. The kit uses surface muscle signals, with optional eye-movement
            input.
          </p>
          <div className="proof-links">
            <a href="../#openbci" className="case-cta">
              Set up note scanning <ArrowRight size={16} />
            </a>
            <a className="to-lab" href="../#music">
              Play without a board
            </a>
          </div>
        </div>
      </section>
      <SessionStudy />
      <section id="pinch">
        <h2>
          <span>12 / Camera · Pinch to click</span>Can the pointer stay still during a pinch?
        </h2>
        <div>
          <p>
            Bringing the thumb and index finger together moves the fingertip. If the pointer follows it
            all the way, a click can land on the neighboring note. The prototype holds the most recent
            open-hand aim during the pinch.
          </p>
          <p>
            Try aiming with your head, then with your index finger. Start with one open hand in view.
            Touch thumb to index, hold, then release. The test counter should advance once per pinch.
            Losing sight of the hand requires an open hand again.
          </p>
          <a className="case-cta" href="../#camera">
            Try camera controls <ArrowRight size={16} />
          </a>
        </div>
      </section>
    </>
  )
}
