import type { Runtime } from '../engine/Runtime'
import { circle, halo } from '../eras/eras'
import { distance, type Point } from '../engine/SpringAndIntentEngine'
import { clamp } from '../adapters/SignalAdapter'
import { integrate } from '../engine/CustomSpringAnimator'

export function fit(canvas: HTMLCanvasElement) {
  const w = canvas.clientWidth,
    h = canvas.clientHeight,
    dpr = Math.min(2, devicePixelRatio)
  if (!w || !h) return
  const x = Math.round(w * dpr),
    y = Math.round(h * dpr)
  if (canvas.width !== x || canvas.height !== y) {
    canvas.width = x
    canvas.height = y
  }
  const g = canvas.getContext('2d')!
  g.setTransform(dpr, 0, 0, dpr, 0, 0)
  g.clearRect(0, 0, w, h)
  return { g, w, h }
}
const between = (a: number, b: number, t: number) => a + (b - a) * t
function tangent(q: Point[], t: number) {
  const f = clamp(t) * (q.length - 1),
    i = Math.min(q.length - 2, Math.floor(f)),
    a = q[i],
    b = q[i + 1]
  return { x: between(a.x, b.x, f - i), y: between(a.y, b.y, f - i) }
}
function ribbon(g: CanvasRenderingContext2D, points: Point[], time: number, still: boolean) {
  if (points.length < 2) return
  const head = points.at(-1)!,
    tail = points[0]
  const grad = g.createLinearGradient(tail.x, tail.y, head.x, head.y)
  grad.addColorStop(0, '#6730ff00')
  grad.addColorStop(0.27, '#672fff60')
  grad.addColorStop(0.65, '#8644ffdc')
  grad.addColorStop(0.9, '#c4a2ff')
  grad.addColorStop(1, '#fff')
  g.save()
  g.lineCap = 'round'
  g.globalCompositeOperation = 'lighter'
  const stroke = (width: number, opacity: number, offset: number) => {
    g.beginPath()
    for (let i = 0; i < points.length; i++) {
      const f = i / (points.length - 1),
        p = points[i]
      const amp = offset * (1 - f) * Math.sin(f * 9 + time * 0.00065 + offset * 0.021)
      g.lineTo(p.x, p.y + amp)
    }
    g.strokeStyle = grad
    g.lineWidth = width
    g.globalAlpha = opacity
    g.stroke()
  }
  for (const [w, a] of [
    [46, 0.03],
    [30, 0.05],
    [20, 0.09],
    [12, 0.13],
    [6, 0.25],
    [2.6, 0.74],
    [1, 0.94],
  ])
    stroke(w, a, 0)
  for (let i = 1; i <= 11; i++) stroke(i % 3 === 0 ? 1.2 : 0.65, 0.45, (i - 6) * (still ? 6 : 2))
  if (still) {
    // Deterministic particles follow the streamlines to avoid frame-to-frame flicker.
    let seed = 9
    const rnd = () => (seed = Math.imul(16807, seed) >>> 0) / 4294967296
    for (let i = 0; i < 560; i++) {
      const f = (rnd() + time * 0.00007) % 1,
        q = tangent(points, f)
      const blur = (rnd() - 0.5) * (rnd() + 0.2) * (1 - f * 0.66)
      g.globalAlpha = rnd() * clamp(f * 2) * 0.76
      circle(g, q.x, q.y + blur * 95, rnd() * 1.15 + 0.28, '#a376ff')
    }
  }
  g.restore()
}
function ring(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  start: number,
  end: number,
  color: string,
  width: number,
) {
  g.beginPath()
  g.arc(x, y, r, start, end)
  g.strokeStyle = color
  g.lineWidth = width
  g.stroke()
}
export function paint(canvas: HTMLCanvasElement, r: Runtime, time: number) {
  const size = fit(canvas)
  if (!size) return
  const { g, w, h } = size
  if (r.width !== w || r.height !== h) r.layout(w, h)
  const { engine: e, opts: s } = r,
    p = s.reduce && r.demoCursor ? r.demoCursor : e.pos,
    t = s.reduce ? 0 : time,
    target = r.targets[r.active]
  g.save()
  const scene = {
    ctx: g,
    w,
    h,
    targets: r.targets,
    active: r.active,
    focus: r.focus,
    t,
    progress: e.machine.progress,
    reduce: s.reduce,
    high: s.high,
  }
  if (r.era.id === 5) {
    for (let x = 40; x < w; x += 100)
      for (let y = 42; y < h; y += 100) {
        g.strokeStyle = '#b7bdec30'
        g.beginPath()
        g.moveTo(x - 3, y)
        g.lineTo(x + 3, y)
        g.moveTo(x, y - 3)
        g.lineTo(x, y + 3)
        g.stroke()
      }
    if (!s.reduce && !r.moved && !s.scan && !r.comparisonArm && !r.parked) {
      const q = Array.from({ length: 112 }, (_, i) => {
        const u = i / 111
        return {
          x: p.x - w * 0.42 * (1 - u),
          y:
            p.y +
            h * (1 - u) * (0.21 + 0.21 * Math.cos(u * 7.7 + t * 0.00032) + 0.074 * Math.sin(u * 10)),
        }
      })
      ribbon(g, q, t, true)
    }
  }
  r.era.render(scene)
  g.restore()
  g.save()
  if (r.moved && !s.reduce && r.elastic) ribbon(g, r.trail, t, false)
  const { x, y } = p
  if (
    r.era.id === 5 &&
    r.moved &&
    !s.reduce &&
    s.teleport &&
    r.isMoving &&
    e.prediction.confidence > 0.65 &&
    distance(e.ghost, e.pos) > 28
  ) {
    g.setLineDash([3, 4])
    circle(g, e.ghost.x, e.ghost.y, 12, '#d7cbff99', 1.4)
    g.setLineDash([])
  }
  if (r.elastic) {
    halo(g, x, y, 86, '#7440ff64')
    halo(g, x, y, 41, '#9252ff9e')
    circle(g, x, y, 30, '#ae92ff65', 1)
    const angle = t * 0.00065
    for (let i = 0; i < 4; i++) {
      const a = i * Math.PI * 0.5
      ring(g, x, y, 24, a + angle, a + angle + 1.18, '#ccb6ff', 1.55)
      g.beginPath()
      g.moveTo(x + 26 * Math.cos(a), y + 26 * Math.sin(a))
      g.lineTo(x + 35 * Math.cos(a), y + 35 * Math.sin(a))
      g.strokeStyle = '#bca5ff'
      g.lineWidth = 1.1
      g.stroke()
    }
    circle(g, x, y, 16, '#d7cbff26')
    circle(g, x, y, 16, '#fcfbff', 1.7)
    g.shadowBlur = 11
    g.shadowColor = 'white'
    circle(g, x, y, 6, 'white')
    g.shadowBlur = 0
    if (r.moved)
      ring(g, x, y, 30, -Math.PI / 2, -Math.PI / 2 + e.prediction.confidence * Math.PI * 2, '#ab8aff', 2)
  } else {
    circle(g, x, y, 7, '#0b0f1e', 3)
    circle(g, x, y, 6, '#fff', 2)
  }
  if (e.machine.progress)
    ring(g, x, y, 20, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * e.machine.progress, '#63ffcc', 4)
  if (time - r.hitTime < 480) {
    const a = clamp((time - r.hitTime) / 480)
    g.globalAlpha = 1 - a
    circle(g, r.ripple.x, r.ripple.y, 22 + (s.reduce ? 0 : a * 50), r.hitOK ? '#5bffde' : '#ff7888', 2)
  }
  if (r.reveal) {
    g.globalAlpha = 1
    const q = r.sim.pointer
    g.setLineDash([4, 5])
    g.strokeStyle = '#ffc285'
    g.beginPath()
    g.moveTo(x, y)
    g.lineTo(q.x * w, q.y * h)
    g.stroke()
    circle(g, q.x * w, q.y * h, 9, '#ffb978', 2)
    g.font = '12px monospace'
    g.fillStyle = '#ffc290'
    g.fillText(
      'RAW INPUT  /  ' + r.frame.latencyMs.toFixed(0) + ' ms  /  σ ' + r.frame.noiseLevel.toFixed(1),
      16,
      24,
    )
  }
  if (r.era.id === 1 || r.era.id === 3) {
    g.font = '600 12px monospace'
    g.textAlign = 'center'
    g.fillStyle = '#bcbddb'
    g.fillText('SELECT  ' + target.label, w / 2, 21)
  }
  g.restore()
}
export function scope(canvas: HTMLCanvasElement, r: Runtime) {
  const size = fit(canvas)
  if (!size) return
  const { g, w, h } = size
  // Board samples come from the full validated stream. Gaps stay blank.
  const board = ['Ganglion', 'Synthetic', 'Unknown'].includes(r.frame.source)
  const now = r.frame.t_ms
  const rows = (board ? r.monitor : r.history).filter((row) => now - row.t < 2000)
  const scale = Math.min(18, h / 8 - 3)
  g.strokeStyle = '#ffffff12'
  g.beginPath()
  for (let i = 0; i <= 4; i++) {
    const x = 48 + (i * (w - 54)) / 4
    g.moveTo(x, 0)
    g.lineTo(x, h)
  }
  g.stroke()
  for (let i = 0; i < 4; i++) {
    const y = ((i + 0.5) * h) / 4
    g.strokeStyle = '#ffffff14'
    g.beginPath()
    g.moveTo(48, y)
    g.lineTo(w - 6, y)
    g.stroke()
    g.strokeStyle = ['#a78aff', '#60ebcb', '#efaf69', '#82baff'][i]
    g.lineWidth = 1.3
    g.beginPath()
    g.fillStyle = g.strokeStyle
    g.font = '11px monospace'
    g.fillText('CH ' + (i + 1), 8, y + 3)
    rows.forEach(({ ch, t }, j) => {
      const x = w - 6 - ((now - t) * (w - 54)) / 2000
      const py = y - clamp(ch[i] * 0.7, -scale, scale)
      if (!j || t - rows[j - 1].t >= 75) g.moveTo(x, py)
      else g.lineTo(x, py)
    })
    g.stroke()
  }
}
export function timeline(canvas: HTMLCanvasElement, r: Runtime) {
  const size = fit(canvas)
  if (!size) return
  const { g, w, h } = size
  const e = r.run.events.at(-1)
  const reference = !r.moved && !e && !r.comparisonArm
  const left = 12,
    right = w - 21,
    bottom = h - 23,
    top = 13
  const span = reference ? 1000 : 3000
  const now = r.frame.t_ms
  const X = (ms: number) => left + ((right - left) * ms) / span
  const Y = (v: number) => bottom - 8 - (bottom - top - 18) * v
  g.font = '11px JetBrains Mono Variable'
  g.textAlign = 'center'
  g.fillStyle = '#8a8ea2'
  for (let i = 0; i <= 10; i++) {
    const x = X((span * i) / 10)
    g.beginPath()
    g.moveTo(x, top)
    g.lineTo(x, bottom)
    g.strokeStyle = '#edeef4'
    g.stroke()
    if (i % (w < 540 ? 2 : 1) === 0)
      g.fillText(String(reference ? i * 100 : i * 300 - 3000) + (i === 10 ? ' ms' : ''), x, h - 5)
  }
  for (let i = 0; i < 4; i++) {
    g.beginPath()
    g.moveTo(left, top + (i * (bottom - top)) / 3)
    g.lineTo(right, top + (i * (bottom - top)) / 3)
    g.stroke()
  }
  const a = { position: 0, velocity: 0 }
  let arrival = 0
  const rows = reference
    ? Array.from({ length: 201 }, (_, i) => {
        const t = i * 5
        integrate(a, t >= 200 + r.sim.settings.latency ? 1 : 0, r.opts, 0.005)
        if (!arrival && a.position > 0.9) arrival = t
        return { t, x: t >= 200 ? 0.82 : 0.05, y: 0.05 + a.position * 0.77 }
      })
    : r.history.filter((v) => v.t >= now - span).map(({ t, x, y }) => ({ t: t - now + span, x, y }))
  for (const k of ['x', 'y'] as const) {
    g.beginPath()
    rows.forEach((row) => g.lineTo(X(row.t), Y(clamp(row[k], -0.04, 1.08))))
    g.strokeStyle = k === 'x' ? '#17b79c' : '#7852ff'
    g.lineWidth = k === 'x' ? 1.8 : 2.4
    g.setLineDash(k === 'x' ? [5, 4] : [])
    g.stroke()
    g.setLineDash([])
    if (k === 'y' && rows.length) {
      const fill = g.createLinearGradient(0, top, 0, bottom)
      fill.addColorStop(0, '#8755ff1e')
      fill.addColorStop(1, '#8755ff02')
      g.lineTo(right, bottom)
      g.lineTo(left, bottom)
      g.fillStyle = fill
      g.fill()
    }
  }
  const marks = reference
    ? [200, arrival || null, null]
    : [r.engine.onset ?? e?.intent_onset_ms, r.engine.arrival ?? e?.visual_arrival_ms, e?.commit_ms].map(
        (v) => (v == null ? null : v - now + span),
      )
  marks.forEach((m, i) => {
    if (m == null || m < 0 || m > span) return
    const color = ['#13b69b', '#7752ff', '#ee9044'][i]
    g.beginPath()
    g.moveTo(X(m), top)
    g.lineTo(X(m), bottom)
    g.strokeStyle = color
    g.lineWidth = 1.4
    g.setLineDash([4, 3])
    g.stroke()
    g.setLineDash([])
    circle(g, X(m), top, 4, color)
  })
}
