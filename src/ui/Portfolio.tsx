import {
  ArrowUpRight,
  AudioLines,
  ArrowRight,
  Code2,
  Cpu,
  Download,
  FileText,
  Github,
  Figma,
  AppWindow,
  Component,
  Layers3,
  Orbit,
  PanelsTopLeft,
  Terminal,
  Box,
} from 'lucide-react'
import type { FrameMeter } from '../engine/FrameMeter'
import type { Panel } from './Controls'
import type { ReactNode } from 'react'

export const repo = 'https://github.com/davidtphung/BCI-HUD-UI'
export const source = repo + '/blob/claw/'
export const figma =
  'https://raw.githubusercontent.com/davidtphung/BCI-HUD-UI/claw/docs/design/Telepathy-Studio.fig'
const engineering = 'Under the Hood & Deleted Ideas'
const code = [
  [
    Orbit,
    'Custom spring animator',
    '5 ms integration steps for position and velocity.',
    'src/engine/CustomSpringAnimator.ts#L1-L18',
  ],
  [
    Layers3,
    'Three.js / WebGPU · Reticle vertex shader',
    'Live tension deforms the reticle through a Three.js position node.',
    'src/shaders/ZeroHapticReticle.ts#L14-L29',
  ],
  [
    AppWindow,
    'SwiftUI · Native prototype',
    'The macOS lab passes its cursor and control state into a Metal view.',
    'macos-native/AtlasMac/Studio.swift#L12-L61',
  ],
  [
    Component,
    'Metal · Reticle shader',
    'The fragment shader draws the target and bends the cursor ring with tension.',
    'macos-native/AtlasMac/Reticle.metal#L4-L20',
  ],
  [
    Cpu,
    'C++20 DSP',
    'Four channels, a 50/60 Hz notch filter and a rolling RMS envelope. Compiled to WebAssembly.',
    'cpp/bci_dsp.cpp#L3-L32',
  ],
] as const

export function IdentityBar({ open }: { open: (p: Panel) => void }) {
  return (
    <div className="identity">
      <div className="shell">
        <div className="byline">
          <strong>David T Phung</strong>
          <span aria-hidden="true">|</span> <span>BCI Interaction Prototyping</span>
          <small>Independent concept</small>
        </div>
        <div className="identity-links">
          <button aria-haspopup="dialog" onClick={() => open('Portfolio')}>
            <PanelsTopLeft />
            Portfolio
          </button>
          <a className="return-study" href="./return/">
            <AudioLines aria-hidden="true" /> Return
          </a>
          <button aria-label={engineering} aria-haspopup="dialog" onClick={() => open(engineering)}>
            <Code2 />
            <span>
              Under the Hood<span className="long-label"> &amp; Deleted Ideas</span>
            </span>
          </button>
          <Proof href={repo}>
            <Github />
            GitHub
          </Proof>
          <Proof href={figma}>
            <Figma />
            Figma
          </Proof>
        </div>
      </div>
    </div>
  )
}

export function Proof({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer">
      {children}
      <ArrowUpRight size={15} aria-hidden="true" />
    </a>
  )
}

export function PortfolioPDF({ href }: { href: string }) {
  return (
    <div className="portfolio-pdf">
      <Proof href={href}>
        <FileText size={17} aria-hidden="true" />
        View one-page portfolio
      </Proof>
      <a href={href} download="David-T-Phung-Interaction-Design.pdf">
        <Download size={16} aria-hidden="true" />
        Download PDF
      </a>
    </div>
  )
}

export function Portfolio({
  lab,
  demo,
  engineeringPanel,
}: {
  lab: () => void
  demo?: () => void
  engineeringPanel: () => void
}) {
  return (
    <div className="proof">
      <div className="eyebrow">David T Phung &nbsp; / &nbsp; Selected work</div>
      <PortfolioPDF href="./portfolio.pdf" />
      <ol>
        <li>
          <div className="project-id">
            <Orbit />
            01 &nbsp; BCI interaction
          </div>
          <h3>Telepathy Studio</h3>
          <p>
            I built a cursor that responds to simulated neural input. Change its spring stiffness to see
            how the same input can produce a different selection time.
          </p>
          <div className="proof-links">
            <button onClick={demo ?? lab}>
              {demo ? 'Run the 10-second demo' : 'Open Spring Lab'}
              <ArrowRight size={15} />
            </button>
            <Proof href="./case-study/">Case study</Proof>
            <Proof href="./return/">Return · One-switch instrument</Proof>
            <Proof href="./usability/">Run a usability session</Proof>
            <button onClick={engineeringPanel}>
              Physics &amp; shaders
              <Code2 size={16} />
            </button>
          </div>
        </li>
        <li>
          <div className="project-id">
            <Terminal />
            02 &nbsp; Systems engineering
          </div>
          <h3>Ask DTP</h3>
          <p>
            Follow a streamed response from the first token to the last. Inspect provider routing, tokens
            per second and errors in the live telemetry.
          </p>
          <div className="proof-links">
            <Proof href="https://ask.davidtphung.com/technical">Explore live telemetry</Proof>
          </div>
        </li>
        <li>
          <div className="project-id">
            <Box />
            03 &nbsp; Spatial design
          </div>
          <h3>Physical-to-Digital Spatial Work</h3>
          <p>
            At Gruen Associates, I contributed to $125M+ in architectural project delivery. I bring that
            experience to interactive models of water systems and the mechanisms that turn signals into
            motion.
          </p>
          <div className="proof-links">
            <Proof href="https://waterworld.davidtphung.com/">Water Atlas Globe</Proof>
            <Proof href="https://whatisanactuator.davidtphung.com/">What Is an Actuator</Proof>
          </div>
        </li>
      </ol>
    </div>
  )
}

function FrameReadout({ meter }: { meter: FrameMeter }) {
  const sample = meter.read()
  return (
    <section className="frame-meter" aria-label="Live frame timing">
      <div className="frame-title">
        <i /> Live frame timing
      </div>
      <dl>
        <div>
          <dt>Frame rate</dt>
          <dd>
            {sample?.fps.toFixed(0) ?? '—'} <span>fps</span>
          </dd>
        </div>
        <div>
          <dt>Mean frame</dt>
          <dd>
            {sample?.mean.toFixed(2) ?? '—'} <span>ms</span>
          </dd>
        </div>
        <div>
          <dt>95th percentile</dt>
          <dd>
            {sample?.p95.toFixed(2) ?? '—'} <span>ms</span>
          </dd>
        </div>
      </dl>
      <svg viewBox="0 0 480 50" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 33.33H480 M0 16.67H480" stroke="#64718b" strokeDasharray="3 4" />
        {sample && (
          <polyline
            points={sample.samples
              .map(
                (v, i) =>
                  `${(i * 480) / Math.max(1, sample.samples.length - 1)},${Math.max(1, 50 - 2 * v)}`,
              )
              .join(' ')}
            fill="none"
            stroke="#70f0cd"
            strokeWidth="2"
          />
        )}
      </svg>
      <div className="frame-budget">60 fps · 16.67 ms &nbsp; / &nbsp; 120 fps · 8.33 ms</div>
      <small>
        Browser animation intervals over the last second. Dashed lines mark frame budgets. The plot caps
        at 25 ms.
      </small>
    </section>
  )
}

export function KilledIdeas() {
  return (
    <div className="cuts">
      <p>
        Three rejected defaults, checked retrospectively with the simulator and browser. These
        measurements describe the software. Participant testing is still open.
      </p>
      <ol>
        <li>
          <h4>
            Mandatory dwell <b>2.4 s waiting</b>
          </h4>
          <p>
            Even with perfect aim, three selections took 800 ms of dwell each. I made dwell optional so a
            switch can confirm sooner.
          </p>
        </li>
        <li>
          <h4>
            Always-on EEG traces <b>6 of 6 targets covered</b>
          </h4>
          <p>
            On a 390 × 844 phone viewport the expanded scope covered all six target centers. I kept a
            one-line signal strip and put the traces behind a toggle.
          </p>
        </li>
        <li>
          <h4>
            Bouncy cursor <b>37 → 5 px overshoot</b>
          </h4>
          <p>
            On a 100 px step, damping 8 carried the reticle back out of the target. I set damping to 18
            by default and kept the slider for experiments.
          </p>
        </li>
      </ol>
      <Proof href={source + 'docs/iterations/bench-checks.md'}>Reproduce the measurements</Proof>
    </div>
  )
}

export function Engineering({ meter }: { meter: FrameMeter }) {
  return (
    <div className="engineering">
      <FrameReadout meter={meter} />
      <h3>Source code</h3>
      <SourceLinks />
      <h3>Killed Ideas Log</h3>
      <KilledIdeas />
    </div>
  )
}

export function SourceLinks() {
  return (
    <div className="source-links">
      {code.map(([Icon, name, description, path]) => (
        <a href={source + path} key={path} target="_blank" rel="noopener noreferrer">
          <Icon size={20} />
          <span>
            <strong>{name}</strong>
            <small>{description}</small>
          </span>
          <ArrowUpRight size={16} />
        </a>
      ))}
    </div>
  )
}
