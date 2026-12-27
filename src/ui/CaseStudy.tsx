import { useState, useEffect } from 'react'
import { createRoot } from 'react-dom/client'
import { ArrowLeft, ArrowRight, Figma, Github } from 'lucide-react'
import '@fontsource-variable/inter/index.css'
import '@fontsource-variable/jetbrains-mono/index.css'
import '../styles.css'
import './portfolio.css'
import './case-study.css'
import { CustomSpringAnimator } from '../engine/CustomSpringAnimator'
import { springBench } from '../engine/springBench'
import { Proof, KilledIdeas, PortfolioPDF, SourceLinks, repo, source, figma } from './Portfolio'
import { KitStudies } from './KitStudies'
import { ResearchCredit } from './ResearchCredit'

// Replay the same one-dimensional input as the overshoot regression check.
function stepResponse(c: number) {
  const cursor = new CustomSpringAnimator()
  const values = [0]
  for (let i = 1; i <= 200; i++) values.push(cursor.next(100, { k: 180, c, m: 1 }))
  const peak = Math.max(...values)
  return { c, values, peak, offset: values.indexOf(peak) }
}
const traces = [stepResponse(8), stepResponse(18)]
function MotionPlot() {
  const [selected, select] = useState(1)
  const { peak, offset } = traces[selected]
  const x = (i: number) => 20 + i * 2.25
  const y = (px: number) => 208 - px * 1.3
  const label = Math.round(peak - 100) + ' px'
  return (
    <figure className="motion-plot">
      <div className="plot-head">
        <span>Peak overshoot</span>
        <strong>{label}</strong>
      </div>
      <svg
        viewBox="0 0 490 244"
        role="img"
        aria-label={'A 100 pixel step overshoots by ' + label + ' at damping ' + traces[selected].c}
      >
        <defs>
          <pattern id="dots" width="15" height="15" patternUnits="userSpaceOnUse">
            <circle cx="2" cy="2" r=".85" fill="#565674" />
          </pattern>
        </defs>
        <rect x="20" y="8" width="450" height="200" fill="url(#dots)" />
        <path d="M20 78H470" stroke="#60f4d2" strokeDasharray="4 4" />
        <text x="468" y="64" textAnchor="end" fill="#86ffe3">
          TARGET · 100 PX
        </text>
        <path d="M20 208H470" stroke="#6d698b" />
        {traces.map(({ c, values }, idx) => (
          <polyline
            key={c}
            points={values.map((v, i) => x(i) + ',' + y(v)).join(' ')}
            stroke={idx === selected ? '#c4aaff' : '#777499'}
            fill="none"
            strokeWidth={idx === selected ? 3.75 : 1.5}
          />
        ))}
        <circle cx={x(offset)} cy={y(peak)} r="6" fill="#fff" stroke="#7047f7" strokeWidth="3" />
        <text x="20" y="232">
          0 ms
        </text>
        <text x="245" y="232" textAnchor="middle">
          500 ms
        </text>
        <text x="470" y="232" textAnchor="end">
          1,000 ms
        </text>
      </svg>
      <figcaption>
        <span>Damping</span>
        {traces.map(({ c }, i) => (
          <button key={c} aria-pressed={selected === i} onClick={() => select(i)}>
            c = {c}
          </button>
        ))}
      </figcaption>
      <small>Simulated step · k = 180 · m = 1 · 5 ms updates</small>
    </figure>
  )
}

function ShiftBench() {
  const first = springBench[0].ms
  const last = springBench.at(-1)!.ms
  return (
    <figure className="shift-bench">
      <div className="bench-head">
        <span>Label shift</span>
        <strong>
          {first} → {last} ms
        </strong>
      </div>
      <ol aria-label="Eight simulator moves in order">
        {springBench.map(({ k, ms }) => (
          <li key={k} aria-label={`Starting stiffness ${k}, label shift ${ms} milliseconds`}>
            <b>{ms}</b>
            <i style={{ height: `${(ms / first) * 70}%` }} />
            <span>{k}</span>
          </li>
        ))}
      </ol>
      <div className="bench-axis">Stiffness (k) at the start of each move</div>
      <figcaption>
        <span>720 × 420 px · 45 ms latency · c = 18 · m = 1 · Magnetic targets on</span>
        The simulator measures cursor delay. Human reaction time is outside this test.
        <div className="proof-links">
          <Proof href={source + 'tests/spring-demo.test.ts'}>Check the measurements</Proof>
        </div>
      </figcaption>
    </figure>
  )
}

function CaseStudy() {
  useEffect(() => {
    const id = location.hash.slice(1)
    if (!id) return
    let disposed = false
    void document.fonts.ready.then(() => {
      if (!disposed && location.hash.slice(1) === id) document.getElementById(id)?.scrollIntoView()
    })
    return () => {
      disposed = true
    }
  }, [])
  return (
    <div className="case">
      <header>
        <div className="row">
          <a className="brand" href="../">
            <img src="../mark.svg" alt="" /> Telepathy Studio
          </a>
          <a className="to-lab" href="../">
            <ArrowLeft size={16} />
            Spring Lab
          </a>
        </div>
      </header>
      <article>
        <div className="case-hero">
          <div>
            <div className="eyebrow">Case study &nbsp; / &nbsp; Independent concept</div>
            <h1>When does a click feel complete?</h1>
            <p>
              Imagine lowering the volume with a single switch. The music is still loud. Has the system
              missed your click, or is the cursor still moving?
            </p>
            <div className="author">
              <strong>David T Phung</strong>Interaction design &amp; prototyping
            </div>
            <div className="proof-links">
              <a className="case-cta" href="../">
                Try the prototype <ArrowRight size={15} />
              </a>
              <a href="#openbci" className="to-lab">
                OpenBCI studies ↓
              </a>
              <a href="#session" className="to-lab">
                Session results ↓
              </a>
              <Proof href={repo}>
                <Github size={16} />
                GitHub
              </Proof>
              <Proof href={figma}>
                <Figma size={16} />
                Figma preview
              </Proof>
            </div>
            <PortfolioPDF href="../preview/?file=portfolio" />
          </div>
          <MotionPlot />
        </div>
        <section>
          <h2>
            <span>01</span>Separating intent from feedback
          </h2>
          <div>
            <p>
              I designed a BCI interaction prototype around three moments. A person begins to move, the
              reticle reaches a target, and the interface accepts a selection. A single completion time
              hides which part caused the wait.
            </p>
            <p>
              I sketched those moments on one timeline. A wireframe helped me check what the signal
              controls covered. To judge the motion itself I needed a working cursor. I built a 200 Hz
              simulator and a spring I could tune while aiming.
            </p>
            <div className="proof-links">
              <Proof href={source + 'docs/design/README.md'}>Design process &amp; Figma guide</Proof>
              <Proof href={source + 'docs/iterations/README.md'}>Prototype history</Proof>
            </div>
          </div>
        </section>
        <section>
          <h2>
            <span>02</span>What smoothing costs
          </h2>
          <div>
            <p>
              At a simulated 45 ms of latency, nine samples pass before the cursor responds. A soft
              spring adds more delay. In the ten-second demo I replay eight moves of equal distance while
              stiffness rises from 60 to 280. Label shift measures the time from modeled intent to first
              visible arrival.
            </p>
            <ShiftBench />
            <p>
              In <b>Raw vs Elastic</b>, you control the cursor. Select the mint target for 15 seconds
              with direct control and 15 with spring feedback. Both rounds use the same target sequence
              with added noise, latency and attraction turned off. Compare errors alongside speed.
              Practice in the first round can change performance in the second.
            </p>
            <a className="case-cta" href="../">
              Open Spring Lab <ArrowRight size={16} />
            </a>
          </div>
        </section>
        <section>
          <h2>
            <span>03</span>Designing a way out
          </h2>
          <div>
            <p>
              A cursor that keeps moving while someone rests can turn a pause into an unwanted command.
              In simulator free play, <b>Park</b> cancels pending input and suspends selection.{' '}
              <b>Recover</b> recenters the cursor and waits for new aim. Press P for either action.
            </p>
            <p>
              I also wanted to give a wrong click a consequence a person could hear. In Daily Life,
              record an eight-note loop with a single switch. Replace a note and listen again. During
              target practice, one-step undo keeps the original error in the log so I can still measure
              recovery.
            </p>
            <div className="proof-links">
              <a href="../#music">
                Make a melody <ArrowRight size={16} />
              </a>
            </div>
          </div>
        </section>
        <section id="evidence">
          <h2>
            <span>04</span>Three defaults I dropped
          </h2>
          <KilledIdeas />
        </section>
        <section>
          <h2>
            <span>05</span>From design to code
          </h2>
          <div>
            <p>
              In the browser, the spring drives a Three.js reticle that can run on WebGPU or WebGL 2. The
              separate macOS prototype explores the same visual cue through SwiftUI and Metal. The C++
              signal filter has its own tests.
            </p>
            <SourceLinks />
          </div>
        </section>
        <section className="related-decisions">
          <h2>
            <span>06</span>When input is ambiguous
          </h2>
          <div>
            <p>
              <Proof href="https://github.com/davidtphung/lantern-choir/blob/main/DESIGN.md">
                Lantern Choir
              </Proof>{' '}
              lets players match a pitch by humming or using the keyboard. A short tap leaves progress
              unchanged. I let players hold a note longer to change the sound without earning extra
              points.
            </p>
            <p>
              <Proof href="https://github.com/davidtphung/siteline-map/blob/claw/README.md">
                Siteline
              </Proof>{' '}
              uses the polygon someone draws to rank nearby places first. I mark states with missing well
              data using hatching and a label so an empty map doesn’t suggest there are no wells.
            </p>
          </div>
        </section>
        <section id="usability">
          <h2>
            <span>07</span>Can you resume without an extra click?
          </h2>
          <div>
            <p>
              Try the task yourself or invite a volunteer. Ask for consent before you begin. Play the
              same six notes twice, taking a break after the third note each time. What tells you that
              your next note registered?
            </p>
            <p>
              After each round, you can rate the difficulty and describe what happened. Between rounds,
              change one setting. Raise damping from <b>8 to 18</b> or increase the target radius by{' '}
              <b>40%</b>.
            </p>
            <p>
              Compare median time per note, misses and error rate before and after the change on your
              device. Ask permission before saving a volunteer’s results as a local JSON file and again
              before sharing them.
            </p>
            <p>
              <b>No participant results yet.</b> Practice can affect the second round, so a single
              comparison can’t tell us which design works best.
            </p>
            <div className="proof-links">
              <a className="case-cta" href="../usability/">
                Run a usability session <ArrowRight size={16} />
              </a>
              <Proof href={source + 'docs/study/README.md'}>Session guide</Proof>
            </div>
          </div>
        </section>
        <section>
          <h2>
            <span>08</span>What happens after the click?
          </h2>
          <div>
            <p>
              In Return, a single switch can play three chimes. A note can sound even when the instrument
              cannot confirm the strike. Try that fault, then explore how the touch cue works in the 3D
              concept.
            </p>
            <div className="proof-links">
              <a className="case-cta" href="../return/">
                Explore Return <ArrowRight size={16} />
              </a>
            </div>
          </div>
        </section>
        <KitStudies />
        <p className="disclosure">
          Independent design exploration by David T Phung. No affiliation with Neuralink. For simulation
          and prototyping only.
        </p>
      </article>
      <footer>
        <ResearchCredit />
        <a className="to-lab" href="../">
          Try Spring Lab
          <ArrowRight size={16} />
        </a>
      </footer>
    </div>
  )
}
if (location.protocol !== 'http:' || location.host !== import.meta.env.PAGES_HOST) {
  createRoot(document.getElementById('root')!).render(<CaseStudy />)
}
