import {
  Clock200,
  ConstraintSim,
  GanglionWS,
  Playback,
  blank,
  clamp,
  type Frame,
  type InputAdapter,
  type Source,
} from '../adapters/SignalAdapter'
import {
  SpringAndIntentEngine,
  nearest,
  distance,
  type Target,
  type Point,
} from './SpringAndIntentEngine'
import { Fallback, loadKernel, Detector, type Kernel } from './dsp'
import { detent, tone } from './audio'
import { eras, spring, webGrid, alphabet } from '../eras/eras'
import { undo, type Run } from './scoring'

export type Mode = 'Spring Lab' | 'WebGrid' | 'Daily Life' | 'HUD Atlas'
export const labels = ['Raw control', 'Elastic tension', 'Gravity wells', 'Audio detent']
export const defaultOptions = {
  k: 180,
  c: 18,
  m: 1,
  magnetic: true,
  locked: false,
  sound: true,
  teleport: true,
  high: false,
  reduce: false,
  dwell: false,
  scan: false,
  speed: 800,
  grid: 5,
  recipe: 1,
  frequency: 60,
  compensate: true,
}
export class Runtime {
  mode: Mode = 'Spring Lab'
  eraIndex = 4
  opts = { ...defaultOptions }
  sim = new ConstraintSim()
  engine = new SpringAndIntentEngine()
  private clock = new Clock200()
  adapter: InputAdapter = this.sim
  chosen: Source = 'Simulator'
  sourceMessage = ''
  frame: Frame = blank('Simulator')
  getFrame = () => this.frame
  kernel: Kernel = new Fallback()
  detector = new Detector()
  targets: Target[] = []
  active = 0
  focus = -1
  width = 0
  height = 0
  moved = false
  reveal = false
  panel = false
  status = ''
  statusUntil = 0
  ripple: Point = { x: 0, y: 0 }
  hitTime = -Infinity
  hitOK = false
  pending = 0
  selected = 0
  trail: Point[] = []
  history: { t: number; x: number; y: number; v: number; ch: number[]; pulse: boolean }[] = []
  runs: Run[] = []
  private free!: Run
  trial?: Run
  guide = 0
  guideEnd = 0
  private lastPitch = 0
  private lastPulse = -Infinity
  private held = false
  private currentT = 0
  private pauseAt = 0
  private lastIntent = 0
  private lastMove = 0
  private penalty = 0
  private lastDrop = 0
  private samples = 0
  private received = 0
  rate = 200
  snr = 0
  private signalPower = 0
  private noisePower = 0
  private previousSample = 0
  private count = 0
  private sourceRequest = 0
  refresh = () => {}
  finish = () => {}
  constructor() {
    this.free = this.createRun(0, 0)
  }
  init() {
    this.opts.reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    void loadKernel().then((k) => {
      this.kernel = k
      this.kernel.dsp_reset(this.opts.frequency)
    })
  }
  get era() {
    return this.mode === 'HUD Atlas' ? eras[this.eraIndex] : this.mode === 'WebGrid' ? webGrid : spring
  }
  get run() {
    return this.trial ?? this.free
  }
  get allRuns() {
    return [...this.runs, ...(this.run.events.length || this.trial ? [this.run] : [])]
  }
  get daily() {
    return this.mode === 'Daily Life'
  }
  get raw() {
    return this.mode === 'WebGrid' && this.opts.recipe === 0
  }
  get elastic() {
    return this.era.id === 5 || (this.mode === 'WebGrid' && this.opts.recipe === 1)
  }
  get magnetic() {
    return this.mode === 'WebGrid' ? this.opts.recipe === 2 : this.era.id === 5 && this.opts.magnetic
  }
  get canUndo() {
    const e = this.run.events.at(-1)
    return e && !e.undone && this.currentT - e.commit_ms <= 3000
  }
  get sourceLabel() {
    return this.chosen === 'Playback'
      ? 'Playback'
      : this.chosen === 'Ganglion'
        ? 'Ganglion'
        : this.chosen === 'Webcam'
          ? 'Webcam'
          : 'Simulator'
  }
  get seconds() {
    return this.trial
      ? Math.max(0, Math.ceil((this.trial.start + this.trial.duration - this.currentT) / 1000))
      : 0
  }
  private createRun(start: number, duration: number): Run {
    return {
      start,
      duration,
      mode: this.mode,
      grid: this.mode === 'WebGrid' ? this.opts.grid : 6,
      label:
        this.mode === 'HUD Atlas'
          ? this.era.year + ' ' + this.era.name
          : this.mode === 'WebGrid'
            ? labels[this.opts.recipe]
            : this.mode,
      settings: {
        ...this.opts,
        sim: { ...this.sim.settings },
        source: this.chosen,
        board: this.adapter instanceof GanglionWS ? this.adapter.board : null,
      },
      events: [],
      frames: [],
      guided: !!this.guide,
      complete: false,
      missed: 0,
    }
  }
  async source(source: Source, recording?: Playback) {
    if (!window.isSecureContext && source !== 'Simulator') return
    const request = ++this.sourceRequest
    this.adapter.dispose?.()
    this.adapter = this.sim
    this.chosen = source
    this.sourceMessage = ''
    this.sim.reset()
    this.kernel.dsp_reset(this.opts.frequency)
    this.detector = new Detector()
    this.refresh()
    try {
      if (source === 'Ganglion')
        this.adapter = new GanglionWS(this.sim, (s) => {
          this.sourceMessage = s
          this.refresh()
        })
      if (source === 'Playback') this.adapter = recording ?? new Playback()
      if (source === 'Webcam') {
        this.sourceMessage = 'Starting local face tracking…'
        this.refresh()
        const { WebcamMediaPipe } = await import('../adapters/WebcamMediaPipe')
        if (request !== this.sourceRequest) return
        const cam = new WebcamMediaPipe()
        this.adapter = cam
        await cam.start()
        if (this.adapter !== cam) return
        this.sourceMessage = 'Local face tracking'
      }
    } catch {
      if (request !== this.sourceRequest) return
      this.adapter.dispose?.()
      this.adapter = this.sim
      this.chosen = 'Simulator'
      this.sourceMessage =
        source === 'Webcam'
          ? 'Camera unavailable · simulator active'
          : 'Invalid recording · simulator active'
    }
    this.refresh()
  }
  toast(text: string) {
    this.status = text
    this.statusUntil = performance.now() + 1250
  }
  setMode(mode: Mode, era = 4) {
    this.stop(false)
    this.mode = mode
    this.eraIndex = era
    this.reset()
    this.refresh()
  }
  reset() {
    if (this.free.events.length) {
      this.free.duration = Math.round(this.currentT - this.free.start)
      this.runs.push(this.free)
    }
    this.free = this.createRun(performance.now(), 0)
    this.pendingTap = 0
    this.selected = this.pending = 0
    this.moved = false
    this.trail = []
    this.history = []
    this.engine = new SpringAndIntentEngine()
    this.sim.reset()
    Object.assign(this.sim.pointer, { x: 0.485, y: 0.51, active: false })
    this.layout(this.width, this.height)
    this.hitTime = -Infinity
    this.lastIntent = this.lastMove = 0
    this.penalty = 0
  }
  layout(w: number, h: number) {
    this.width = w
    this.height = h
    this.targets = this.era.layout(w, h, this.opts.grid)
    this.next()
    this.engine.jump({ x: w * 0.485, y: h * 0.51 })
    this.engine.begin(performance.now())
    this.trail = []
  }
  private next() {
    // Identical three prompts A, E, C in each guided round.
    const seq = [0, 4, 2, 1, 5, 3]
    const n = this.selected
    let index =
      this.mode === 'WebGrid'
        ? (7 * n + this.opts.grid - 1) % this.targets.length
        : this.era.id === 1 || this.era.id === 3
          ? this.targets.findIndex((q) => q.label === alphabet[seq[n % 6]])
          : seq[n % 6]
    if (this.mode === 'WebGrid' && this.opts.grid === 6) index = (n * 13 + 4) % 36
    this.active = Math.max(0, index)
  }
  start(guided = false) {
    this.stop(false)
    if (guided) {
      this.mode = 'HUD Atlas'
      this.eraIndex = 0
      this.guide = performance.now()
      this.guideEnd = 0
    }
    this.reset()
    this.trial = this.createRun(performance.now() + (guided ? 5000 : 0), guided ? 10000 : 20000)
    this.engine.begin(this.trial.start)
    this.refresh()
  }
  stop(save: boolean) {
    this.guide = 0
    if (this.trial && save) {
      this.trial.complete = true
      this.runs.push(this.trial)
    }
    this.trial = undefined
  }
  cancel() {
    this.stop(false)
    this.reset()
    this.toast('Trial stopped')
    this.refresh()
  }
  pause(hidden: boolean) {
    const t = performance.now()
    if (hidden) this.pauseAt = t
    else if (this.pauseAt) {
      if (this.trial) this.trial.start += t - this.pauseAt
      if (this.guide) this.guide += t - this.pauseAt
      this.engine.begin(t)
      this.pauseAt = 0
    }
  }
  private end(t: number) {
    if (this.guide) {
      this.trial!.missed = Math.max(0, 3 - this.selected)
      this.trial!.complete = true
      this.runs.push(this.trial!)
      this.trial = undefined
      if (this.eraIndex < 4) {
        this.eraIndex++
        this.reset()
        this.trial = this.createRun(this.guide + 5000 + this.eraIndex * 10000, 10000)
        this.engine.begin(t)
        this.refresh()
        return
      }
      this.guideEnd = this.guide + 60000
      this.guide = 0
    } else this.stop(true)
    this.reset()
    this.finish()
  }
  undo() {
    if (!this.canUndo || this.opts.locked) return
    if (undo(this.run, this.currentT)) {
      this.selected = Math.max(0, this.selected - 1)
      this.next()
    }
    this.engine.begin(this.currentT)
    this.toast('Selection undone')
    this.refresh()
  }
  teleport() {
    if (!this.opts.teleport || this.opts.locked || this.era.id !== 5 || this.daily) return
    const e = this.engine
    const target = this.targets[nearest(this.moved ? e.ghost : e.pos, this.targets, true)]
    this.sim.pointer.x = target.x / this.width
    this.sim.pointer.y = target.y / this.height
    this.sim.reset()
    this.moved = true
    this.trail = []
    this.lastIntent = performance.now()
    e.travel += distance(e.pos, target)
    e.jump(target)
    this.toast('Teleported')
  }
  point(x: number, y: number) {
    if (this.width && this.currentT + 5 < performance.now()) this.advance(performance.now())
    if (this.opts.locked) return
    const p = this.sim.pointer
    if (Math.hypot(x - p.x * this.width, y - p.y * this.height) > 1) {
      this.lastMove = performance.now()
      if (!this.moved && !this.trial) this.engine.begin(this.lastMove)
      if (!this.lastIntent) this.lastIntent = this.lastMove
    }
    this.moved = p.active = true
    p.x = clamp(x / this.width)
    p.y = clamp(y / this.height)
  }
  trigger() {
    if (this.opts.locked || this.panel) return
    if (this.daily) {
      window.dispatchEvent(new Event('studio-switch'))
      return
    }
    if (this.frame.source === 'Simulator') this.sim.pulse = 'commit'
    else this.pending = 1
    this.moved = true
  }
  advance(now: number) {
    if (!this.width || this.pauseAt) return
    this.clock.advance(now, (t) => this.tick(t))
  }
  private tick(t: number) {
    this.currentT = t
    if (this.trial && t >= this.trial.start + this.trial.duration) {
      this.end(t)
      return
    }
    const f = (this.frame = this.adapter.sample(t)),
      s = this.opts,
      e = this.engine
    if (f.source !== 'Simulator') this.moved = true
    const valid = !f.packet_dropped
    const filtered = f.ch.map((x, i) => this.kernel.dsp_sample(i, x))
    if (f.source === 'Ganglion') {
      const rms = this.kernel.dsp_rms(0)
      f.intent_energy = this.detector.status === 'Calibrated' ? clamp(rms / this.detector.threshold) : 0
      if (valid && this.detector.step(t, rms, filtered[1])) f.commit_pulse = true
    }
    // Relative SNR proxy: filtered power vs. high-frequency sample difference.
    this.signalPower += 0.01 * (filtered[0] ** 2 - this.signalPower)
    this.noisePower += 0.01 * ((f.ch[0] - this.previousSample) ** 2 / 2 - this.noisePower)
    this.previousSample = f.ch[0]
    this.snr = 10 * Math.log10(Math.max(0.01, this.signalPower) / Math.max(0.01, this.noisePower))
    this.received += +valid
    if (++this.samples === 200) {
      this.rate = this.received
      this.samples = this.received = 0
    }
    if (!valid) this.lastDrop = t
    if (!this.panel && !s.locked && f.trigger_state === 'undo') this.undo()
    if (f.trigger_state === 'cancel') e.machine.reset()
    const energy = f.intent_energy > 0.8
    const burst = (f.source === 'Webcam' && energy && !this.held) || f.commit_pulse || this.pending > 0
    this.held = energy
    this.pending = 0
    if (this.trial && t >= this.trial.start) this.trial.frames.push({ ...f })
    const raw = { x: this.sim.pointer.x * this.width, y: this.sim.pointer.y * this.height }
    let aim = { x: f.x * this.width, y: f.y * this.height }
    if (f.source !== 'Simulator') {
      raw.x = aim.x
      raw.y = aim.y
    }
    const id = this.era.id,
      target = this.targets[this.active]
    if (!this.moved && !s.scan) {
      aim = { x: this.width * 0.485, y: this.height * 0.51 }
    }
    if (id === 2 && this.moved && !s.reduce) {
      aim.x += 9 * Math.sin(t * 0.018)
      aim.y += 7 * Math.cos(t * 0.013)
    }
    if (id === 4 && s.compensate && f.source === 'Simulator') {
      aim.x -= Math.sin((t - f.latencyMs) * 0.001) * this.sim.settings.drift * 0.01 * this.width
      aim.y -= Math.cos((t - f.latencyMs) * 0.0008) * this.sim.settings.drift * 0.01 * this.height
    }
    e.ghost = e.prediction.update(aim.x, aim.y, valid && t - this.lastDrop > 40 ? f.confidence : 0)
    if (this.magnetic && this.moved) {
      const near = this.targets[nearest(aim, this.targets, true)]
      const pull = clamp(1 - distance(aim, near) / (near.r * 2.1)) * 0.9
      aim.x += (near.x - aim.x) * pull
      aim.y += (near.y - aim.y) * pull
    }
    if (s.scan && !this.daily) {
      const n = Math.floor((t - (this.trial?.start ?? 0)) / s.speed)
      aim = this.targets[Math.abs(n) % this.targets.length]
    }
    if (id === 4) aim = this.targets[nearest(aim, this.targets, true)]
    if (!s.locked)
      e.move(
        t,
        raw,
        aim,
        target,
        id === 2 ? { k: 56, c: 14, m: 1.4 } : s,
        this.raw ||
          s.reduce ||
          s.scan ||
          id === 4 ||
          id === 3 ||
          id === 1 ||
          (id === 0 && !this.elastic),
      )
    e.pos.x = clamp(e.pos.x, 0, this.width)
    e.pos.y = clamp(e.pos.y, 0, this.height)
    if (this.lastIntent) e.onset = Math.min(this.lastIntent, t)
    else if (f.source === 'Simulator' && !s.scan) e.onset = null
    this.focus = nearest(e.pos, this.targets)
    if (this.count++ % 3 === 0) {
      this.history.push({
        t,
        x: raw.x / this.width,
        y: e.pos.x / this.width,
        v: f.intent_energy,
        ch: filtered,
        pulse: burst,
      })
      if (this.history.length > 420) this.history.shift()
    }
    if (!this.isMoving && f.source === 'Simulator' && this.trail.length) this.trail.shift()
    if (!s.reduce && this.moved && distance(e.pos, this.trail.at(-1) ?? { x: -1, y: -1 }) > 1) {
      this.trail.push({ ...e.pos })
      if (this.trail.length > 70) this.trail.shift()
    }
    if (
      this.panel ||
      s.locked ||
      this.penalty > t ||
      (this.trial && t < this.trial.start) ||
      (this.guide && this.selected >= 3)
    ) {
      this.pendingTap = 0
      e.machine.reset()
      return
    }
    if (this.daily) {
      if (burst && valid && t - this.lastPulse > 320) {
        window.dispatchEvent(new Event('studio-switch'))
        this.lastPulse = t
      }
      return
    }
    // A tap may arrive before its visual cursor. Buffer for up to 350 ms,
    // but never redirect a click outside a target to a correct selection.
    if (burst && valid) {
      this.pendingTap = t
      this.tapFocus = s.scan || id === 4 ? this.focus : nearest(aim, this.targets)
    }
    const pulse =
      this.pendingTap > 0 &&
      (this.tapFocus < 0 || this.tapFocus === this.focus || t - this.pendingTap >= 350)
    if (pulse) this.pendingTap = 0
    const dwell =
      !s.scan && (s.dwell || [1, 2, 3].includes(id)) && (this.moved || f.source !== 'Simulator')
    const committed = e.machine.tick(
      t,
      this.focus,
      pulse,
      dwell ? s.speed * (id === 1 ? 1.35 : 1) : Infinity,
    )
    if (
      this.mode === 'WebGrid' &&
      s.recipe === 3 &&
      s.sound &&
      t - this.lastPitch > 75 &&
      distance(e.pos, target) < target.r * 2.4
    ) {
      tone(210 + clamp(1 - distance(e.pos, target) / (target.r * 2.4)) * 360, 0.085, 'sine', 0.024)
      this.lastPitch = t
    }
    if (!committed) return
    const chosen = pulse ? this.tapFocus : this.focus
    const ok = this.era.onIntent(chosen, this.active)
    this.hitOK = ok
    this.ripple = { ...e.pos }
    this.hitTime = t
    if (s.sound && (id !== 0 || s.recipe === 3)) detent(id, ok)
    const r = this.run
    if (!this.trial) {
      r.duration = Math.round(t - r.start)
      r.frames.push({ ...f })
    }
    r.events.push({
      ...e.record(t, ok),
      selected: this.targets[chosen]?.label ?? 'outside',
      target: target.label,
      confidence: e.prediction.confidence,
    })
    if (ok) {
      this.selected++
      this.next()
    } else if (id === 3) this.penalty = t + 450
    this.toast(ok ? 'Target acquired' : 'Missed target')
    e.begin(t)
    this.lastIntent = 0
    this.refresh()
  }
  private pendingTap = 0
  private tapFocus = -1
  get tension() {
    return Math.max(
      this.frame.intent_energy,
      this.engine.machine.progress,
      clamp(1 - distance(this.engine.pos, this.targets[this.active]) / 145),
    )
  }
  get isMoving() {
    return this.currentT - this.lastMove < 380
  }
}
