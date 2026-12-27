import { useEffect, useMemo, useState } from 'react'
import { createRoot } from 'react-dom/client'
import {
  ArrowRight,
  AudioLines,
  ChevronRight,
  CircleDot,
  FileCode2,
  Hand,
  Radio,
  Waves,
  Zap,
} from 'lucide-react'
import '@fontsource-variable/inter/index.css'
import '@fontsource-variable/jetbrains-mono/index.css'
import { ResearchCredit } from '../ui/ResearchCredit'
import { teachingRelease } from '../channels/links'
import { presets, simulate, type Preset } from './model'
import { Player } from './Player'
import { Compare, Checks, Exports } from './Tools'
import './datasets.css'

const offline =
  location.protocol === 'file:' || !!document.querySelector('meta[name=signal-lab-offline]')
const base = offline ? 'https://linked.davidtphung.com/' : '../'
const icons = [Waves, CircleDot, Zap, Radio, Hand]
function selected() {
  return presets.find((s) => '#' + s.id === location.hash)
}
function Lab() {
  const [preset, choose] = useState<Preset>(() => selected() ?? presets[0])
  const data = useMemo(() => simulate(preset), [preset])
  useEffect(() => {
    const onHash = () => {
      const item = selected()
      if (item) choose(item)
    }
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])
  const run = (item: Preset) => {
    choose(item)
    history.replaceState(null, '', '#' + item.id)
  }
  return (
    <>
      <header>
        <nav>
          <a href={base} className="brand">
            {offline ? (
              <AudioLines size={30} />
            ) : (
              <img src="../mark.svg" alt="" width="32" height="32" />
            )}
            Telepathy Studio
          </a>
          <a href={base + 'kit/'}>Mac kit</a>
          <a href={base + 'recorder/'}>
            Recorder <ArrowRight size={16} />
          </a>
        </nav>
      </header>
      <main>
        <div className="lead">
          <div>
            <div className="eyebrow">OpenBCI Ganglion · Simulated EMG</div>
            <h1>Signal datasets</h1>
            <p>
              Replay four channels at 200 Hz. See which gestures become clicks and hear the notes they
              play.
            </p>
          </div>
          <div className="data-links">
            <a className="jump" href={base + 'channels/'}>
              <Waves size={17} />
              Channel lab
            </a>
            <a className="jump" href="#formats">
              <FileCode2 size={17} /> Data &amp; formats
            </a>
          </div>
        </div>
        <div className="deck">
          <div className="choices">
            <div className="eyebrow">Choose a simulation</div>
            <div className="runs" role="group" aria-label="Select a simulation">
              {presets.map((item, i) => {
                const Icon = icons[i]
                return (
                  <button key={item.id} aria-pressed={preset.id === item.id} onClick={() => run(item)}>
                    <Icon size={20} />
                    <span>
                      {item.title}
                      <small>
                        CH{item.channel} · {item.notch} Hz
                      </small>
                    </span>
                    <ChevronRight size={16} />
                  </button>
                )
              })}
            </div>
            <select
              aria-label="Choose a simulation"
              value={preset.id}
              onChange={(e) => run(presets.find((s) => s.id === e.target.value)!)}
            >
              {presets.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.title}
                </option>
              ))}
            </select>
            <a className="send" href={base + '#dataset/' + preset.id}>
              Run in Spring Lab <ArrowRight size={16} />
            </a>
            <p className="subtle">14,240 samples per channel. No hardware or participant data.</p>
          </div>
          <Player data={data} key={preset.id} />
        </div>
        <Compare data={data} key={'compare' + preset.id} />
        <Checks data={data} key={'check' + preset.id} />
        <Exports data={data} base={base} />
        <div className="method">
          <strong>About these signals</strong>
          <p>
            Find both offline labs, the labeled sessions and the training notebook in the{' '}
            <a href={teachingRelease} target="_blank" rel="noreferrer">
              GitHub release <ArrowRight size={14} />
            </a>
            .
          </p>
          <p>
            <a href={base + 'channels/#pytorch'}>
              Learn PyTorch with these datasets <ArrowRight size={14} />
            </a>
          </p>
          <p>
            Each run uses the same generated inputs before and after calibration. A 50 or 60 Hz notch
            filter removes mains hum. The switch uses a 100 ms RMS window and a 350 ms lockout.
            Calibration places the threshold halfway between rest and activation. Fatigue requires a
            person’s rating and stays blank.
          </p>
          <p>
            These examples test software behavior. They cannot establish how well a person can use the
            switch.{' '}
            <a href={base + 'case-study/#session'}>
              Read the case study <ArrowRight size={14} />
            </a>
          </p>
        </div>
      </main>
      <footer>
        <ResearchCredit />
        <span>Independent research prototype · For nonclinical use</span>
      </footer>
    </>
  )
}

if (location.protocol !== 'http:' || location.host !== import.meta.env.PAGES_HOST)
  createRoot(document.getElementById('root')!).render(<Lab />)
