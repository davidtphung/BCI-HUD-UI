let context: AudioContext | undefined
export function enableAudio() {
  if (!window.AudioContext) return
  context ??= new AudioContext()
  if (context.state === 'suspended') void context.resume()
  return context
}
export function tone(
  freq: number,
  length: number,
  type: OscillatorType = 'sine',
  volume = 0.1,
  delay = 0,
  ctx: BaseAudioContext | undefined = enableAudio(),
) {
  if (!ctx) return
  const o = ctx.createOscillator(),
    g = ctx.createGain(),
    start = ctx.currentTime + delay
  o.type = type
  o.frequency.value = freq
  g.gain.setValueAtTime(0.0001, start)
  g.gain.exponentialRampToValueAtTime(volume, start + Math.min(0.01, length * 0.15))
  g.gain.exponentialRampToValueAtTime(0.0001, start + length)
  o.connect(g)
  g.connect(ctx.destination)
  o.start(start)
  o.stop(start + length)
}
export function detent(id: number, ok: boolean) {
  tone(ok ? [700, 310, 420, 520, 610, 840][id] : 165, 0.012, 'triangle', 0.26)
}
export const notes = ['C', 'D', 'E', 'G', 'A', 'C′', 'D′', 'E′']
export function playNote(
  i: number,
  voice: number,
  ctx: BaseAudioContext | undefined = enableAudio(),
  delay = 0,
) {
  const note = (hz: number, d: number, w: OscillatorType = 'sine', vol = 0.1) =>
    tone(hz, d, w, vol, delay, ctx)
  const base = 261.626 * 2 ** ([0, 2, 4, 7, 9, 12, 14, 16][i] / 12)
  if (voice === 2) {
    note(base / 2, 0.9)
    note(base * 0.75, 0.9)
    note(base, 0.9)
  } else {
    note(base, voice ? 0.36 : 1, voice ? 'triangle' : 'sine', 0.15)
    note(base * 2.01, 0.45, 'sine', 0.03)
  }
}
