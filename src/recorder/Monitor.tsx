import { Activity } from 'lucide-react'
import { useEffect, useRef } from 'react'
import type { Controller } from './Controller'
import type { Sample } from './protocol'

// A labelled schematic for the disconnected state only, never passed to DSP.
function diagram(y: number, i: number) {
  const x = y / 239
  const envelope =
    Math.exp(-(((x - 0.33 - 0.025 * i) / 0.063) ** 2)) +
    0.63 * Math.exp(-(((x - 0.69 + i * 0.04) / 0.049) ** 2))
  return (
    (0.12 + envelope) *
    (0.58 * Math.sin(y * 1.78 + i * 2) + 0.33 * Math.cos(y * 0.76 + i) + 0.27 * Math.sin(y * 3.95 + i))
  )
}
function trace(canvas: HTMLCanvasElement, index: number, rows: Sample[], selected: boolean) {
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  const dpr = Math.min(devicePixelRatio || 1, 2)
  const w = canvas.clientWidth,
    h = canvas.clientHeight
  if (!w || !h) return
  if (canvas.width !== Math.round(w * dpr)) canvas.width = Math.round(w * dpr)
  if (canvas.height !== Math.round(h * dpr)) canvas.height = Math.round(h * dpr)
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  ctx.clearRect(0, 0, w, h)
  ctx.fillStyle = '#ffffff22'
  for (let x = 0; x < w; x += 14)
    for (let y = (h / 2) % 14; y < h; y += 14) ctx.fillRect(x, y, 1.15, 1.15)
  const values = rows.map((s) => s.ch[index])
  const mean = values.reduce((n, v) => n + v, 0) / (values.length || 1)
  const peak = Math.max(10, ...values.map((n) => Math.abs(n - mean)))
  ctx.beginPath()
  for (let j = 0; j < 240; j++) {
    const value = values[j - 240 + values.length]
    const ratio = !values.length ? diagram(j, index) : value === undefined ? 0 : (value - mean) / peak
    ctx.lineTo((j * w) / 239, h / 2 - ratio * h * 0.4)
  }
  ctx.strokeStyle = selected ? '#73f6d2' : '#b2a5f3'
  ctx.lineWidth = 1.45
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  ctx.stroke()
}

export function Monitor({ c }: { c: Controller }) {
  const el = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const canvases = el.current!.querySelectorAll('canvas')
    let id = 0,
      last = -Infinity
    function draw(t: number) {
      if (t - last >= 40) {
        last = t
        canvases.forEach((a, i) => trace(a, i, c.preview, c.settings.channel === i + 1))
      }
      id = requestAnimationFrame(draw)
    }
    id = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(id)
  }, [c])
  const status =
    c.mode === 'Practice'
      ? 'Practice signal'
      : c.connection === 'connected'
        ? c.hz + ' frames/s'
        : c.connection === 'waiting'
          ? 'Checking stream'
          : 'Example · offline'
  return (
    <div ref={el} className="rec-monitor">
      <div className="rec-monitor-head">
        <Activity />
        Four-channel signal <span>{status}</span>
      </div>
      {[0, 1, 2, 3].map((i) => {
        const v = c.preview.map((row) => row.ch[i])
        const range = v.length ? Math.max(...v) - Math.min(...v) : null
        return (
          <div key={i} className={'rec-trace' + (i === c.settings.channel - 1 ? ' selected' : '')}>
            <b>CH{i + 1}</b>
            <canvas aria-hidden="true" />
            <span>{range === null ? '—' : range.toFixed(1)}</span>
          </div>
        )
      })}
      <div className="rec-monitor-caption">
        {c.preview.length ? 'Raw · auto-scaled' : 'Illustrative traces'}
        <span>Peak to peak · µV</span>
      </div>
    </div>
  )
}
