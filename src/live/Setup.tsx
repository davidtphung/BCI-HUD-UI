import { useState, useRef, useEffect, useLayoutEffect } from 'react'
import {
  Activity,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  ChevronDown,
  CircleDot,
  Cable,
  AudioLines,
  Headphones,
  Info,
  Play,
  Square,
  Menu,
  X,
  RotateCcw,
} from 'lucide-react'
import { BodyMap, CloseUp, labelFor, routeFor, sites } from './Anatomy'
import { CheckPanel } from './CheckPanel'
import { Monitor } from './audio'
import type { LiveSession } from './Session'
import { noteName } from './instrument'
import { packagedKit } from '../ui/packagedKit'
import './setup.css'

const doc =
  'https://github.com/OpenBCI/Documentation/blob/e168ecdce018c1d2ce7a4fa0c545c8def4776eec/website/docs/GettingStarted/Biosensing-Setups/02-EMG-Setup.md#obtain-emg-data-with-openbci-ganglion-board'
const routes = ['#setup', '#board', '#ch1', '#ch2', '#ch3', '#ch4', '#ground', '#signals']
export function setupRoute(hash: string) {
  return routes.includes(hash)
}
const groups = [
  { label: 'Hardware', items: [['#board', 'pcb', 'Ganglion', 'Pin guide']] },
  {
    label: 'Electrode placement',
    items: [
      ['#ch1', '0', 'Forearms', 'CH1 + CH2'],
      ['#ch3', '3', 'Biceps', 'CH3 + CH4'],
      ['#ground', '4', 'Ground', 'D_G · rear'],
    ],
  },
  {
    label: 'Four channels',
    items: [
      ['#signals', 'signal', 'Signal test', '24 seconds'],
      ['#play', 'music', 'Instrument', 'Play music'],
    ],
  },
]
function Brand() {
  return (
    <div className="identity-wrap">
      <a href="#setup" aria-label="Setup home" className="waveMark">
        <svg
          viewBox="0 0 36 36"
          fill="none"
          stroke="currentColor"
          strokeWidth="3.2"
          strokeLinecap="round"
        >
          <path d="M3 21v-8a3 3 0 0 1 6 0v10a3 3 0 0 0 6 0V7M21 29V13a3 3 0 0 1 6 0v10a3 3 0 0 0 6 0v-6" />
        </svg>
      </a>
      <div>
        <strong>NLT143 RESEARCH</strong>
        <a href="https://x.com/davidtphung" target="_blank" rel="noreferrer">
          @davidtphung <ArrowUpRight />
        </a>
      </div>
    </div>
  )
}
function Audition({ session: s }: { session: LiveSession }) {
  const [score, set] = useState(false)
  const [error, fail] = useState(false)
  const monitor = useRef<Monitor | null>(null)
  const timers = useRef<number[]>([])
  function stop() {
    timers.current.forEach(clearTimeout)
    timers.current = []
    monitor.current?.dispose()
    monitor.current = null
    set(false)
  }
  useEffect(() => {
    const esc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') stop()
    }
    window.addEventListener('keydown', esc)
    document.addEventListener('visibilitychange', stop)
    return () => {
      window.removeEventListener('keydown', esc)
      document.removeEventListener('visibilitychange', stop)
      stop()
    }
  }, [])
  async function play() {
    if (score) {
      stop()
      return
    }
    fail(false)
    const m = (monitor.current = new Monitor())
    set(true)
    try {
      await m.enable()
      if (m !== monitor.current) return
      ;[1, 2, 4, 8, 0, 3, 12, 0, 15, 15, 0].forEach((ch, i) =>
        timers.current.push(window.setTimeout(() => m.play(ch, s.settings), i * 335)),
      )
      timers.current.push(window.setTimeout(stop, 3800))
    } catch {
      stop()
      fail(true)
    }
  }
  return (
    <button className="demo" onClick={play}>
      {score ? <Square fill="currentColor" /> : <Play fill="currentColor" />}
      {error ? 'Retry audio' : score ? 'Stop sample' : 'Play sample'}
      <span>
        <Activity /> 4
      </span>
    </button>
  )
}
function MenuLinks() {
  const [open, toggle] = useState(false)
  const node = useRef<HTMLDivElement>(null)
  useEffect(() => {
    function outside(e: Event) {
      if (!node.current?.contains(e.target as Node)) toggle(false)
    }
    function close(e: KeyboardEvent) {
      if (e.key === 'Escape') toggle(false)
    }
    document.addEventListener('pointerdown', outside)
    document.addEventListener('focusin', outside)
    document.addEventListener('keydown', close)
    return () => {
      document.removeEventListener('pointerdown', outside)
      document.removeEventListener('focusin', outside)
      document.removeEventListener('keydown', close)
    }
  }, [])
  return (
    <div className="studioMenu" ref={node}>
      <button aria-label="Studio menu" aria-expanded={open} onClick={() => toggle(!open)}>
        <span>
          Studio <ChevronDown />
        </span>
        {open ? <X /> : <Menu />}
      </button>
      {open && (
        <div className="menuLinks" onClick={() => toggle(false)}>
          <a href="#setup">Electrode setup</a>
          <a href="#signals">Check channels</a>
          <a href="#play">Ganglion Live</a>
          <a href="#train">PyTorch guide</a>
          <a href="../kit/">Mac connection kit</a>
          <a href="../">Telepathy Studio</a>
        </div>
      )}
    </div>
  )
}
function Tiles() {
  return (
    <div className="atlas-tray">
      {groups.map(({ label, items }) => (
        <div key={label} className="atlas-group">
          <div className="bracket">{label}</div>
          {items.map(([url, img, name, line]) => (
            <a key={name} href={url}>
              <div className="still">
                {img.length === 1 ? (
                  <CloseUp site={+img} mini />
                ) : (
                  <img src={'../frames/emg-' + img + '.webp'} alt="" />
                )}
              </div>
              <strong>{name}</strong>
              <span>{line}</span>
            </a>
          ))}
        </div>
      ))}
    </div>
  )
}
function Welcome({ marked }: { marked: number[] }) {
  const count = marked.length
  const next = sites.findIndex(
    (_, i) => !marked.includes(2 * i) || (i < 4 && !marked.includes(2 * i + 1)),
  )
  return (
    <>
      <div className="atlas-hero">
        <div className="intro">
          <div className="atlas-kicker">OpenBCI · Electrode setup</div>
          <h1>Ganglion</h1>
          <p>
            Place <a href="#ch1">nine electrodes</a>, check <a href="#signals">four channels</a> and turn
            muscle signals into <a href="#play">live music</a> on your Mac.
          </p>
          <div className="atlas-actions">
            <a
              className="key-action"
              href={count === 0 ? '#board' : next < 0 ? '#signals' : routeFor(next)}
            >
              <CircleDot />
              {count === 9 ? 'View checks' : count ? 'Continue' : 'Start setup'}
            </a>
            <button onClick={() => (location.hash = 'signals')}>Test channels</button>
            <a href="../kit/">
              Mac kit <ArrowUpRight />
            </a>
          </div>
          <div className="intro-meta">
            {count ? count + ' of 9 pads marked' : 'Surface EMG'} ·{' '}
            {packagedKit ? 'Local kit' : 'Ganglion Live'} · 200 Hz{' '}
            <a href={doc} aria-label="OpenBCI EMG guide" target="_blank" rel="noreferrer">
              <Info />
            </a>
          </div>
        </div>
        <BodyMap />
      </div>
      <Tiles />
    </>
  )
}
function BoardMap() {
  return (
    <div className="pcb-guide">
      <img src="../frames/emg-pcb.webp" alt="Illustration of the Ganglion board" />
      <div className="pin-out">
        {sites.map((p, i) => (
          <a key={p.name} href={routeFor(i)}>
            <small>{i === 4 ? 'GROUND' : labelFor(i)}</small>
            {i === 4 ? (
              <strong>D_G</strong>
            ) : (
              <>
                <strong>+{i + 1}</strong>
                <strong>−{i + 1}</strong>
              </>
            )}
          </a>
        ))}
      </div>
      <p>Signal groups only · Match the labels printed on your board.</p>
    </div>
  )
}
function Placement({
  route,
  marked,
  mark,
  session: s,
}: {
  route: string
  marked: number[]
  mark: (next: number[]) => void
  session: LiveSession
}) {
  const n = routes.indexOf(route)
  const index = n - 2,
    board = n === 1,
    g = index === 4,
    arm = index < 2
  const pad = sites[index]
  const codes = g ? [8] : [2 * index, 2 * index + 1]
  const done = codes.every((x) => marked.includes(x))
  const next = routes[n + 1]
  const text = board
    ? 'Place electrodes'
    : g
      ? 'Test channels'
      : done
        ? 'Next site'
        : 'Mark placed & next'
  return (
    <div className="placement">
      <div className="stepper">
        <a href={routes[n - 1]}>
          <ArrowLeft /> {board ? 'Overview' : 'Back'}
        </a>
        <div>
          {routes.slice(1, -1).map((r, k) => (
            <a
              href={r}
              key={r}
              aria-current={route === r ? 'step' : undefined}
              aria-label={k === 0 ? 'Board' : sites[k - 1].name}
            >
              {k === 0 ? <Cable /> : labelFor(k - 1)}
            </a>
          ))}
        </div>
        <span>{marked.length} / 9 pads</span>
      </div>
      <div className="place-grid">
        <div className="place-copy">
          <div className="atlas-kicker">
            {board
              ? '01 · Prepare your board'
              : g
                ? '06 · Shared ground'
                : '0' + n + ' · ' + labelFor(index) + ' · ' + noteName(s.settings[index].midi)}
          </div>
          <h1>{board ? 'Wire the board' : pad.name}</h1>
          {board ? (
            <>
              <p>
                With the board off, set all four switches <b>up</b> for differential EMG. Snap nine gel
                pads onto their leads before applying them to skin.
              </p>
              <ul>
                <li>
                  Connect one pair to each numbered <b>+</b> and <b>−</b> input, 1 through 4.
                </li>
                <li>
                  Use the <b>bottom D_G</b> pin for the ninth lead, in the row nearest the table. Leave
                  REF unused.
                </li>
                <li>
                  Use battery power only. Disconnect electrodes before charging. Use intact skin and stop
                  if uncomfortable.
                </li>
              </ul>
            </>
          ) : (
            <>
              <p>
                {g
                  ? 'Place the shared ground on the bony point at the back of your left elbow. Avoid the soft crease on the inside.'
                  : arm
                    ? 'Support your arm with the palm up. Place both pads along the same fleshy muscle on the palm side of your forearm.'
                    : 'With your palm facing up, place both pads along the front of the upper arm over the same biceps muscle.'}
              </p>
              <div className="pad-list">
                {codes.map((code, j) => (
                  <label key={code}>
                    <input
                      type="checkbox"
                      checked={marked.includes(code)}
                      onChange={(e) =>
                        mark(e.target.checked ? [...marked, code] : marked.filter((k) => k !== code))
                      }
                    />
                    <b>{g ? 'D_G' : (j === 0 ? '+' : '−') + (index + 1)}</b>
                    {g
                      ? 'Back of left elbow'
                      : j === 0
                        ? arm
                          ? 'Toward your elbow'
                          : 'Toward your shoulder'
                        : arm
                          ? 'Toward your wrist'
                          : 'Toward your elbow'}
                  </label>
                ))}
              </div>
              <p className="place-tip">
                {g
                  ? 'Check all eight muscle pads and the ground lead before powering on. Confirm each response in OpenBCI GUI, then quit the GUI.'
                  : 'Leave space between pads. Avoid joints and tendons. The + and − order shown is one example. ' +
                    pad.gesture +
                    ' during the test.'}
              </p>
            </>
          )}
          <div className="atlas-actions">
            <button
              className="key-action"
              onClick={() => {
                if (!board) mark([...new Set([...marked, ...codes])])
                location.hash = next
              }}
            >
              {g && !done ? 'Mark & test channels' : text}
              <ArrowRight />
            </button>
            {!board && <a href={next}>Skip</a>}
          </div>
          <div className="intro-meta">
            {board ? (
              <a target="_blank" href={doc} rel="noreferrer">
                Read OpenBCI’s instructions <ArrowUpRight />
              </a>
            ) : (
              <>
                Example placement · Left and right are yours
                <br />
                Board off while placing pads · <a href="#board">Battery safety</a>
              </>
            )}
          </div>
        </div>
        <div className="place-art">{board ? <BoardMap /> : <CloseUp key={index} site={index} />}</div>
      </div>
    </div>
  )
}

export function Setup({ session: s, route }: { session: LiveSession; route: string }) {
  const marked = s.pads
  const mark = (next: number[]) => s.markPads(next)
  const [showAbout, setAbout] = useState(false)
  const home = route === '#setup',
    test = route === '#signals'
  const title = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    title.current?.focus({ preventScroll: true })
    setAbout(false)
  }, [route])
  return (
    <div className="gw" id={route.slice(1)} ref={title} tabIndex={-1}>
      <div className="gw-top">
        <Brand />
        {home && <Audition session={s} />}
        <MenuLinks key={route} />
      </div>
      <div className={'gw-body ' + (home ? 'is-landing' : '')} role="main">
        {home ? (
          <Welcome marked={marked} />
        ) : test ? (
          <CheckPanel session={s} count={marked.length} />
        ) : (
          <Placement route={route} marked={marked} mark={mark} session={s} />
        )}
      </div>
      <div className="gw-links">
        <a href="#setup" aria-current={home ? 'page' : undefined}>
          Overview
        </a>
        <a href="#board" aria-current={!test && !home ? 'page' : undefined}>
          Placement
        </a>
        <a href="#signals" aria-current={test ? 'page' : undefined}>
          <AudioLines /> Channels
        </a>
        <a href="#play">
          <Headphones /> Music
        </a>
        <button onClick={() => setAbout(!showAbout)} aria-expanded={showAbout}>
          <Info /> About
        </button>
      </div>
      {showAbout && (
        <div className="gw-about" role="region" aria-label="About the guide">
          <button aria-label="Close information" onClick={() => setAbout(false)}>
            <X />
          </button>
          <h2>About this guide</h2>
          <p>
            This example uses four surface muscle signals. A response check cannot verify electrode
            placement or measure impedance. Use a battery-powered board, disconnect electrodes before
            charging and stop if uncomfortable.
          </p>
          <p>
            <a href={doc} target="_blank" rel="noreferrer">
              OpenBCI EMG instructions
            </a>{' '}
            · <a href="#train">PyTorch guide</a> · <a href="../videos/#live">Walkthrough</a>
          </p>
          <p>
            Body model adapted from{' '}
            <a
              href="https://github.com/makehumancommunity/makehuman/blob/3c701a8e52f09e69922e8b598d23be2d7dfc49e3/makehuman/data/3dobjs/base.obj"
              rel="noreferrer"
              target="_blank"
            >
              MakeHuman hm08 (CC0)
            </a>
            . The board diagram is schematic.
          </p>
          {marked.length > 0 && (
            <button onClick={() => mark([])}>
              <RotateCcw /> Reset placement checklist
            </button>
          )}
        </div>
      )}
    </div>
  )
}
