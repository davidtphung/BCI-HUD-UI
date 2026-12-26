// RETURN · Simulated contact router. No hardware or real clock.
export const deadlineMs = 800
export const tapMs = 35

export function createRouter({ touch = false } = {}) {
  let lastTime = 0
  let nextId = 1
  let staged = null
  let pending = null
  let fault = false
  let parked = false

  // Each call returns only the newly requested effects, never earlier ones.
  return function step(now, event) {
    if (!Number.isFinite(now) || now < lastTime) throw new RangeError('Expected monotonic time in ms')
    lastTime = now
    const effects = []

    // Deadline takes precedence over a report even if the timer never ran.
    if (pending && now - pending.sentAt >= deadlineMs) {
      pending = null
      fault = true
      effects.push({ type: 'timeout' })
    }

    switch (event.type) {
      case 'park':
        staged = null
        parked = true
        break
      case 'resume':
        if (!fault && !pending) parked = false
        break
      case 'stage':
        if (!parked && !fault && !pending && ['C', 'E', 'G'].includes(event.key)) staged = event.key
        break
      case 'cancel':
        staged = null
        break
      case 'send':
        if (staged && !pending && !parked && !fault) {
          if (!Number.isSafeInteger(nextId)) throw new RangeError('Session ID space exhausted')
          pending = { id: nextId++, key: staged, sentAt: now }
          staged = null
          effects.push({ type: 'strike', ...pending })
        }
        break
      case 'contact':
        if (pending && event.id === pending.id && event.key === pending.key) {
          effects.push({ type: 'matched', id: pending.id, key: pending.key })
          if (touch === true && !parked) effects.push({ type: 'tap', ms: tapMs, id: pending.id })
          pending = null
        }
        break
      case 'reset':
        if (fault) fault = false
        break
      case 'tick':
        break
      default:
        throw new TypeError('Unknown event')
    }

    const state = fault ? 'fault' : pending ? 'waiting' : parked ? 'parked' : staged ? 'staged' : 'ready'
    return { state, parked, effects }
  }
}
