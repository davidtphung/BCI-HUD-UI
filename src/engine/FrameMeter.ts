// Animation callback spacing measures browser delivery, not GPU work or the
// decoder's 200 Hz sampling rate. Drop time spent in a background tab.
export class FrameMeter {
  private previous?: number
  private durations = new Float64Array(240)
  private next = 0
  private size = 0

  reset() {
    this.previous = undefined
    this.next = this.size = 0
  }

  tick(now: number) {
    const last = this.previous
    this.previous = now
    if (last === undefined || now <= last) return
    this.durations[this.next] = now - last
    this.next = (this.next + 1) % this.durations.length
    if (this.size < this.durations.length) this.size++
  }

  // Only called when the engineering drawer renders, never inside the paint loop.
  read() {
    const ms: number[] = []
    let elapsed = 0
    for (let i = 0; i < this.size && elapsed < 1000; i++) {
      const delta = this.durations[(this.next - i - 1 + this.durations.length) % this.durations.length]
      ms.push(delta)
      elapsed += delta
    }
    if (!ms.length) return null
    const mean = elapsed / ms.length
    const sorted = [...ms].sort((a, b) => a - b)
    return {
      fps: 1000 / mean,
      mean,
      p95: sorted[Math.ceil(sorted.length * 0.95) - 1],
      samples: ms.reverse(),
    }
  }
}
