import { useState, useEffect } from 'react'
import { createRoot } from 'react-dom/client'
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  AudioLines,
  type LucideIcon,
  CircleCheck,
  Fingerprint,
  Play,
  Radio,
  TriangleAlert,
} from 'lucide-react'
import '@fontsource-variable/inter/index.css'
import '@fontsource-variable/jetbrains-mono/index.css'
import { Files } from './Files'
import { Product } from './Product'
import { Evidence } from './Evidence'
import './return.css'

function Header() {
  return (
    <header className="wrap">
      <a className="brand" href="../" aria-label="NLT143 RESEARCH · Telepathy Studio">
        <svg viewBox="0 0 32 32" aria-hidden="true">
          <path d="M3 12v8m6-14v20m7-24v28m7-24v20m6-14v8" />
        </svg>
        NLT143 RESEARCH
      </a>
      <nav aria-label="Return">
        <a href="#case-study">Case study</a>
        <a href="#research">Research</a>
        <a href="#previews">Previews</a>
        <a href="../videos/#model">Videos</a>
      </nav>
      <a href="../" className="back">
        <ArrowLeft size={16} /> Telepathy Studio
      </a>
    </header>
  )
}

function Timeline() {
  const [missing, setMissing] = useState(false)
  const steps: [LucideIcon, string, string, string][] = [
    [Radio, '0 ms', 'Request sent', 'Play sends one note.'],
    [AudioLines, '180 ms', 'Simulated impact', 'The chime sounds.'],
    missing
      ? [TriangleAlert, '800 ms', 'Contact unknown', 'The deadline passes.']
      : [CircleCheck, '240 ms', 'Contact matched', 'The note and request ID match.'],
    missing
      ? [Fingerprint, 'No tap', 'Play locked', 'Check and reset without a retry.']
      : [Fingerprint, '35 ms pulse', 'Tap requested', 'Optional vibration on supported devices.'],
  ]
  return (
    <div className="trace">
      <div className="trace-head">
        <h3>Follow one strike</h3>
        <div className="toggle" role="group" aria-label="Compare simulated reports">
          <button aria-pressed={!missing} onClick={() => setMissing(false)}>
            Matched
          </button>
          <button aria-pressed={missing} onClick={() => setMissing(true)}>
            Report lost
          </button>
        </div>
      </div>
      <ol aria-live="polite" aria-atomic="true" data-fault={missing}>
        {steps.map(([Icon, time, event, description]) => (
          <li key={event}>
            <div>
              <Icon size={20} />
              <span>{time}</span>
            </div>
            <b>{event}</b>
            <p>{description}</p>
          </li>
        ))}
      </ol>
      <div className="trace-footer">
        <span>Simulation timing · Touch enabled</span>
        <a href="./play/">
          Try the fault in the prototype <ArrowRight size={17} />
        </a>
      </div>
    </div>
  )
}

function CaseStudy() {
  return (
    <article className="chapter" id="case-study">
      <div className="wrap">
        <div className="content">
          <div className="side">
            <span className="section-label">01 &nbsp; / &nbsp; Case study</span>
            <h2>Did my note land?</h2>
            <a className="inline" href="../preview/?file=case" target="_blank" rel="noopener noreferrer">
              Read all 15 slides <ArrowUpRight size={17} />
            </a>
          </div>
          <div className="narrative">
            <p className="lead">
              Imagine playing a phrase with a friend. You hear a note, but the instrument never confirms
              the strike. Would you play it again?
            </p>
            <p>
              In <a href="../case-study/">Spring Lab</a>, I could track a cursor down to the pixel. That
              trace couldn’t tell me if someone knew their action had registered. With a physical
              instrument, a second try can add an unwanted beat.
            </p>
          </div>
        </div>
        <Timeline />
        <div className="process">
          <figure>
            <img
              src="./close.webp"
              width="1080"
              height="1242"
              loading="lazy"
              alt="Close-up of the three modeled aluminum chime bars and the mint contact indicator on E4."
            />
            <figcaption>Detail &nbsp; / &nbsp; Contact indicator on E4</figcaption>
          </figure>
          <div className="narrative">
            <h3>Two presses, one note</h3>
            <p>
              A single stray press could make a sound. A long hold would set the pace. Instead, the first
              press stages a note silently. The second sends it. Cancel clears the choice. Park lets you
              rest.
            </p>
            <h3>A suggestion you can ignore</h3>
            <p>
              The guide follows a simple C, E, G pattern. It can suggest E while you choose G. With
              one-switch scanning, G comes into focus three seconds after C. That delay matters when you
              want to play on the beat.
            </p>
            <h3>One meaning for touch</h3>
            <p>
              A tap means the instrument reported contact on the requested bar. The browser can request
              vibration, but it can’t verify what you felt. Without a matching report, play pauses until
              you check and reset.
            </p>
            <a href="./play/" className="inline">
              Play a phrase <ArrowRight size={17} />
            </a>
          </div>
        </div>
      </div>
    </article>
  )
}

function ReturnStudy() {
  useEffect(() => {
    if (location.hash === '#downloads') history.replaceState(null, '', '#previews')
    if (['#product', '#previews', '#case-study', '#research'].includes(location.hash)) {
      document.getElementById(location.hash.slice(1))?.scrollIntoView()
    }
  }, [])
  return (
    <>
      <Header />
      <main>
        <section className="wrap hero">
          <div className="intro">
            <span className="section-label">
              <i /> Independent design study
            </span>
            <h1>
              Return<span>.</span>
            </h1>
            <p className="subtitle">A one-switch instrument for making music through sound and touch.</p>
            <p>
              Play three simulated chimes with a keyboard, switch or touchscreen. On supported devices,
              turn on vibration for a tap when contact is confirmed.
            </p>
            <div className="actions">
              <a className="cta" href="./play/">
                <Play size={17} fill="currentColor" />
                Play prototype
              </a>
              <a className="secondary" href="#case-study">
                Case study <ArrowRight size={17} />
              </a>
            </div>
            <div className="author">
              David T Phung{' '}
              <a href="https://x.com/davidtphung" target="_blank" rel="noopener noreferrer">
                @davidtphung <ArrowUpRight size={14} />
              </a>
            </div>
          </div>
          <Product />
        </section>
        <CaseStudy />
        <Evidence />
        <div className="boundary">
          <div className="wrap content">
            <div className="side">
              <span className="section-label">Input design</span>
              <h2>Where does a brain signal fit?</h2>
            </div>
            <div className="narrative">
              <p className="lead">
                Return starts with a switch event. A future neural decoder would have to distinguish an
                intentional selection from rest.
              </p>
              <p>
                Telepathy Studio’s four-channel Ganglion bridge can use muscle or eye signals as
                switches. Those signals differ from brain recordings. Return itself uses no neural data.
                A first decoder study would count unintended activations during silence with the striker
                disconnected.
              </p>
              <a className="inline" href="../#music">
                Explore Telepathy Studio’s music maker <ArrowRight size={17} />
              </a>
            </div>
          </div>
        </div>
        <Files />
      </main>
      <footer className="wrap">
        <span>© David T Phung · NLT143 RESEARCH</span>
        <a href="../">
          <ArrowLeft size={15} /> Telepathy Studio
        </a>
        <a
          href="https://github.com/davidtphung/BCI-HUD-UI/tree/claw/src/return"
          target="_blank"
          rel="noopener noreferrer"
        >
          Source on GitHub <ArrowUpRight size={15} />
        </a>
      </footer>
    </>
  )
}
if (location.protocol !== 'http:' || location.host !== import.meta.env.PAGES_HOST) {
  createRoot(document.getElementById('root')!).render(<ReturnStudy />)
}
