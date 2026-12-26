import '@fontsource-variable/inter/index.css'
import '@fontsource-variable/jetbrains-mono/index.css'
import './play.css'
import {
  contactMs,
  deadlineMs,
  impactMs,
  routeReceipt,
  touchMs,
  type RequestKey,
  type Strike,
} from './receipt'

const element = (id: string) => document.getElementById(id)!
const button = (id: string) => element(id) as HTMLButtonElement
const notes = ['C4', 'E4', 'G4']
const hz = [261.6256, 329.6276, 391.9954]
const rows = Array.from(document.querySelectorAll<HTMLLIElement>('.steps li'))
const start = performance.now()
const scanMs = 1500

type Phase = 'ready' | 'staged' | 'pending' | 'parked' | 'locked'
let phase: Phase = 'ready'
let current = -1
let nextNote = 0
let sequence = 0
let pending: Strike | null = null
let sound = true
let vibration = false
let drop = false
let guide = true
let scanning = false
let timer = 0
let item = ''
let cursor = 0
let audio: AudioContext | null = null
let notice = ''
let resetAt = 0

function record(message: string, number?: number) {
  const row = document.createElement('li')
  for (const text of [
    Math.round(performance.now() - start) + ' ms',
    number ? '#' + number : '—',
    message,
  ]) {
    const cell = document.createElement('span')
    cell.textContent = text
    row.append(cell)
  }
  const events = element('events')
  events.prepend(row)
  if (events.children.length > 100) events.lastChild?.remove()
  element('count').textContent = ' · ' + events.children.length
}

function step(index: number, text: string, when: string, state = 'done') {
  const row = rows[index]
  row.className = state
  row.querySelector('p')!.textContent = text
  row.querySelector('.time')!.textContent = when
  row.querySelector('i')!.textContent =
    state === 'done' ? '✓' : state === 'error' ? '!' : '0' + (index + 1)
}

function status() {
  switch (phase) {
    case 'locked':
      return ['Locked', 'Contact unknown', 'Check the instrument. Reset sends no strike.']
    case 'pending':
      return [
        'Sent',
        'Strike sent',
        pending?.park ? 'Parking after the sensor check.' : 'Waiting for the contact sensor.',
      ]
    case 'parked':
      return ['Parked', 'Instrument parked', 'Resume when you’re ready.']
    case 'staged':
      return ['Staged', notes[current] + ' staged', 'Play once or cancel silently.']
    case 'ready':
      return [
        scanning ? 'Scanning' : 'Ready',
        notice || 'Choose a chime',
        'Tap a bar or press C, E or G to stage it.',
      ]
  }
}

function draw() {
  const busy = phase === 'pending'
  const locked = phase === 'locked'
  const rest = phase === 'parked'
  element('device').dataset.phase = phase
  const [mode, prompt, help] = status()
  element('mode').textContent = mode
  for (const [index, name] of notes.entries()) {
    button(name).disabled = busy || rest || locked
    button(name).setAttribute('aria-pressed', String(index === current))
  }
  button('park').disabled = locked || rest || !!pending?.park
  button('park').querySelector('span')!.textContent = pending?.park ? 'Parking' : 'Park'
  button('cancel').hidden = phase !== 'staged'
  button('play').disabled = busy || phase === 'ready'
  button('play').innerHTML = locked
    ? 'Check &amp; reset'
    : busy
      ? 'Checking…'
      : rest
        ? 'Resume'
        : 'Play <kbd>Space</kbd>'
  const detail =
    scanning && item && !rest && !locked
      ? 'Space selects ' + item.charAt(0).toUpperCase() + item.slice(1) + '.'
      : help
  if (element('prompt').textContent !== prompt) element('prompt').textContent = prompt
  if (element('detail').textContent !== detail) element('detail').textContent = detail
  button('sound').setAttribute('aria-pressed', String(sound))
  button('sound').querySelector('span')!.textContent = sound ? 'Sound on' : 'Muted'
  element('waves').setAttribute('d', sound ? 'M16 9q3 3 0 6m3-9q6 6 0 12' : 'M17 10l4 4m0-4l-4 4')
  for (const [id, on] of Object.entries({ scan: scanning, touch: vibration, drop, guide })) {
    button(id).setAttribute('aria-checked', String(on))
  }
  element('next').textContent = guide ? '· Try ' + notes[nextNote] : ''
  element('guide-tip').textContent = guide
    ? 'Suggest C → E → G after each receipt. You choose every note.'
    : 'Suggestions off. Choose any note.'
  element('fault').classList.toggle('on', drop)
  button('drop').disabled = busy || locked
  button('scan').disabled = busy || locked
}

// Advance only the highlight. No scan tick can authorize a strike.
function scanTick() {
  document.querySelector('[data-scan]')?.removeAttribute('data-scan')
  item = ''
  if (!scanning || phase === 'pending') {
    draw()
    return
  }
  const choices =
    phase === 'staged' ? ['play', 'cancel', 'park'] : phase === 'ready' ? [...notes, 'park'] : ['play']
  if (phase === 'staged' && cursor >= choices.length * 2) {
    park()
    return
  }
  if (phase !== 'locked' || performance.now() >= resetAt) {
    item = choices[cursor % choices.length]
    button(item).setAttribute('data-scan', '')
  }
  cursor++
  draw()
  if (choices.length > 1 || !item) timer = window.setTimeout(scanTick, scanMs)
}

function update() {
  clearTimeout(timer)
  cursor = 0
  scanTick()
}

function stage(index: number) {
  if (phase !== 'ready' && phase !== 'staged') return
  current = index
  phase = 'staged'
  notice = ''
  record('Staged ' + notes[index] + ' silently')
  update()
}

function clearSelection(to: 'ready' | 'parked' | 'locked', text = '') {
  phase = to
  current = -1
  notice = text
  update()
}

function park() {
  if (phase === 'locked' || phase === 'parked') return
  if (pending) {
    pending.park = true
    record('Park requested during sensor check', pending.id)
    draw()
    return
  }
  record('Parked · no note staged')
  clearSelection('parked')
}

function primeAudio() {
  if (!sound) return
  try {
    audio ??= new AudioContext()
    if (audio.state === 'suspended') void audio.resume().catch(() => {})
  } catch {
    audio = null
  }
}

function ring(index: number) {
  if (!sound || audio?.state !== 'running') return false
  const at = audio.currentTime
  for (const [ratio, amp, seconds] of [
    [1, 0.13, 1.5],
    [2.005, 0.035, 0.86],
    [3.994, 0.024, 0.42],
    [5.31, 0.012, 0.19],
  ]) {
    const oscillator = audio.createOscillator()
    const gain = audio.createGain()
    oscillator.frequency.value = hz[index] * ratio
    gain.gain.setValueAtTime(0.0001, at)
    gain.gain.exponentialRampToValueAtTime(amp, at + 0.006)
    gain.gain.exponentialRampToValueAtTime(0.0001, at + seconds)
    oscillator.connect(gain).connect(audio.destination)
    oscillator.start(at)
    oscillator.stop(at + seconds + 0.02)
  }
  return true
}

function expire(req: Strike) {
  if (pending !== req) return
  req.timers.forEach((id) => clearTimeout(id))
  record('No valid receipt · locked, no retry', req.id)
  if (!req.impacted) step(1, 'Timer stalled. Strike skipped.', '—', 'error')
  step(2, 'No match by the deadline.', deadlineMs + ' ms', 'error')
  step(3, 'Suppressed. No contact receipt.', '—', '')
  pending = null
  resetAt = performance.now() + scanMs - 50
  clearSelection('locked')
}

function receipt(report: RequestKey) {
  const req = pending
  if (!req) return
  switch (routeReceipt(req, report, performance.now())) {
    case 'ignore':
      return
    case 'expire':
      return expire(req)
  }
  req.timers.forEach((id) => clearTimeout(id))
  const name = notes[req.index]
  record(name + ' · contact ID matched', req.id)
  step(2, name + ' matched request #' + req.id + '.', contactMs + ' ms')
  let text = req.park ? 'Suppressed by Park.' : 'Touch cue off.'
  let sent = false
  if (vibration && !req.park) {
    try {
      sent = navigator.vibrate(touchMs)
    } catch {
      sent = false
    }
    text = sent ? touchMs + ' ms vibration requested.' : 'Device declined the request.'
  }
  step(3, text, sent ? contactMs + ' ms' : '—', sent ? 'done' : '')
  record(text, req.id)
  nextNote = (req.index + 1) % notes.length
  pending = null
  clearSelection(req.park ? 'parked' : 'ready', name + ' contact confirmed')
}

function impact(req: Strike) {
  if (pending !== req) return
  if (performance.now() - req.start >= deadlineMs) return expire(req)
  req.impacted = true
  const name = notes[req.index]
  const bar = button(name)
  bar.classList.remove('hit')
  void bar.offsetWidth
  bar.classList.add('hit')
  const audible = ring(req.index)
  step(1, audible ? 'Synth tone triggered.' : sound ? 'Audio unavailable.' : 'Muted.', impactMs + ' ms')
  record(name + ' simulated impact' + (audible ? ' · tone triggered' : ''), req.id)
}

function play() {
  if (phase === 'parked') {
    record('Resumed')
    return clearSelection('ready')
  }
  if (phase === 'locked') {
    record('Manual reset · no retry')
    return clearSelection('ready', 'Reset complete')
  }
  if (phase !== 'staged' || pending) return
  primeAudio()
  const req: Strike = {
    id: ++sequence,
    index: current,
    park: false,
    impacted: false,
    start: performance.now(),
    timers: [],
  }
  pending = req
  phase = 'pending'
  const name = notes[current]
  record(name + ' requested' + (drop ? ' · suppress next receipt' : ''), req.id)
  element('request').textContent = '#' + String(req.id).padStart(3, '0') + ' / ' + name
  step(0, name + ' sent once.', '0 ms')
  step(1, 'Waiting for impact.', impactMs + ' ms', '')
  step(2, 'Waiting for a matching ID.', contactMs + ' ms', '')
  step(3, 'Waiting for the contact receipt.', '—', '')
  // Simulate separate impact and receipt so fault injection can suppress just the report.
  req.timers.push(window.setTimeout(() => impact(req), impactMs))
  if (!drop)
    req.timers.push(window.setTimeout(() => receipt({ id: req.id, index: req.index }), contactMs))
  req.timers.push(window.setTimeout(() => expire(req), deadlineMs))
  drop = false
  update()
}

notes.forEach((name, index) => {
  button(name).onclick = () => {
    button(name).blur()
    stage(index)
  }
})
button('play').onclick = () => {
  button('play').blur()
  play()
}
button('park').onclick = () => {
  button('park').blur()
  park()
}
button('cancel').onclick = () => {
  if (phase === 'staged') {
    record('Cancelled silently')
    clearSelection('ready')
  }
}
button('sound').onclick = () => {
  sound = !sound
  if (sound) primeAudio()
  else if (audio) {
    void audio.close().catch(() => {})
    audio = null
  }
  draw()
  button('sound').blur()
}
button('scan').onclick = () => {
  scanning = !scanning
  record(scanning ? 'Scan on' : 'Scan off')
  button('scan').blur()
  // The scanner switch sits below the instrument on a phone.
  if (scanning) element('device').scrollIntoView({ block: 'nearest' })
  update()
}
button('guide').onclick = () => {
  guide = !guide
  draw()
  button('guide').blur()
}
button('drop').onclick = () => {
  drop = !drop
  draw()
  button('drop').blur()
}
button('touch').onclick = () => {
  vibration = !vibration
  record(vibration ? 'Touch enabled' : 'Touch disabled')
  draw()
  button('touch').blur()
}
if (!navigator.vibrate) {
  button('touch').disabled = true
  element('touch-tip').textContent = 'Vibration unavailable in this browser. Visual receipts stay on.'
}

document.addEventListener('keydown', (event) => {
  if (event.altKey || event.ctrlKey || event.metaKey) return
  if (event.key === 'Tab' && scanning) {
    scanning = false
    record('Scan off · keyboard navigation')
    update()
  }
  if (event.key === 'Escape') {
    event.preventDefault()
    if (!event.repeat) park()
    return
  }
  if (event.code === 'Space' || event.key === ' ') {
    if (event.repeat) {
      event.preventDefault()
      return
    }
    if (scanning) {
      event.preventDefault()
      if (item) button(item).click()
      else record('Switch ignored · ' + phase)
      return
    }
    if (event.target instanceof Element && event.target.closest('button,summary,a')) return
    event.preventDefault()
    if (phase === 'staged' || phase === 'parked') play()
    else if (phase === 'pending' || phase === 'locked') record('Switch ignored · ' + phase)
    return
  }
  const index = ['c', 'e', 'g'].indexOf(event.key.toLowerCase())
  if (index !== -1 && !event.repeat && (phase === 'ready' || phase === 'staged')) {
    if (document.activeElement instanceof HTMLElement) document.activeElement.blur()
    stage(index)
  }
})

document.addEventListener('visibilitychange', () => {
  if (!document.hidden) return
  if (pending) pending.park = true
  if (phase === 'staged' || scanning) {
    scanning = false
    park()
    update()
  }
})
update()
