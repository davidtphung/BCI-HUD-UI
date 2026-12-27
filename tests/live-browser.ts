import assert from 'node:assert/strict'
import { readFile, writeFile, mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import { chromium } from 'playwright'
import { type Take, playedNotes, programs } from '../src/live/take'
import { type Channels } from '../src/adapters/SignalAdapter'
import { practiceRow } from '../src/live/instrument'

// All device packets in this test are generated inside the test process.
// Neither a real receiver nor a websocket on the host is used.
const origin = new URL(process.env.TEST_URL ?? 'http://127.0.0.1:4174/').origin
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH })
const page = await browser.newPage({
  acceptDownloads: true,
  hasTouch: true,
  viewport: { width: 1240, height: 820 },
})
page.setDefaultTimeout(10000)
const errors: string[] = []
const downloads: string[] = []
page.on('request', (r) => {
  if (
    r.method() !== 'GET' ||
    (!r.url().startsWith(origin + '/') && !r.url().startsWith('blob:' + origin + '/'))
  )
    errors.push(r.url())
})
page.on('pageerror', (e) => errors.push(e.message))
page.on('console', (m) => {
  if (/content security policy|mixed content/i.test(m.text())) errors.push(m.text())
})
page.on('download', (d) => downloads.push(d.suggestedFilename()))
const button = (name: string) => page.getByRole('button', { name, exact: true })
const click = async (name: string) => button(name).click()
const save = async (name: string) => {
  const pending = page.waitForEvent('download')
  await click(name)
  return readFile(await (await pending).path())
}
const read = async () => JSON.parse((await save('Save signals · JSON')).toString()) as Take
const noOverflow = async () => {
  const dims = await page.evaluate(() => [innerWidth, document.documentElement.scrollWidth])
  assert.equal(dims[0], dims[1])
}
const testWidths = async () => {
  for (const width of [320, 390, 560, 700, 760, 810, 980, 1320]) {
    await page.setViewportSize({ width, height: 850 })
    await noOverflow()
  }
}
const clear = async () => {
  await click('Clear take')
  await click('Confirm clear')
}
const sounding = async (n: number) => {
  await page.waitForFunction((n) => document.querySelectorAll('.strip.playing').length === n, n)
}
const connect = async () => {
  if (!(await button('Connect Ganglion').isVisible())) await page.locator('.board summary').click()
  await click('Connect Ganglion')
}
let connections = 0
let board = 1,
  held = 0,
  stall = false,
  skip = false
const timers = new Set<ReturnType<typeof setInterval>>()
function signal(k: number, mask: number): Channels {
  return practiceRow(k, mask).map((v, i) => v + 1100 * (i + 1)) as Channels
}
// Optional long test. Drive the display cues through the emulated transport,
// then use the actual JSON and Python trainer. Never keep the mock board data.
async function trainAndPlay(python: string) {
  const mode = page.getByLabel('Recording mode')
  await mode.selectOption('chords')
  await page.getByRole('checkbox', { name: /I agree/ }).check()
  await click('Start cues')
  for (const mask of programs.chords.flat()) {
    await page.locator('.step b').filter({ hasText: /^Rest/ }).waitFor()
    held = 0
    const names = [0, 1, 2, 3].filter((i) => mask & (1 << i)).map((i) => 'CH' + (i + 1))
    await page.getByText('Activate ' + names.join(' + '), { exact: true }).waitFor()
    held = mask
    await sounding(names.length)
  }
  await page.locator('.review').waitFor()
  held = 0
  const file = await save('Save signals · JSON')
  const data = JSON.parse(file.toString()) as Take
  assert.equal(data.status, 'complete')
  assert.equal(data.samples.length, 14400)
  assert.equal(data.cues.filter((c) => c.presented_ms !== null).length, 36)
  assert.equal(playedNotes(data).length, 24)
  const dir = await mkdtemp(join(tmpdir(), 'emulated-ganglion-'))
  try {
    const input = join(dir, 'test-fixture.json')
    const output = join(dir, 'fit')
    await writeFile(input, file, { mode: 0o600 })
    await promisify(execFile)(python, ['-I', 'analysis/live/train.py', input, '--output', output])
    const metrics = JSON.parse(await readFile(join(output, 'metrics.json'), 'utf8'))
    assert.equal(metrics.train_windows, 72)
    assert.equal(metrics.held_out_windows, 36)
    assert.equal(metrics.exact_matches, 12)
    assert.equal(metrics.played_matches, 12)
    assert.equal(metrics.played_false_rest_cues, 0)
    await clear()
    await mode.selectOption('free')
    await page.locator('.mixer summary').click()
    await page.getByLabel('Voice model JSON').setInputFiles(join(output, 'voice-model.json'))
    await button('Use RMS gates').waitFor()
    await page.waitForTimeout(700)
    held = 15
    await sounding(4)
    held = 0
    await sounding(0)
    await click('Use RMS gates')
    await page.locator('.mixer summary').click()
    console.log(
      'Emulation only: 72 s of paired packets → 14,400 rows → PyTorch → predicted chord and release.',
    )
  } finally {
    await rm(dir, { force: true, recursive: true })
  }
}
try {
  await page.addInitScript({
    content: `
    window.sent = []
    Object.defineProperty(navigator, 'requestMIDIAccess', {
      value: async (opts) => {
        if (opts.sysex !== false) throw Error('Unexpected MIDI system access')
        const output = {
          state: 'connected', id: 'test', name: 'Test port',
          open: async () => {}, close: async () => {},
          send: (data) => window.sent.push(data),
        }
        return {outputs: new Map([['test', output]])}
      },
    })
  `,
  })
  await page.routeWebSocket(/^ws:\/\/localhost:8765\/?$/, (socket) => {
    connections++
    const start = performance.now()
    let n = 0
    const id = setInterval(() => {
      if (stall) return
      const rows = []
      while (n < Math.floor((performance.now() - start) / 5)) {
        if (skip) {
          n += 2
          skip = false
        }
        rows.push({
          board: board === -1 ? 'Synthetic' : 'Ganglion',
          board_id: board,
          hz: 200,
          packet: Math.floor(n / 2) % 100,
          brainflow_ms: 10 * Math.floor(n / 2) + 0.75,
          t_ms: n * 5,
          ch: signal(n, held),
        })
        n++
      }
      if (rows.length) socket.send(JSON.stringify(rows))
    }, 20)
    timers.add(id)
    socket.onClose(() => {
      clearInterval(id)
      timers.delete(id)
    })
  })
  await page.goto(origin + '/live/')
  await page.getByRole('heading', { name: 'Ganglion Live' }).waitFor()
  assert.equal(await page.locator('.scope').count(), 4)
  assert.equal(await page.evaluate(() => window.isSecureContext), true)
  await page.evaluate(() => document.fonts.ready)
  await testWidths()
  await click('Record')
  for (const key of 'asdf') await page.keyboard.down(key)
  await sounding(4)
  await button('Sound on').waitFor()
  await page.waitForTimeout(350)
  for (const key of 'asdf') await page.keyboard.up(key)
  await sounding(0)
  await click('Stop')
  await testWidths()
  const practice = await read()
  assert.equal(practice.source, 'Practice')
  assert.equal(practice.mode, 'free')
  assert.equal(practice.board_id, null)
  assert.ok(practice.samples.some((r) => r.voices === 15))
  assert.ok(practice.samples.every((r) => r.packet === undefined && r.brainflow_ms === undefined))
  assert.equal(playedNotes(practice).length, 4)
  const midi = await save('Save MIDI')
  assert.equal(midi.toString('ascii', 0, 4), 'MThd')
  for (let c = 0; c < 4; c++) assert.ok(midi.includes(0x90 + c))
  await click('Preview WAV')
  await page.locator('audio').waitFor()
  const wav = await save('Save WAV')
  assert.equal(wav.toString('ascii', 0, 4), 'RIFF')
  assert.equal(wav.readUInt32LE(24), 24000)
  const samples = new Int16Array(wav.buffer, wav.byteOffset + 44, (wav.length - 44) / 2)
  assert.ok(samples.some((x) => Math.abs(x) > 1000))
  assert.equal(samples.length, practice.samples.length * 120 + 3840)
  await testWidths()
  await clear()
  await page.setViewportSize({ width: 375, height: 840 })
  const points = await page.locator('button.pad').evaluateAll((buttons) =>
    buttons.map((b) => {
      const box = b.getBoundingClientRect()
      return { x: box.x + 12, y: box.y + 14 }
    }),
  )
  const touch = await page.context().newCDPSession(page)
  await touch.send('Input.dispatchTouchEvent', {
    type: 'touchStart',
    touchPoints: [points[1], points[2]],
  })
  await sounding(2)
  await touch.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
  await sounding(0)
  await page.locator('.mixer summary').click()
  await testWidths()
  if (process.env.LIVE_MODEL) {
    await page.getByLabel('Voice model JSON').setInputFiles(process.env.LIVE_MODEL)
    await button('Use RMS gates').waitFor()
    await page.waitForTimeout(620)
    for (const key of 'asdf') await page.keyboard.down(key)
    await sounding(4)
    for (const key of 'asdf') await page.keyboard.up(key)
    await sounding(0)
    await click('Use RMS gates')
  }
  await page.getByLabel('Mute CH2').check()
  await click('Show MIDI outputs')
  const destination = page.getByLabel('MIDI destination')
  assert.equal(await destination.inputValue(), '')
  await destination.selectOption('test')
  await page.getByText('· MIDI on', { exact: true }).waitFor()
  await page.locator('.mixer summary').click()
  for (const key of 'asdf') await page.keyboard.down(key)
  await sounding(3)
  await page.keyboard.press('Escape')
  await sounding(0)
  for (const key of 'asdf') await page.keyboard.up(key)
  await button('Enable sound').waitFor()
  const messages = await page.evaluate(() => Reflect.get(window, 'sent') as number[][])
  assert.deepEqual(
    messages.sort(),
    [
      [144, 60, 84],
      [146, 67, 84],
      [147, 72, 84],
      [128, 60, 0],
      [130, 67, 0],
      [131, 72, 0],
    ].sort(),
  )
  await page.locator('.mixer summary').click()
  await page.getByLabel('Mute CH2').uncheck()
  await page.locator('.mixer summary').click()
  assert.equal(connections, 0)
  assert.equal(downloads.length, 3)
  console.log(
    'Practice passed: touch, keys, mute, panic, chords, four-channel MIDI, non-silent WAV, raw JSON.',
  )
  await click('Ganglion')
  await testWidths()
  assert.ok(await button('Record').isDisabled())
  await page.keyboard.press('a')
  await sounding(0)
  board = -1
  await connect()
  await page.getByText(/Synthetic bridge detected/).waitFor()
  assert.ok(await button('Record').isDisabled())
  board = 1
  await connect()
  await page.getByText('Four channels connected').waitFor()
  assert.ok(await button('Record').isDisabled())
  await click('Enable sound')
  await click('Calibrate · 15s')
  for (let i = 0; i < 4; i++) {
    await page.getByText('Activate CH' + (i + 1), { exact: true }).waitFor()
    held = 1 << i
    await page.getByText(/^Rest/).first().waitFor()
    held = 0
  }
  await page.getByText(/Four voices calibrated/).waitFor()
  if (process.env.LIVE_PYTHON) await trainAndPlay(process.env.LIVE_PYTHON)
  const consent = page.getByRole('checkbox', { name: /I agree/ })
  await consent.check()
  await click('Record')
  await page.waitForTimeout(210)
  held = 15
  await sounding(4)
  await page.waitForTimeout(400)
  skip = true
  await page
    .getByText(/stream was interrupted/)
    .first()
    .waitFor()
  await sounding(0)
  const raw = await read()
  assert.equal(raw.source, 'Ganglion')
  assert.equal(raw.status, 'interrupted')
  assert.equal(raw.board_id, 1)
  assert.equal(raw.settings.filter((v) => v.profile?.status === 'ready').length, 4)
  assert.ok(raw.samples.some((r) => r.voices === 15))
  for (const [i, row] of raw.samples.entries()) {
    const pair = (row.brainflow_ms! - 0.75) / 10
    assert.equal(row.t_ms, i * 5)
    assert.equal(row.packet, pair % 100)
    assert.ok(
      [0, 1].some((offset) =>
        [0, 15].some((key) => signal(2 * pair + offset, key).every((v, j) => v === row.ch[j])),
      ),
    )
  }
  await clear()
  held = 0
  board = 46
  await connect()
  await page.getByText('Ganglion · BLE').waitFor()
  assert.equal(await consent.isChecked(), false)
  await consent.check()
  await click('Record')
  await page.waitForTimeout(290)
  stall = true
  await page
    .getByText(/stream was interrupted/)
    .first()
    .waitFor()
  const ble = await read()
  assert.equal(ble.status, 'interrupted')
  assert.equal(ble.board_id, 46)
  assert.ok(ble.samples.length >= 20)
  assert.ok(ble.settings.every((s) => s.profile === null))
  assert.equal(connections, 3)
  assert.deepEqual(errors, [])
  console.log(
    'Ganglion Live passed: synthetic rejection, emulated USB + native profiles, calibration, consent, four voices, exact raw voltages, packet loss + stall recovery, MIDI/WAV/JSON and layout.',
  )
} finally {
  for (const id of timers) clearInterval(id)
  await browser.close()
}
