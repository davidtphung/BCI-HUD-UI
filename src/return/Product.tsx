import { useEffect, useRef, useState } from 'react'
import { Box, RotateCcw, Image, LoaderCircle } from 'lucide-react'
import type { mountModel } from './model'

const views = [
  ['hero', 'Assembled', 'Three brushed metal chimes, a violet Park button and a wired tactile puck.'],
  ['top', 'Top view', 'The switch sits beside three bars of decreasing length.'],
  ['components', 'Exploded', 'The bars lift to reveal separate striker and sensor positions.'],
  ['touch', 'Touch puck', 'A wired puck with a raised pulse mark, separate from the instrument.'],
] as const

type Controller = Awaited<ReturnType<typeof mountModel>>
export function Product() {
  const [index, setIndex] = useState(0)
  const [mode, setMode] = useState<'render' | 'loading' | 'interactive' | 'unavailable'>(() =>
    new URLSearchParams(location.search).get('view') === '3d' ? 'loading' : 'render',
  )
  const [key, name, description] = views[index]
  const host = useRef<HTMLDivElement>(null)
  const controller = useRef<Controller | null>(null)
  const enabled = mode === 'loading' || mode === 'interactive'
  useEffect(() => {
    const node = host.current
    if (!enabled || !node) return
    let closed = false
    const unavailable = () => {
      if (!closed) setMode('unavailable')
    }
    node.addEventListener('webglcontextlost', unavailable, true)
    // Keep Three.js off the initial request path, including in non-WebGL browsers.
    void import('./model')
      .then(async ({ mountModel }) => {
        if (closed) return
        const model = await mountModel(node, key)
        if (closed) {
          model.dispose()
          return
        }
        controller.current = model
        setMode('interactive')
      })
      .catch(unavailable)
    return () => {
      closed = true
      node.removeEventListener('webglcontextlost', unavailable, true)
      controller.current?.dispose()
      controller.current = null
    }
  }, [enabled])
  useEffect(() => {
    if (mode === 'interactive') controller.current?.setView(key)
  }, [key, mode])
  return (
    <figure id="product" aria-label="Product views" className="product">
      <div className="model-stage" data-view={key}>
        {mode !== 'interactive' && (
          <img
            className="still"
            key={key}
            src={'./' + key + '.webp'}
            alt={description}
            fetchPriority="high"
          />
        )}
        <div className="orbit" ref={host} aria-hidden={mode !== 'interactive'} />
      </div>
      <div className="gallery-tools">
        <div className="gallery-views" role="group" aria-label="Choose a product view">
          {views.map(([id, title], i) => (
            <button
              key={id}
              title={title}
              aria-label={title}
              aria-pressed={index === i}
              onClick={() => {
                setIndex(i)
                if (i === index) controller.current?.reset()
              }}
            >
              <img src={'./' + id + '.webp'} alt="" width="56" height="41" />
            </button>
          ))}
        </div>
        {mode === 'interactive' && (
          <button
            aria-label="Reset camera"
            title="Reset camera"
            onClick={() => controller.current?.reset()}
            className="reset"
          >
            <RotateCcw size={17} />
          </button>
        )}
        {mode !== 'unavailable' && (
          <button
            className="model-toggle"
            onClick={() => setMode(enabled ? 'render' : 'loading')}
            disabled={mode === 'loading'}
          >
            {mode === 'interactive' ? (
              <>
                <Image size={17} /> Stills
              </>
            ) : mode === 'loading' ? (
              <>
                <LoaderCircle size={17} /> Loading
              </>
            ) : (
              <>
                <Box size={17} /> View in 3D
              </>
            )}
          </button>
        )}
      </div>
      <figcaption role="status">
        {mode === 'unavailable' ? (
          '3D unavailable · Four still views available'
        ) : (
          <>
            {name}
            <span>/</span>
            {mode === 'interactive' ? 'Drag or use arrow keys to rotate' : 'Concept render'}
          </>
        )}
      </figcaption>
    </figure>
  )
}
