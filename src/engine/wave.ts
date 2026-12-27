import { playNote } from './audio'
// Render the same voices offline to a mono PCM file with a short release tail.
export async function renderLoop(
  steps: number[],
  bpm: number,
  voice: number,
  name = 'telepathy-melody.wav',
) {
  const rate = 44100,
    dt = 30 / bpm
  const ctx = new OfflineAudioContext(1, Math.ceil((dt * steps.length + 1) * rate), rate)
  steps.forEach((v, i) => {
    if (v >= 0) playNote(v, voice, ctx, i * dt)
  })
  const signal = (await ctx.startRendering()).getChannelData(0)
  const bytes = new DataView(new ArrayBuffer(44 + 2 * signal.length))
  const put = (offset: number, value: number) => bytes.setUint32(offset, value, true)
  const word = (offset: number, value: string) =>
    [...value].forEach((c, i) => bytes.setUint8(offset + i, c.charCodeAt(0)))
  word(0, 'RIFF')
  put(4, bytes.byteLength - 8)
  word(8, 'WAVEfmt ')
  put(16, 16)
  put(20, 65537)
  put(24, rate)
  put(28, 2 * rate)
  put(32, 16 * 65536 + 2)
  word(36, 'data')
  put(40, signal.length * 2)
  signal.forEach((v, i) => bytes.setInt16(44 + i * 2, Math.max(-1, Math.min(1, v)) * 32767, true))
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob([bytes.buffer], { type: 'audio/wav' }))
  a.download = name
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 3000)
}
