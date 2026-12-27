import { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { ArrowLeft, ArrowUpRight, Play, ChevronRight, Film } from 'lucide-react'
import '@fontsource-variable/inter/index.css'
import '@fontsource-variable/jetbrains-mono/index.css'
import films from './films.json'
import './films.css'

const activeIndex = () =>
  Math.max(
    0,
    films.findIndex((f) => f.id === location.hash.slice(1)),
  )
function Screening() {
  const [index, setIndex] = useState(activeIndex)
  const [time, setTime] = useState(0)
  const [ended, setEnded] = useState(false)
  const film = films[index]
  const next = films[(index + 1) % films.length]
  const base = '../walkthroughs/' + film.id
  const caption = film.steps.filter((s) => time >= s.at).at(-1)
  useEffect(() => {
    const load = () => {
      setIndex(activeIndex())
      setTime(0)
      setEnded(false)
      window.scrollTo(0, 0)
    }
    window.addEventListener('hashchange', load)
    return () => window.removeEventListener('hashchange', load)
  }, [])
  useEffect(() => {
    document.title = film.title + ' · Interaction films'
  }, [film])
  return (
    <>
      <header>
        <a href="../">
          <ArrowLeft size={17} />
          Telepathy Studio
        </a>
        <b>NLT143 RESEARCH</b>
      </header>
      <main>
        <div className="kicker">
          <Film size={16} /> Interaction films <span>/</span> {String(index + 1).padStart(2, '0')} of{' '}
          {String(films.length).padStart(2, '0')}
        </div>
        <div className="heading">
          <h1>{film.title}</h1>
          <a href={film.href} className="action">
            Try it live <ArrowUpRight size={16} />
          </a>
        </div>
        <div className="layout">
          <section aria-label="Walkthrough">
            <div className="player">
              <video
                key={film.id}
                src={base + '.mp4'}
                className={['channels', 'live'].includes(film.id) ? 'wide-film' : undefined}
                controls
                playsInline
                preload="none"
                controlsList="nodownload"
                poster={base + '.webp'}
                aria-label={film.title}
                onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
                onEnded={() => setEnded(true)}
                onPlay={() => setEnded(false)}
              >
                <track kind="captions" src={base + '.vtt'} srcLang="en" label="English" />
              </video>
              <div className="cue">
                <span>
                  {Math.floor(time / 60)}:{String(Math.floor(time % 60)).padStart(2, '0')}
                </span>
                {ended ? (
                  <a href={'#' + next.id}>
                    Next · {next.title} <ChevronRight size={16} />
                  </a>
                ) : (
                  caption?.line
                )}
              </div>
            </div>
            <p>{film.description}</p>
            {film.id === 'live' && (
              <div className="film-lessons">
                <a href="../live/#connect">
                  Connect your kit <ArrowUpRight size={15} />
                </a>
                <a href="../live/#train">
                  Train with PyTorch <ArrowUpRight size={15} />
                </a>
              </div>
            )}
            {film.id === 'channels' && (
              <div className="film-lessons">
                <a href="../channels/#pytorch">
                  Build a batch <ArrowUpRight size={15} />
                </a>
                <a
                  href="https://colab.research.google.com/github/davidtphung/BCI-HUD-UI/blob/claw/analysis/datasets/Ganglion-Sound.ipynb"
                  target="_blank"
                  rel="noreferrer"
                >
                  Sound notebook <ArrowUpRight size={15} />
                </a>
              </div>
            )}
            <details>
              <summary>Walkthrough transcript</summary>
              {film.steps.map((s) => (
                <div className="line" key={s.at}>
                  <span>
                    0:{s.at < 10 ? '0' : ''}
                    {s.at}
                  </span>
                  {s.line}
                </div>
              ))}
            </details>
          </section>
          <nav aria-label="All walkthroughs">
            {films.map((f, i) => (
              <a
                className="item"
                key={f.id}
                href={'#' + f.id}
                aria-current={index === i ? 'page' : undefined}
              >
                <img width="100" height="62" src={'../walkthroughs/' + f.id + '.webp'} alt="" />
                <div>
                  <small>
                    {f.category} · {f.duration}s
                  </small>
                  <strong>{f.title}</strong>
                </div>
                {index === i ? <Play size={14} fill="currentColor" /> : <ChevronRight size={15} />}
              </a>
            ))}
          </nav>
        </div>
      </main>
      <footer>
        Scripted interactions with simulated inputs
        <span>
          David T Phung · <a href="https://x.com/davidtphung">@davidtphung</a>
        </span>
      </footer>
    </>
  )
}
if (location.protocol !== 'http:' || location.host !== import.meta.env.PAGES_HOST)
  createRoot(document.getElementById('root')!).render(<Screening />)
