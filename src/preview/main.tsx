import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import {
  ArrowLeft,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  FileText,
  Figma,
  PanelLeft,
  Plus,
  Minus,
  Scan,
  Sheet,
  Type,
} from 'lucide-react'
import '@fontsource-variable/inter/index.css'
import '@fontsource-variable/jetbrains-mono/index.css'
import library from './frames.json'
import './viewer.css'

const titles = {
  studio: 'Telepathy Studio.fig',
  return: 'Return.fig',
  case: 'Design case study',
  research: 'Research proposal',
  session: 'Session workbook',
  portfolio: 'David T Phung',
}
type Page = {
  title: string
  section: string
  file: string
  width: number
  height: number
  text: string
  links?: { href: string; name: string; rect: number[] }[]
}

const file = new URLSearchParams(location.search).get('file')
const key = file && Object.hasOwn(titles, file) ? (file as keyof typeof titles) : 'studio'
const studio = key === 'studio' || key === 'portfolio'
const design = key === 'studio' || key === 'return'
const pages: Page[] = library[key]
const kind = design ? 'Figma preview' : key === 'session' ? 'Workbook preview' : 'Document preview'
const unit = design ? 'frame' : key === 'session' ? 'sheet' : 'page'
const Icon = design ? Figma : key === 'session' ? Sheet : FileText
const path = (item: Page, small = false) => '../frames/' + item.file + (small ? '-sm' : '') + '.webp'
function indexFromHash() {
  const pos = Number(location.hash.slice(1)) - 1
  return Number.isInteger(pos) && pos >= 0 && pos < pages.length ? pos : 0
}
document.title = titles[key] + ' · ' + kind + ' · NLT143 RESEARCH'

function Viewer() {
  const [index, setIndex] = useState(indexFromHash)
  const [zoom, setZoom] = useState(1)
  const [rail, setRail] = useState(pages.length > 1)
  const [textView, setTextView] = useState(false)
  const [error, setError] = useState(false)
  const active = useRef<HTMLButtonElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const page = pages[index]
  const reading = Boolean(textView && page.text)
  const go = (value: number) => {
    if (value < 0 || value >= pages.length) return
    history.replaceState(null, '', '#' + (value + 1))
    setIndex(value)
    setTextView(false)
  }
  useEffect(() => {
    function change() {
      setIndex(indexFromHash())
    }
    function keys(e: KeyboardEvent) {
      if (e.metaKey || e.ctrlKey || e.altKey || e.shiftKey) return
      switch (e.key) {
        case 'ArrowRight':
          go(index + 1)
          break
        case 'ArrowLeft':
          go(index - 1)
          break
        case 'Home':
          go(0)
          break
        case 'End':
          go(pages.length - 1)
          break
        case 'Escape':
          setTextView(false)
          setZoom(1)
          break
        default:
          return
      }
      e.preventDefault()
    }
    window.addEventListener('hashchange', change)
    window.addEventListener('keydown', keys)
    return () => {
      window.removeEventListener('hashchange', change)
      window.removeEventListener('keydown', keys)
    }
  }, [index])
  useLayoutEffect(() => {
    active.current?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
  }, [index, rail])
  useLayoutEffect(() => {
    setZoom(1)
    setError(false)
    stage.current?.scrollTo(0, 0)
  }, [index, reading])
  const resize = (next: number) => {
    const node = stage.current
    if (!node) return
    const x = (node.scrollLeft + node.clientWidth / 2) / node.scrollWidth
    const y = (node.scrollTop + node.clientHeight / 2) / node.scrollHeight
    setZoom(next)
    requestAnimationFrame(() =>
      node.scrollTo(
        node.scrollWidth * x - node.clientWidth / 2,
        node.scrollHeight * y - node.clientHeight / 2,
      ),
    )
  }
  return (
    <div className={'viewer' + (rail ? ' rail-open' : '')}>
      <header>
        <a
          className="back"
          href={studio ? '../' : '../return/#previews'}
          aria-label={studio ? 'Back to Telepathy Studio' : 'Back to Return'}
        >
          <ArrowLeft size={18} />
          <span>{studio ? 'Telepathy Studio' : 'Return'}</span>
        </a>
        <div className="filename">
          <Icon size={21} aria-hidden />
          <div>
            <h1>{titles[key]}</h1>
            <small>{kind}</small>
          </div>
        </div>
        <a
          className="live"
          title={studio ? 'Open studio' : 'Play prototype'}
          href={studio ? '../' : '../return/play/'}
        >
          <span>{studio ? 'Open studio' : 'Play prototype'}</span>
          <ArrowUpRight size={16} aria-hidden />
        </a>
      </header>
      {rail && (
        <nav aria-label="Preview index">
          {pages.map((p, i) => (
            <div className="entry" key={p.file}>
              {pages[i - 1]?.section !== p.section && <h2>{p.section}</h2>}
              <button
                ref={i === index ? active : undefined}
                onClick={() => go(i)}
                aria-current={i === index ? 'page' : undefined}
                aria-label={i + 1 + '. ' + p.title}
              >
                <img src={path(p, true)} alt="" loading="lazy" />
                <span>{p.title}</span>
              </button>
            </div>
          ))}
        </nav>
      )}
      <main>
        <div className="caption">
          {pages.length > 1 && (
            <button
              onClick={() => setRail(!rail)}
              aria-label="Preview index"
              title="Toggle thumbnails"
              aria-pressed={rail}
            >
              <PanelLeft />
            </button>
          )}
          <div aria-live="polite">
            <span>{page.section}</span>
            <strong>{page.title}</strong>
          </div>
          {page.text && (
            <button
              className="read"
              aria-label="Read text"
              title="Text view"
              aria-pressed={reading}
              onClick={() => setTextView(!textView)}
            >
              <Type />
              <span>Text</span>
            </button>
          )}
        </div>
        <div className="stage" ref={stage} role="region" aria-label="Preview canvas" tabIndex={0}>
          {reading ? (
            <article key={page.file}>{page.text}</article>
          ) : (
            <div className="surface">
              <div
                className="artboard"
                key={page.file}
                style={{ '--ratio': page.width / page.height, '--zoom': zoom } as React.CSSProperties}
              >
                {!error ? (
                  <img
                    id="frame"
                    alt={page.section + ' · ' + page.title}
                    fetchPriority="high"
                    src={path(page)}
                    onError={() => setError(true)}
                    onDoubleClick={() => resize(zoom === 1 ? 2 : 1)}
                  />
                ) : (
                  <div role="alert">
                    Unable to load this {unit}. <button onClick={() => setError(false)}>Retry</button>
                  </div>
                )}
                {!error &&
                  page.links?.map(({ href, name, rect: [x, y, w, h] }, i) => (
                    <a
                      className="hotspot"
                      href={href}
                      key={i}
                      aria-label={name}
                      title={name}
                      style={{ left: x + '%', top: y + '%', width: w + '%', height: h + '%' }}
                    />
                  ))}
              </div>
            </div>
          )}
        </div>
        <footer>
          <a href="https://x.com/davidtphung" target="_blank" rel="noopener noreferrer">
            NLT143 RESEARCH
          </a>
          <div className="pager">
            {pages.length > 1 && (
              <button
                onClick={() => go(index - 1)}
                disabled={!index}
                aria-label="Previous page"
                title="Previous (←)"
              >
                <ChevronLeft />
              </button>
            )}
            <output aria-label="Position">
              {index + 1} <span>/</span> {pages.length}
            </output>
            {pages.length > 1 && (
              <button
                onClick={() => go(index + 1)}
                disabled={index === pages.length - 1}
                aria-label="Next page"
                title="Next (→)"
              >
                <ChevronRight />
              </button>
            )}
          </div>
          <div className="scale">
            {!reading && (
              <>
                <button onClick={() => resize(zoom - 0.5)} disabled={zoom <= 1} aria-label="Zoom out">
                  <Minus />
                </button>
                <button onClick={() => resize(1)} aria-label="Fit to screen" title="Fit to screen">
                  <Scan />
                  <span>{zoom === 1 ? 'Fit' : Math.round(zoom * 100) + '%'}</span>
                </button>
                <button onClick={() => resize(zoom + 0.5)} disabled={zoom >= 5} aria-label="Zoom in">
                  <Plus />
                </button>
              </>
            )}
          </div>
        </footer>
      </main>
    </div>
  )
}
if (location.protocol !== 'http:' || location.host !== import.meta.env.PAGES_HOST)
  createRoot(document.getElementById('root')!).render(<Viewer />)
