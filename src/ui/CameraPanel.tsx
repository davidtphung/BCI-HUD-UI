import { Hand, VideoOff } from 'lucide-react'
import type { Runtime } from '../engine/Runtime'
import { cameraLabels, type CameraMode } from '../adapters/Pinch'
import './camera.css'

const fingers = [
  [0, 1, 2, 3, 4],
  [0, 5, 6, 7, 8],
  [5, 9, 10, 11, 12],
  [9, 13, 14, 15, 16],
  [13, 17, 18, 19, 20],
  [17, 0],
]
export function CameraPanel({ r }: { r: Runtime }) {
  const cam = r.camera
  if (!cam) return null
  const { hand, pinch, aspect } = cam
  const x = (i: number) => (1 - hand![i].x) * aspect * 120
  const y = (i: number) => hand![i].y * 120
  return (
    <section className="camera-controls">
      <div className="row">
        <h3>Pinch to click</h3>
        <button type="button" className="link" onClick={() => void r.source('Simulator')}>
          <VideoOff size={16} />
          Stop camera
        </button>
      </div>
      <div className="choices wrap">
        {(Object.keys(cameraLabels) as CameraMode[]).map((mode) => (
          <button
            key={mode}
            disabled={cam.loading || !!r.trial}
            aria-pressed={cam.mode === mode}
            onClick={() => void r.cameraMode(mode)}
          >
            {cameraLabels[mode]}
          </button>
        ))}
      </div>
      {cam.mode === 'face' ? (
        <p>
          Move your head to aim. Press your lips or blink left to click, blink right to undo and raise
          your brows to cancel. Switch to a pinch mode to use your thumb and index finger instead.
        </p>
      ) : (
        <>
          <p>
            {cam.mode === 'head-pinch'
              ? 'Aim with your head. Keep your face and one hand in view.'
              : 'Aim with your index fingertip. Keep one hand in view.'}{' '}
            Start with fingers apart. Touch thumb to index finger briefly, then open to click again.
          </p>
          <div className="hand-view">
            {hand ? (
              <svg
                viewBox={'0 0 ' + 120 * aspect + ' 120'}
                aria-label="Mirrored hand landmarks"
                role="img"
              >
                {fingers.map((chain, i) => (
                  <polyline
                    key={i}
                    points={chain.map((k) => x(k) + ',' + y(k)).join(' ')}
                    fill="none"
                    stroke="#a69bdd"
                    strokeWidth="1.3"
                  />
                ))}
                <line x1={x(4)} y1={y(4)} x2={x(8)} y2={y(8)} stroke="#68f4cd" strokeDasharray="2 2" />
                {hand.map((_, i) => (
                  <circle
                    key={i}
                    cx={x(i)}
                    cy={y(i)}
                    r={i === 4 || i === 8 ? 2.7 : 1.2}
                    fill={i === 4 || i === 8 ? '#68f4cd' : '#eeeaff'}
                  />
                ))}
              </svg>
            ) : (
              <Hand aria-hidden="true" strokeWidth={1} />
            )}
            <div>
              <small>PINCH TEST</small>
              <strong role="status">{pinch.status}</strong>
              <progress value={pinch.progress} max={1} aria-label="Finger closure" />
              <span>{pinch.clicks} detected</span>
            </div>
          </div>
          <p>
            Try a pinch here. Close settings to control the studio. Face clicks and dwell are off in
            pinch modes.
          </p>
        </>
      )}
      <p>Tracking runs on this device. The camera uses video only. No images are saved or sent.</p>
    </section>
  )
}
