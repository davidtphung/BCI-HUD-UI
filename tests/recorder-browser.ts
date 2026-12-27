import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { protocol, type Summary, compare } from '../src/recorder/protocol'
import { readSummary } from '../src/recorder/files'

const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH })
const base = process.env.TEST_URL ?? 'http://127.0.0.1:5173/'
const practice = Boolean(process.env.RECORDER_PRACTICE)
let timer: ReturnType<typeof setInterval> | undefined
const page = await browser.newPage({
  viewport: practice ? { width: 390, height: 844 } : { width: 1280, height: 920 },
})
try {
  const errors: string[] = []
  page.on('pageerror', (e) => {
    console.error(e.message)
    errors.push(e.message)
  })
  page.on('console', (msg) => {
    if (/content security policy/i.test(msg.text())) errors.push(msg.text())
  })
  page.on('request', (req) => {
    if (
      req.url().startsWith('http') &&
      (new URL(req.url()).origin !== new URL(base).origin || req.method() !== 'GET')
    )
      errors.push(req.url())
  })
  const button = (name: string) => page.getByRole('button', { name, exact: true })
  const click = (name: string) => button(name).click()
  const title = (name: string) => page.getByRole('heading', { name, exact: true }).waitFor()
  const shot = async (name: string) => {
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true)
    if (process.env.RECORDER_SCREENSHOTS)
      await page.screenshot({
        path: '/tmp/' + (practice ? 'practice' : 'board') + '-' + name + '.png',
        fullPage: true,
      })
  }
  const download = async (name: string) => {
    const file = page.waitForEvent('download')
    await click(name)
    return readFile(await (await file).path())
  }
  page.setDefaultTimeout(23000)
  let strength = 0
  let wire: 'Ganglion' | 'Synthetic' | 'Stall' = 'Synthetic'
  let connections = 0
  // Test-only WebSocket inside this isolated browser context. No board is opened.
  await page.routeWebSocket(/^ws:\/\/localhost:8765\/?$/, (socket) => {
    connections++
    const start = performance.now()
    let index = 0
    const id = (timer = setInterval(() => {
      if (wire === 'Stall') return
      const tick = Math.floor((performance.now() - start) / 5)
      const frames = []
      while (index < tick) {
        const k = index++
        frames.push({
          board: wire,
          hz: 200,
          board_id: wire === 'Ganglion' ? 46 : -1,
          t_ms: k * 5,
          packet: Math.floor(k / 2) % 100,
          brainflow_ms: Math.floor(k / 2) * 10,
          ch: [1, 2, 3, 4].map((i) => (i === 3 ? strength + 4 : i) * Math.sin(((k + i) * Math.PI) / 4)),
        })
      }
      if (frames.length) socket.send(JSON.stringify(frames))
    }, 20))
    socket.onClose(() => clearInterval(id))
  })
  await page.goto(base + 'recorder/')
  await title('One switch. Two takes.')
  assert.equal(connections, 0)
  assert.ok(await button('Start session').isDisabled())
  if (!practice) {
    await click('Connect Ganglion')
    await page.getByText(/Synthetic bridge detected/).waitFor()
    assert.ok(await button('Start session').isDisabled())
    wire = 'Ganglion'
    await click('Connect Ganglion')
    await page.getByText(/Connected · four/).waitFor()
    assert.ok(await button('Start session').isDisabled())
    await page.getByRole('checkbox', { name: /I agree/ }).check()
    await click('Start session')
    await click('Start cues')
    await page.waitForTimeout(500)
    wire = 'Stall'
    await title('Recording interrupted')
    const partial = JSON.parse((await download('Save incomplete recording')).toString())
    assert.equal(partial.complete, false)
    assert.ok(partial.segments[0].frames.length)
    assert.equal(partial.summary, null)
    await click('Clear and start over')
    wire = 'Ganglion'
    await click('Connect Ganglion')
    await page.getByText(/Connected · four/).waitFor()
  } else await click('Practice')
  await click('CH3')
  await click('50 Hz')
  await page.getByRole('checkbox', { name: /I agree/ }).check()
  await shot('setup')
  await click(practice ? 'Start practice' : 'Start session')
  async function pulse(time: number) {
    strength = 78
    if (practice) await page.keyboard.down('Space')
    await page.waitForTimeout(time)
    if (practice) await page.keyboard.up('Space')
    strength = 0
  }
  async function round(after: boolean) {
    await title('Follow the mint cues')
    if (!practice) await click(after ? '2' : '0')
    await click('Start cues')
    await page.getByText('Cue 1 / 8', { exact: true }).waitFor()
    await shot('cues')
    for (let i = 0; i < protocol.targets.length; i++) {
      await page.getByText('Cue ' + (i + 1) + ' / 8', { exact: true }).waitFor()
      if (protocol.targets[i] && (after || i !== 2)) await pulse(230)
    }
    await title('Create a phrase')
    await click('Start music')
    await page.getByText('Bar 1 / 4 · Step 1 / 16').waitFor()
    await pulse(245)
    await shot('notes')
    await page.getByText('Bar 2 / 4 · Step 6 / 16').waitFor()
    await pulse(230)
    if (after) {
      await page.getByText('Bar 3 / 4 · Step 12 / 16').waitFor()
      await pulse(250)
    }
    await title('Take a moment')
    await click(after ? '3' : '5')
    await click(after ? 'See results' : 'Review calibration')
  }
  await round(false)
  await click('Start calibration')
  await page.getByText('Activate', { exact: true }).waitFor()
  await pulse(4560)
  await round(true)
  await title('Before and after calibration')
  await shot('report')
  const raw = JSON.parse((await download('Raw recording')).toString())
  assert.ok(raw.complete)
  const report = JSON.parse((await download('Summary JSON')).toString())
  assert.equal('segments' in report, false)
  const summary: Summary = readSummary(raw)
  assert.deepEqual(summary, readSummary(report))
  assert.equal(summary.source, practice ? 'Practice' : 'Ganglion')
  assert.equal(summary.settings.channel, 3)
  assert.equal(summary.settings.notch, 50)
  const result = compare(summary)
  assert.equal(result.before.correct, 7)
  assert.equal(result.after.correct, 8)
  assert.equal(result.before.notes, 2)
  assert.equal(result.after.notes, 3)
  assert.equal(result.delta.fatigueChange, practice ? null : -4)
  assert.deepEqual(
    raw.segments.map((s: { frames: unknown[] }) => s.frames.length),
    [2960, 2960, 2400, 2960, 2960],
  )
  assert.deepEqual(
    raw.segments.map((s: { displayCues: unknown[] }) => s.displayCues.length),
    [8, 16, 2, 8, 16],
  )
  if (!practice)
    assert.ok(
      raw.segments[2].frames.every(
        (row: { ch: number[]; packet: number }) => row.ch.length === 4 && Number.isFinite(row.packet),
      ),
    )
  const wave = await download('Save after WAV')
  assert.equal(wave.toString('ascii', 0, 4), 'RIFF')
  assert.ok(wave.subarray(44).some((v) => v !== 0))
  await click('Play before')
  await click('Stop before')
  await page.getByText('Inspect the recorded signal').click()
  const slider = page.getByRole('slider', { name: 'Inspect sample' })
  const prior = await slider.inputValue()
  await click('Next click →')
  assert.notEqual(await slider.inputValue(), prior)
  const sample = await slider.inputValue()
  await page.getByRole('button', { name: /^Replay ·/ }).click()
  await page
    .locator('.threshold-score')
    .getByText(/Replay ·/)
    .waitFor()
  assert.equal(await slider.inputValue(), sample)
  await shot('trace')
  await page.locator('.trace-review select').selectOption('2')
  assert.equal(await page.getByRole('button', { name: /^Replay ·/ }).count(), 0)
  assert.equal(await slider.getAttribute('max'), '2399')
  await slider.press('End')
  assert.equal(await slider.inputValue(), '2399')
  await page.locator('.trace-review select').selectOption('4')
  assert.equal(await slider.getAttribute('max'), '2959')
  await page
    .locator('.threshold-score')
    .getByText(/Recorded · 3 of 16 notes/)
    .waitFor()
  await click('Replay · 40.0 µV')
  assert.deepEqual(readSummary(JSON.parse((await download('Summary JSON')).toString())), summary)
  await page.getByText('Inspect the recorded signal').click()
  await click('View in case study')
  await page.waitForURL(base + 'case-study/#session')
  await page.getByText(/private summary in this tab/).waitFor()
  await page.waitForFunction(
    () => Math.abs(document.querySelector('#session')!.getBoundingClientRect().top) < 20,
  )
  assert.ok(
    await page
      .locator('.pair-report table')
      .innerText()
      .then((s) => s.includes('87.5%')),
  )
  assert.equal(await page.evaluate(() => sessionStorage.getItem('telepathy:ganglion:handoff:v1')), null)
  await click('Clear local results')
  await page.locator('.pair-meta').getByText('Simulated example').waitFor()
  const file = page.getByLabel('Choose a session JSON')
  await file.setInputFiles({
    name: 'session.json',
    mimeType: 'application/json',
    buffer: Buffer.from('{"complete":false}'),
  })
  await page.getByRole('alert').waitFor()
  await file.setInputFiles({
    name: 'summary.json',
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify(report)),
  })
  await page.getByText(/private summary in this tab/).waitFor()
  await page.getByRole('link', { name: 'Open session recorder' }).click()
  await title('One switch. Two takes.')
  await file.setInputFiles({
    name: 'raw.json',
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify(raw)),
  })
  await title('Before and after calibration')
  await page.getByText('Inspect the recorded signal').click()
  await page.getByText(/Replayed all five segments locally/).waitFor()
  assert.equal(await slider.getAttribute('max'), '2959')
  await click('Clear & return')
  await title('One switch. Two takes.')
  raw.segments[0].frames.splice(650, 1)
  await file.setInputFiles({
    name: 'corrupt.json',
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify(raw)),
  })
  await page.getByRole('alert').waitFor()
  assert.deepEqual(errors, [])
  assert.equal(connections, practice ? 0 : 3)
  console.log(practice ? 'Practice pass' : 'Mock wire pass', summary.source, result.delta)
} catch (error) {
  console.error(
    'Recorder screen',
    await page
      .locator('main')
      .innerText({ timeout: 1000 })
      .catch(() => page.url()),
  )
  throw error
} finally {
  clearInterval(timer)
  await browser.close()
}
