import { useLayoutEffect, useMemo, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { ArrowRight, BookOpen, Download, ScanLine, AudioLines, CirclePlay } from 'lucide-react'
import { offline, studio } from './links'
import '@fontsource-variable/inter/index.css'
import '@fontsource-variable/jetbrains-mono/index.css'
import { ResearchCredit } from '../ui/ResearchCredit'
import { channelNumbers, recorderSettings } from '../recorder/Rehearsal'
import { ChannelTable } from '../recorder/ChannelTable'
import type { Settings } from '../recorder/protocol'
import { guiText } from '../datasets/openbci'
import { routingSweep } from './sweep'
import { cases, makeTrace, windowSignals, type Scenario } from './model'
import { Scope } from './Scope'
import { LocalFile } from './LocalFile'
import { Wiring, Lesson, Sources } from './Guide'
import '../datasets/datasets.css'
import './channels.css'

function Channels() {
  const [settings, setSettings] = useState(() => recorderSettings(location.search))
  const { channel, notch } = settings
  const [scene, setScene] = useState<Scenario>('clean')
  const [tour, tourMode] = useState(false)
  const simulation = useMemo(() => makeTrace(settings, scene), [settings, scene])
  const signals = useMemo(() => windowSignals(simulation.frames, notch), [simulation, notch])
  const recorder = studio + 'recorder/?channel=' + channel + '&notch=' + notch + '#signal-check'
  function select(channel: Settings['channel']) {
    tourMode(false)
    setSettings({ channel, notch })
  }

  useLayoutEffect(() => {
    if (!location.hash) return
    document.getElementById(location.hash.slice(1))?.scrollIntoView()
  }, [])
  function save(all = false) {
    const id = (all ? 'routing' : 'ch' + channel + '-' + scene) + '-' + notch + 'hz'
    const file = new Blob([all ? routingSweep(notch).txt : guiText(simulation.frames, id)], {
      type: 'text/plain',
    })
    const a = document.createElement('a')
    a.download = 'simulated-' + id + '-openbci.txt'
    a.href = URL.createObjectURL(file)
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 3000)
  }
  return (
    <>
      <header>
        <nav>
          <a className="brand" href={studio}>
            {offline ? (
              <AudioLines size={30} />
            ) : (
              <img src="../mark.svg" width="32" height="32" alt="" />
            )}
            Telepathy Studio
          </a>
          <a href={studio + 'datasets/'}>Datasets</a>
          <a href={studio + 'kit/'}>
            Mac kit <ArrowRight size={15} />
          </a>
        </nav>
      </header>
      <main className="channel-lab">
        <div className="lead">
          <div>
            <div className="eyebrow">OpenBCI Ganglion · Four-channel EMG</div>
            <h1>Channel lab</h1>
            <p>
              Rehearse a switch or <a href={studio + 'live/'}>play four notes in Ganglion Live</a>.
            </p>
          </div>
          <div className="jump-links">
            <a href={studio + 'videos/#channels'} className="jump">
              <CirclePlay size={16} />
              Watch · 59s
            </a>
            <a href="#inspect" className="jump">
              <ScanLine size={16} />
              <span>
                Inspect<span className="link-extra"> a file</span>
              </span>
            </a>
            <a href="#pytorch" className="jump">
              <BookOpen size={16} />
              <span>
                <span className="link-extra">Learn </span>PyTorch
              </span>
            </a>
          </div>
        </div>
        <section className="channel-deck" aria-label="Channel simulator">
          <div className="channel-controls">
            <div className="eyebrow">01 · Simulate an input</div>
            <div className="channel-buttons" role="group" aria-label="Muscle channel">
              {channelNumbers.map((n) => (
                <button key={n} aria-pressed={channel === n} onClick={() => select(n)}>
                  CH{n}
                </button>
              ))}
            </div>
            <label>
              Signal condition
              <select
                value={scene}
                onChange={(e) => {
                  tourMode(false)
                  setScene(e.target.value as Scenario)
                }}
              >
                {Object.entries(cases).map(([id, [title]]) => (
                  <option key={id} value={id}>
                    {title}
                  </option>
                ))}
              </select>
            </label>
            <div className="channel-notch">
              <span>Notch filter</span>
              <div role="group" aria-label="Notch filter">
                {([50, 60] as const).map((hz) => (
                  <button
                    key={hz}
                    aria-pressed={notch === hz}
                    onClick={() => {
                      tourMode(false)
                      setSettings({ channel, notch: hz })
                    }}
                  >
                    {hz} Hz
                  </button>
                ))}
              </div>
            </div>
            <div className="channel-selected" role="status">
              <strong>
                CH{channel} <ArrowRight size={15} /> EXG Channel {channel - 1}
              </strong>
              <span>
                Pair +{channel} / −{channel} · Array index {channel - 1}
              </span>
            </div>
            <button
              className="solid"
              onClick={() => {
                if (tour) tourMode(false)
                else {
                  setScene('clean')
                  setSettings({ channel: 1, notch })
                  tourMode(true)
                }
              }}
            >
              {tour ? 'Stop walkthrough' : 'Play all 4 channels'}
              {!tour && <ArrowRight size={16} />}
            </button>
          </div>
          <Scope
            signals={signals}
            selected={channel}
            preview
            onChannel={select}
            autoPlay={tour}
            onFinish={() => {
              if (!tour) return
              if (channel === 4) tourMode(false)
              else setSettings({ channel: channelNumbers[channel], notch })
            }}
          />
        </section>
        <section className="paper readings">
          <div>
            <h2>Read the response</h2>
            <p>{cases[scene][1]}</p>
            <p className="fine">
              Each value is the median of fifteen filtered 100 ms RMS windows. The first half-second of
              each phase is skipped.
            </p>
            <div className="inline-links">
              <a href="#kit">
                Prepare the kit <ArrowRight size={15} />
              </a>
              <button onClick={() => save()}>
                <Download size={15} />
                Save simulated TXT
              </button>
            </div>
          </div>
          <ChannelTable result={simulation.result} channel={channel} />
        </section>
        <Wiring channel={channel} onChannel={select} recorder={recorder} />
        <div className="sweep-link">
          <p>
            <strong>Check all four routes in OpenBCI GUI.</strong> Choose Playback and select the
            simulated 24-second file. Markers 1–4 indicate the start of each hold cue.
          </p>
          <button className="jump" onClick={() => save(true)}>
            <Download size={15} />
            Save four-channel test
          </button>
        </div>
        <LocalFile notch={notch} />
        <Lesson />
        <Sources />
      </main>
      <footer>
        <ResearchCredit />
        <span>Independent research prototype · For nonclinical use</span>
      </footer>
    </>
  )
}

if (location.protocol !== 'http:' || location.host !== import.meta.env.PAGES_HOST)
  createRoot(document.getElementById('root')!).render(<Channels />)
