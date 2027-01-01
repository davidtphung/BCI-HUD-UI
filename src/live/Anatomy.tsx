import { useState } from 'react'
import { RotateCcw } from 'lucide-react'
import { colors } from './scope'

// Positions in the orthographic 720 × 516 front and rear projections.
// Left and right always refer to the person wearing the electrodes.
export const sites = [
  {
    name: 'Left forearm',
    gesture: 'Close your left hand gently',
    x: 575,
    y: 336,
    x2: 603,
    y2: 369,
    tx: 661,
    ty: 302,
  },
  {
    name: 'Right forearm',
    gesture: 'Close your right hand gently',
    x: 145,
    y: 336,
    x2: 117,
    y2: 369,
    tx: 59,
    ty: 302,
  },
  {
    name: 'Left biceps',
    gesture: 'Bend your left elbow gently',
    x: 477,
    y: 238,
    x2: 508,
    y2: 279,
    tx: 567,
    ty: 188,
  },
  {
    name: 'Right biceps',
    gesture: 'Bend your right elbow gently',
    x: 243,
    y: 238,
    x2: 212,
    y2: 279,
    tx: 153,
    ty: 188,
  },
  {
    name: 'Left elbow',
    gesture: 'Shared driven ground',
    x: 185,
    y: 309,
    x2: 185,
    y2: 309,
    tx: 89,
    ty: 256,
  },
]
export const routeFor = (i: number) => (i === 4 ? '#ground' : '#ch' + (i + 1))
export const labelFor = (i: number) => (i === 4 ? 'D_G' : 'CH' + (i + 1))
const front = '../frames/emg-front.webp',
  rear = '../frames/emg-back.webp'
const color = (i: number) => colors[i] ?? '#fece86'
function Pad({
  x,
  y,
  channel,
  ghost = false,
}: {
  x: number
  y: number
  channel: number
  ghost?: boolean
}) {
  return (
    <g transform={'translate(' + x + ' ' + y + ')'}>
      <circle r="19" fill={color(channel)} opacity={ghost ? 0 : 0.17} />
      <circle
        r="11"
        fill="#081025"
        fillOpacity=".9"
        stroke={color(channel)}
        strokeWidth="2.3"
        strokeDasharray={ghost ? '4 4' : undefined}
      />
      <circle r={ghost ? 3 : 6} fill={ghost ? color(channel) : 'white'} />
    </g>
  )
}
export function BodyMap() {
  const [back, turn] = useState(false)
  return (
    <div className="anatomy">
      <svg
        viewBox="0 0 720 516"
        role="group"
        aria-label={
          back
            ? 'Rear view with left elbow ground'
            : 'Front view with eight muscle pads and the location of the rear ground'
        }
      >
        <image href={back ? rear : front} width="720" height="516" />
        {sites.map((s, i) => {
          if (back && i < 4) return null
          const x = i === 4 && !back ? 535 : s.x,
            y = s.y
          const tx = i === 4 && !back ? 634 : s.tx,
            ty = i === 4 && !back ? 235 : s.ty
          const group = i === 4
          return (
            <a
              href={routeFor(i)}
              key={i}
              aria-label={labelFor(i) + ' · ' + s.name + (group ? ' ground, rear' : ' placement')}
              className="map-target"
            >
              <path
                d={'M' + x + ' ' + y + ' L' + tx + ' ' + ty}
                fill="none"
                stroke={color(i)}
                strokeWidth="1.3"
                strokeDasharray={group && !back ? '4 5' : undefined}
                opacity=".86"
              />
              <path
                d={'M' + x + ' ' + y + ' L' + (group ? tx : s.x2) + ' ' + (group ? ty : s.y2)}
                stroke="transparent"
                strokeWidth="48"
                strokeLinecap="round"
              />
              <Pad x={x} y={y} channel={i} ghost={group && !back} />
              {!group && <Pad x={s.x2} y={s.y2} channel={i} />}
              <rect
                x={tx - (group ? 59 : 36)}
                y={ty - 19}
                width={group ? 118 : 72}
                height="38"
                rx="19"
                fill="#070c19"
                stroke={color(i)}
                strokeOpacity=".74"
              />
              <text x={tx} y={ty + 6} fontSize="18" fontWeight="650" textAnchor="middle" fill="white">
                {labelFor(i)}
                {group && !back ? ' · rear' : ''}
              </text>
            </a>
          )
        })}
      </svg>
      <button className="rotate" onClick={() => turn((b) => !b)}>
        <RotateCcw />
        {back ? 'Front view' : 'Back view'}
      </button>
    </div>
  )
}

export function CloseUp({ site, mini = false }: { site: number; mini?: boolean }) {
  const p = sites[site]
  const g = site === 4,
    left = site % 2 === 0 && !g
  const X = left ? (site === 0 ? 515 : 656) : site === 1 ? 205 : 64
  const view = mini ? [p.x - 91, p.y - 45, 187, 113] : [left ? 363 : 7, 162, 350, 319]
  return (
    <svg
      viewBox={view.join(' ')}
      className={'close-up ' + (left ? 'facing-left' : 'facing-right')}
      role="img"
      aria-label={
        p.name + (g ? ' · back view, D_G on bony tip' : ' · front view, + and − pad locations')
      }
    >
      <image href={g ? rear : front} width={720} height={516} />
      {[
        [p.x, p.y],
        [p.x2, p.y2],
      ]
        .slice(0, g ? 1 : 2)
        .map(([x, y], j) => {
          const side = (j === 0 ? 1 : -1) * (left ? 1 : -1)
          const tx = g ? 76 : x + side * (site < 2 && j === 0 ? 91 : site >= 2 && j === 1 ? 62 : 98),
            ty = y - side * (left ? 1 : -1) * 48
          return (
            <g key={j}>
              {!mini && (
                <>
                  <path
                    d={'M' + x + ' ' + y + ' L' + (tx - side * 47) + ' ' + ty + ' H' + tx}
                    stroke={color(site)}
                    strokeWidth=".95"
                    fill="none"
                  />
                  <rect
                    x={tx - 23}
                    y={ty - 12}
                    width="46"
                    height="24"
                    rx="7"
                    fill="#090d19"
                    stroke={color(site)}
                    strokeWidth=".8"
                  />
                  <text
                    x={tx}
                    y={ty + 4}
                    fontSize="12"
                    fill="white"
                    textAnchor="middle"
                    fontWeight="700"
                  >
                    {g ? 'D_G' : (j === 0 ? '+' : '−') + (site + 1)}
                  </text>
                </>
              )}
              <Pad x={x} y={y} channel={site} />
            </g>
          )
        })}
      {!mini && (
        <text
          x={g ? 220 : X}
          y={site === 2 || site === 3 ? 221 : 183}
          fontSize="8.4"
          letterSpacing="1.25"
          fill="#b9cbdc"
          textAnchor="middle"
        >
          {g ? 'BACK VIEW' : 'FRONT VIEW'}
        </text>
      )}
    </svg>
  )
}
