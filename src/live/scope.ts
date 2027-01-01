import { historyLength, type LiveSession } from './Session'
import { calibrationCue, calibrationLength, indices, sampleRate, thresholds } from './instrument'
import { span, type Take } from './take'

export const colors = ['#b49bff', '#67e1cb', '#ffbb77', '#fa96bf']
export function timer(samples: number, decimals = false) {
  const seconds = Math.floor(samples / sampleRate)
  const pad = (n: number) => String(n).padStart(2, '0')
  return (
    pad(Math.floor(seconds / 60)) +
    ':' +
    pad(seconds % 60) +
    (decimals ? '.' + Math.floor((samples % 200) / 20) : '')
  )
}

function context(el: HTMLCanvasElement) {
  const w = el.clientWidth,
    h = el.clientHeight
  const dpr = Math.min(2, devicePixelRatio || 1)
  const width = Math.round(w * dpr),
    height = Math.round(h * dpr)
  if (el.width !== width || el.height !== height) {
    el.width = width
    el.height = height
  }
  const ctx = el.getContext('2d')!
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  ctx.clearRect(0, 0, w, h)
  return { ctx, w, h }
}
export function drawTrace(session: LiveSession, i: number, el: HTMLCanvasElement) {
  const { ctx, w, h } = context(el)
  const trace = session.history[i]
  const length = Math.min(session.count, 200)
  let mean = 0
  const first = (session.count + historyLength - length) % historyLength
  for (let j = 0; j < length; j++) mean += trace[(first + j) % historyLength]
  mean /= Math.max(1, length)
  let peak = 6
  for (let j = 0; j < length; j++)
    peak = Math.max(peak, Math.abs(trace[(first + j) % historyLength] - mean))
  ctx.fillStyle = '#ffffff15'
  for (let x = 0; x < w; x += w / 8) ctx.fillRect(x, 0, 1, h)
  for (let j = 1; j < 4; j++) ctx.fillRect(0, (j * h) / 4, w, 1)
  if (!length) return
  ctx.strokeStyle = ctx.fillStyle = colors[i]
  ctx.globalAlpha = 0.18
  ctx.fillRect(0, h / 2, w, 1)
  ctx.globalAlpha = 1
  ctx.beginPath()
  ctx.lineJoin = 'round'
  ctx.lineWidth = 1.4
  let y = 0
  for (let j = 0; j < length; j++) {
    y = h * 0.5 - ((trace[(first + j) % historyLength] - mean) / peak) * h * 0.44
    ctx.lineTo(((200 - length + j) / 199) * (w - 5), y)
  }
  ctx.stroke()
  ctx.lineTo(w - 5, h / 2)
  ctx.lineTo(0, h / 2)
  ctx.globalAlpha = 0.11
  ctx.fill()
  ctx.globalAlpha = 1
  ctx.beginPath()
  ctx.arc(w - 4, y, 2.7, 0, Math.PI * 2)
  ctx.fill()
}
function drawRail(canvas: HTMLCanvasElement, n: number, maskAt: (j: number) => number, light = false) {
  const { ctx, w, h } = context(canvas)
  const row = h / 4
  ctx.fillStyle = light ? '#1c11431c' : '#ffffff1c'
  for (let j = 0; j < 8; j++) ctx.fillRect((j * w) / 8, 0, 1, h)
  for (let j = 0; j < 4; j++) ctx.fillRect(0, (j + 0.5) * row, w, 1)
  for (const i of indices) {
    ctx.fillStyle = light ? ['#6a40cf', '#078777', '#c76206', '#c32574'][i] : colors[i]
    const y = i * row + row * 0.14
    let start = -1
    for (let j = 0; j <= n; j++) {
      if (j < n && maskAt(j) & (1 << i)) {
        if (start < 0) start = j
      } else if (start >= 0) {
        ctx.fillRect((start * w) / n, y, Math.max(1, ((j - start) * w) / n), row * 0.72)
        start = -1
      }
    }
  }
}
export function drawTake(take: Take, canvas: HTMLCanvasElement) {
  drawRail(canvas, take.samples.length, (n) => take.samples[n].voices, true)
}
export function painter(session: LiveSession, root: HTMLElement) {
  const scopes = Array.from(root.querySelectorAll<HTMLCanvasElement>('canvas.scope'))
  const meters = Array.from(root.querySelectorAll<HTMLElement>('.level-fill'))
  const markers = Array.from(root.querySelectorAll<HTMLElement>('.gate-mark'))
  const values = Array.from(root.querySelectorAll<HTMLElement>('.level-value'))
  const roll = root.querySelector<HTMLCanvasElement>('canvas.roll')!
  let last = -Infinity,
    previous = -1
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
  return (time: number) => {
    if (time - last < (reduced.matches ? 100 : 1000 / 60 - 1)) return
    if (previous === session.count && time - last < 250) return
    previous = session.count
    last = time
    for (const i of indices) {
      drawTrace(session, i, scopes[i])
      const v = session.settings[i]
      const model = session.instrument.predictor
      const limits = thresholds(v, !!model)
      const rms = session.instrument.levels[i]
      const top = model ? 1 : Math.max(1, limits ? v.profile!.active_uv * 1.2 : 100)
      meters[i].style.transform = 'scaleX(' + Math.min(1, (model?.probability[i] ?? rms) / top) + ')'
      markers[i].hidden = !limits
      if (limits) markers[i].style.left = (100 * limits.on) / top + '%'
      const value = session.count ? rms.toFixed(rms < 100 ? 1 : 0) : '—'
      if (values[i].textContent !== value) values[i].textContent = value
    }
    drawRail(roll, historyLength, (j) => session.roll[(session.count + j) % historyLength])
    if (session.busy) {
      const n = session.progress
      const length = session.recording?.length ?? calibrationLength
      const clock = root.querySelector('.take-time')
      if (clock) clock.textContent = timer(n, true)
      const bar = root.querySelector<HTMLProgressElement>('.take-progress')
      if (bar) bar.value = n / length
      const hold = root.querySelector('.countdown')
      const remaining = session.calibration ? calibrationCue(n).remaining : span - (n % span)
      if (hold) hold.textContent = (remaining / sampleRate).toFixed(1) + ' s'
    }
  }
}
