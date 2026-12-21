import type { Target } from '../engine/SpringAndIntentEngine'
export const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ1234567890'
export interface Scene {
  ctx: CanvasRenderingContext2D
  w: number
  h: number
  targets: Target[]
  active: number
  focus: number
  t: number
  progress: number
  reduce: boolean
  high: boolean
}
export interface Era {
  id: number
  year: number
  name: string
  mechanic: string
  noiseMasking: string
  hint: string
  layout: (w: number, h: number, grid: number) => Target[]
  render: (scene: Scene) => void
  onIntent: (focus: number, active: number) => boolean
}
export function gridLayout(w: number, h: number, n: number) {
  const size = Math.min((h - 68) / n, (w - 44) / n)
  return Array.from({ length: n * n }, (_, i) => ({
    x: w / 2 + ((i % n) - (n - 1) / 2) * size,
    y: h / 2 + (Math.floor(i / n) - (n - 1) / 2) * size - 3,
    w: size - 4,
    h: size - 4,
    r: size * 0.42,
    label: alphabet[i],
  }))
}
export function tile(s: Scene, i: number, flash = false, mono = false) {
  const { ctx: g, targets, focus, active, high } = s
  const q = targets[i],
    w = q.w!,
    h = q.h!
  g.beginPath()
  g.roundRect(q.x - w / 2, q.y - h / 2, w, h, mono ? 2 : 8)
  g.fillStyle = i === active ? '#5ff3ce' : flash ? '#514884' : i === focus ? '#7162ca' : '#22273d'
  g.fill()
  g.lineWidth = i === focus ? 2 : 1
  g.strokeStyle = high || i === focus ? 'white' : '#c1cbff35'
  g.stroke()
  g.font =
    (mono ? 'bold ' : '500 ') +
    Math.max(12, Math.min(h * 0.51, 22)) +
    'px ' +
    (mono ? 'monospace' : 'Inter Variable')
  g.fillStyle = i === active ? '#082b2e' : 'white'
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.fillText(q.label, q.x, q.y + 1)
}
export const correct = (i: number, target: number) => i === target
export const matrix: Era = {
  id: 1,
  year: 1988,
  name: 'P300 Matrix',
  mechanic: 'Row and column speller',
  noiseMasking:
    'Weak responses need repeated evidence. Rows and columns share a scan so a single switch can select a symbol.',
  hint: 'Follow the highlighted letter. Hold to build confidence or click to select.',
  layout: (w, h) => gridLayout(w, h, 6),
  onIntent: correct,
  render(s) {
    const scan = Math.floor(s.t / 500) % 12
    s.targets.forEach((_, i) =>
      tile(s, i, !s.reduce && (scan < 6 ? Math.floor(i / 6) === scan : i % 6 === scan - 6), true),
    )
    const g = s.ctx
    g.fillStyle = '#394059'
    g.fillRect(s.w / 2 - 85, s.h - 26, 170, 5)
    g.fillStyle = '#6bfeda'
    g.fillRect(s.w / 2 - 85, s.h - 26, 170 * s.progress, 5)
    g.font = '10px monospace'
    g.fillText('P300 CONFIDENCE', s.w / 2, s.h - 12)
  },
}

export function circle(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  color: string | CanvasGradient,
  width = 0,
) {
  g.beginPath()
  g.arc(x, y, r, 0, Math.PI * 2)
  if (width) {
    g.strokeStyle = color
    g.lineWidth = width
    g.stroke()
  } else {
    g.fillStyle = color
    g.fill()
  }
}
export function halo(g: CanvasRenderingContext2D, x: number, y: number, r: number, color: string) {
  const glow = g.createRadialGradient(x, y, 0, x, y, r)
  glow.addColorStop(0, color)
  glow.addColorStop(1, color.slice(0, 7) + '00')
  circle(g, x, y, r, glow)
}
export function nodes(s: Scene) {
  const { ctx: g, targets, active, focus, t, reduce, high } = s
  targets.forEach(({ x, y, r }, i) => {
    if (i !== active) {
      const fill = i === focus ? '#9d86ff' : high ? '#ecedff' : '#8389a9'
      circle(g, x, y, r * 0.8, '#c4c7ff0c')
      circle(g, x, y, r * 0.8, fill + (high ? 'ee' : '80'), 1.2)
      circle(g, x, y, 3.3, fill)
      return
    }
    const mint = high ? '#fdff68' : '#58f5da'
    const pulse = reduce ? 0 : (1 + Math.sin(t * 0.003)) * 1.8
    halo(g, x, y, r * 3.2, mint + '30')
    circle(g, x, y, r + 10 + pulse, mint + '36', 1)
    circle(g, x, y, r, mint + '20')
    circle(g, x, y, r, mint, 1.7)
    circle(g, x, y, r * 0.65, mint + '7f', 1)
    g.shadowColor = mint
    g.shadowBlur = 14
    circle(g, x, y, r * 0.29, mint)
    g.shadowBlur = 0
    g.font = '600 10px "JetBrains Mono Variable",monospace'
    g.textAlign = 'center'
    g.fillStyle = mint
    g.letterSpacing = '1.5px'
    g.fillText('TARGET', x, y - r - 23)
    g.letterSpacing = '0px'
  })
}
export const spring: Era = {
  id: 5,
  year: 2026,
  name: 'Spring & Teleport',
  mechanic: 'Predictive spring cursor',
  noiseMasking:
    'A physical spring smooths jitter. A short prediction and a magnetic well can close the final gap without a physical click.',
  hint: 'Aim for the mint target. Press Space to teleport to the predicted target.',
  layout: (w, h) => {
    const r = Math.min(27, w * 0.045, h * 0.072)
    return [
      [0.737, 0.365],
      [0.178, 0.305],
      [0.486, 0.754],
      [0.84, 0.699],
      [0.435, 0.226],
      [0.246, 0.7],
    ].map(([a, b], i) => ({ x: w * a, y: h * b, r, label: alphabet[i] }))
  },
  render: nodes,
  onIntent: correct,
}
export const webGrid: Era = {
  ...spring,
  id: 0,
  name: 'WebGrid',
  layout: gridLayout,
  render(s) {
    s.targets.forEach((_, i) => tile(s, i))
  },
}
const rhythm: Era = {
  id: 2,
  year: 2004,
  name: 'Rhythm Cursor',
  mechanic: 'Calibrated peripheral targets',
  noiseMasking:
    'Large targets and heavy smoothing tame a noisy direction signal. The cost is extra time to stop.',
  hint: 'Steer to the highlighted circle and dwell. Plan for the extra momentum.',
  layout: (w, h) => spring.layout(w, h, 6).map((p) => ({ ...p, r: p.r * 1.3 })),
  render(s) {
    nodes(s)
    const g = s.ctx
    g.fillStyle = '#a6d9ff'
    g.font = '13px monospace'
    g.textAlign = 'center'
    g.fillText('HOLD  ' + Math.round(s.progress * 100) + '%', s.w / 2, s.h - 20)
  },
  onIntent: correct,
}
const keyboard: Era = {
  id: 3,
  year: 2017,
  name: 'Dwell Keyboard',
  mechanic: 'Point, dwell and confirm',
  noiseMasking:
    'A dwell timer filters short pass-throughs. A blink or click confirms early. Mistakes cost 450 ms and can be undone.',
  hint: 'Hold over the lit key or click to confirm. Press Z to undo a mistake.',
  layout(w, h) {
    const size = Math.min(w / 11, (h - 80) / 4)
    return ['1234567890', 'QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'].flatMap((row, j) =>
      [...row].map((label, i) => ({
        x: w / 2 + size * (i - (row.length - 1) / 2),
        y: h / 2 + size * (j - 1.5),
        w: size - 3,
        h: size - 3,
        r: size * 0.43,
        label,
      })),
    )
  },
  render(s) {
    s.targets.forEach((_, i) => tile(s, i))
  },
  onIntent: correct,
}
const hybrid: Era = {
  id: 4,
  year: 2024,
  name: 'Gaze + Switch',
  mechanic: 'Coarse focus and single-switch selection',
  noiseMasking:
    'Coarse gaze drifts with posture. Snap to the nearest control, then use a separate pulse to confirm.',
  hint: 'Move toward a tile to focus. Click or press Enter to confirm.',
  layout(w, h) {
    const a = Math.min(170, w / 3.8),
      b = Math.min(108, (h - 88) / 2)
    return Array.from({ length: 6 }, (_, i) => ({
      x: w / 2 + a * ((i % 3) - 1),
      y: h / 2 + b * (Math.floor(i / 3) - 0.5),
      w: a - 16,
      h: b - 16,
      r: b * 0.4,
      label: alphabet[i],
    }))
  },
  render(s) {
    s.targets.forEach((q, i) => {
      if (i === s.focus) {
        s.ctx.strokeStyle = '#cbbdff'
        s.ctx.lineWidth = 3
        s.ctx.beginPath()
        s.ctx.roundRect(q.x - q.w! / 2 - 5, q.y - q.h! / 2 - 5, q.w! + 10, q.h! + 10, 13)
        s.ctx.stroke()
      }
      tile(s, i)
    })
  },
  onIntent: correct,
}
export const eras = [matrix, rhythm, keyboard, hybrid, spring]
