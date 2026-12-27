import { Activity, Music2 } from 'lucide-react'

// A fixed illustration. Never access the microphone, bridge or Bluetooth on this page.
function trace(channel: number) {
  return Array.from({ length: 400 }, (_, i) => {
    const peak = (at: number, width: number) => Math.exp(-(((i - at) / width) ** 2))
    const signal =
      0.42 * Math.sin(0.09 * i + channel) +
      0.55 * Math.sin(1.47 * i + 7 * channel) +
      Math.sin(2.61 * i + 4 * channel) +
      0.35 * Math.cos(5.4 * i * i + channel)
    const envelope = !channel
      ? 1.4 + 9 * peak(90, 15) + 12 * peak(226, 21) + 7 * peak(324, 12)
      : 1.7 + 1.1 * Math.sin(0.034 * i + 2 * channel) + 0.6 * Math.cos(i * 0.13)
    return i + ',' + (signal * envelope).toFixed(1)
  }).join(' ')
}

export function SignalFigure() {
  return (
    <figure className="scope">
      <figcaption>
        <span>
          <Activity size={18} /> Ganglion
        </span>
        <span>Illustration · 200 Hz</span>
      </figcaption>
      <svg
        viewBox="0 0 470 238"
        role="img"
        aria-label="Four example channels. Three bursts on channel one mark three possible note selections."
      >
        <defs>
          <pattern id="tick" width="20" height="12" patternUnits="userSpaceOnUse">
            <path d="M0 12V0H20" fill="none" stroke="#434569" strokeWidth=".6" />
          </pattern>
        </defs>
        <rect x="60" y="12" width="400" height="192" fill="url(#tick)" />
        {[90, 226, 324].map((x) => (
          <g key={x} transform={'translate(' + (60 + x) + ' 0)'}>
            <rect x="-14" y="12" width="28" height="48" rx="3" fill="#79ebd5" opacity=".09" />
            <path d="M0 62V207" stroke="#73e8d4" opacity=".45" strokeDasharray="2 4" />
            <circle cy="214" r="4" fill="#72efd3" />
          </g>
        ))}
        {[0, 1, 2, 3].map((ch) => (
          <g
            key={ch}
            transform={'translate(0 ' + (36 + ch * 48) + ')'}
            color={ch ? '#b5b7f7' : '#73efd2'}
          >
            <text x="0" y="4" fontSize="14" fill="currentColor">
              CH {ch + 1}
            </text>
            <polyline
              transform="translate(60 0)"
              points={trace(ch)}
              stroke="currentColor"
              strokeWidth="1.35"
              strokeLinejoin="round"
              fill="none"
            />
          </g>
        ))}
        <g fontSize="12" fill="#b4b6d0">
          <text x="60" y="232">
            0 s
          </text>
          <text x="460" y="232" textAnchor="end">
            2 s
          </text>
        </g>
      </svg>
      <div className="scope-foot">
        <Music2 size={16} /> One muscle switch <span>3 note triggers</span>
      </div>
    </figure>
  )
}
