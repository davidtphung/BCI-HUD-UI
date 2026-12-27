import { notes } from '../engine/audio'
import { protocol as p, type SampleLog } from '../recorder/protocol'
import { blockNames, type Dataset } from './model'

// Plot real samples at a fixed scale across both takes. Keep the sample clock
// separate from paint cadence, even when playing at a multiple of real time.
export function createScope(data: Dataset) {
  const frames = data.segments.flatMap((s) => s.frames)
  const starts = data.segments.map((s) => s.frames[0].t_ms / p.stepMs)
  const selected = data.config.channel - 1
  let peak = 80
  for (const f of frames) peak = Math.max(peak, ...f.ch.map(Math.abs))
  const extent = Math.ceil(peak / 10) * 10
  const hits = data.annotations.filter((e) => e.kind === 'pulse')
  const bursts = data.annotations.filter((e) => e.amplitude_uv !== null)
  const score = data.annotations.filter((e) => e.kind === 'note')
  const end = frames.length - 1
  const format = (i: number) => ((i * p.stepMs) / 1000).toFixed(3)
  function at(i: number) {
    const t = frames[i].t_ms
    let block = starts.length - 1
    while (block > 0 && starts[block] > i) block--
    const s = data.segments[block]
    const time = t - s.frames[0].t_ms - p.leadMs
    const cue = Math.floor(time / p.targetMs)
    const slot = Math.floor(time / p.slotMs)
    const label =
      time < 0
        ? 'Lead-in'
        : s.task === 'targets'
          ? (p.targets[cue] ? 'Select' : 'Rest') + ' ' + (cue + 1) + '/8'
          : s.task === 'calibration'
            ? time < p.calibrationMs / 2
              ? 'Rest'
              : 'Hold'
            : 'Step ' + (slot + 1) + '/16 · ' + notes[p.pitches[slot % 4]]
    const recent = hits.find((e) => t >= e.start_ms && t < e.start_ms + 240)
    const note = recent && score.find((e) => e.start_ms === recent.start_ms)
    const event = bursts.find((e) => t >= e.start_ms && t < e.end_ms)
    const state = recent
      ? note
        ? 'Note ' + notes[note.pitch!]
        : 'Click'
      : event?.kind === 'artifact'
        ? 'Artifact'
        : event?.kind === 'gesture'
          ? 'Gesture'
          : ''
    return {
      block,
      label,
      state,
      description: blockNames[block] + ' · ' + label + ' · ' + format(i) + ' seconds',
    }
  }
  function span(width: number, i: number) {
    const left = width < 460 ? 36 : 49
    const right = width - (width < 460 ? 45 : 59)
    const size = width < 460 ? 620 : 850
    const first = Math.max(0, Math.min(end - size, i - Math.round(size * 0.45)))
    const x = (index: number) => left + ((index - first) * (right - left)) / size
    return { left, right, size, first, x }
  }
  function draw(canvas: HTMLCanvasElement, i: number) {
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const width = canvas.clientWidth,
      height = canvas.clientHeight
    if (!width || !height) return
    const ratio = Math.min(2, window.devicePixelRatio || 1)
    if (canvas.width !== Math.round(width * ratio) || canvas.height !== Math.round(height * ratio)) {
      canvas.width = Math.round(width * ratio)
      canvas.height = Math.round(height * ratio)
    }
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
    ctx.clearRect(0, 0, width, height)
    const { left, right, size, first, x } = span(width, i)
    const h = (height - 24) / 5.3
    const mid = (c: number) => h * (c + 0.5)
    const bottom = height - 23
    const rms = (uv: number) => bottom - (h * 1.15 * uv) / 100
    const line = (x0: number, y0: number, x1: number, y1: number, color: string) => {
      ctx.strokeStyle = color
      ctx.beginPath()
      ctx.moveTo(x0, y0)
      ctx.lineTo(x1, y1)
      ctx.stroke()
    }
    const label = (
      value: string,
      x: number,
      y: number,
      color: string,
      align: CanvasTextAlign = 'left',
    ) => {
      ctx.fillStyle = color
      ctx.textAlign = align
      ctx.fillText(value, x, y)
    }
    const mint = '#73f4ce'
    const amber = '#ffcc83'
    const dim = '#a4acc6'
    ctx.font = (width < 460 ? '10' : '11') + 'px "JetBrains Mono Variable",monospace'
    ctx.lineWidth = 1
    for (let n = Math.ceil(first / 100) * 100; n <= first + size; n += 100) {
      line(x(n), 0, x(n), bottom, '#ffffff12')
      if (n % 200 === 0) label(n / p.hz + 's', x(n), height - 4, dim, 'center')
    }
    for (let c = 0; c < 4; c++) {
      const active = c === selected
      const center = mid(c)
      if (active) {
        ctx.fillStyle = '#59ffd00b'
        ctx.fillRect(left, center - h / 2, right - left, h)
      }
      line(left, center, right, center, '#ffffff16')
      label('CH' + (c + 1), 0, center + 4, active ? mint : dim)
      label(frames[i].ch[c].toFixed(1), width, center + 4, active ? mint : dim, 'right')
    }
    line(left, bottom, right, bottom, '#ffffff20')
    label('RMS', 0, rms(40) + 4, '#d8c3ff')
    label(frames[i].rms_uv.toFixed(1), width, rms(40) + 4, '#d8c3ff', 'right')
    ctx.save()
    ctx.beginPath()
    ctx.rect(left, 0, right - left, bottom + 1)
    ctx.clip()
    for (const e of bursts) {
      const start = x(e.start_ms / p.stepMs),
        stop = x(e.end_ms / p.stepMs)
      if (stop < left || start > right) continue
      ctx.fillStyle = e.kind === 'artifact' ? '#ffb57226' : '#74f8cc16'
      ctx.fillRect(start, h * selected, stop - start, h)
      ctx.fillRect(start, h * 4, stop - start, bottom - 4 * h)
    }
    function plot(color: string, weight: number, value: (f: SampleLog) => number) {
      ctx!.lineWidth = weight
      ctx!.strokeStyle = color
      ctx!.beginPath()
      for (let n = first; n <= first + size; n++) ctx!.lineTo(x(n), value(frames[n]))
      ctx!.stroke()
    }
    for (let c = 0; c < 4; c++)
      plot(
        c === selected ? mint : '#99a8d6',
        c === selected ? 1.3 : 1,
        (f) => mid(c) - (0.46 * h * f.ch[c]) / extent,
      )
    plot('#c4a3ff', 1.6, (f) => rms(f.rms_uv))
    ctx.lineWidth = 1
    data.segments.forEach((s, j) => {
      if (starts[j] > first && starts[j] < first + size)
        line(x(starts[j]), 0, x(starts[j]), bottom, '#ffffff77')
      if (!s.thresholdUv) return
      const y = rms(s.thresholdUv)
      ctx.setLineDash([4, 4])
      line(x(starts[j]), y, x(starts[j] + s.frames.length), y, '#e3d6ff99')
      ctx.setLineDash([])
    })
    for (const hit of hits) {
      const j = hit.start_ms / p.stepMs
      if (j < first || j > first + size) continue
      ctx.fillStyle = amber
      ctx.beginPath()
      ctx.arc(x(j), rms(frames[j].rms_uv), 3.7, 0, Math.PI * 2)
      ctx.fill()
    }
    ctx.restore()
    const cursor = x(i)
    line(cursor, 0, cursor, bottom, '#ffffffcb')
    ctx.fillStyle = 'white'
    ctx.beginPath()
    ctx.moveTo(cursor - 4, 0)
    ctx.lineTo(cursor + 4, 0)
    ctx.lineTo(cursor, 6)
    ctx.fill()
  }
  return { end, frames, starts, bursts, score, extent, format, at, span, draw }
}
