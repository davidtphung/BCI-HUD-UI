import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { chromium } from 'playwright'
import { Playback } from '../src/adapters/SignalAdapter'
import { readRecording } from '../src/recorder/files'

const standalone = process.env.OFFLINE_LAB
const origin = standalone
  ? 'https://offline.example.test'
  : new URL(process.env.TEST_URL ?? 'http://127.0.0.1:4173/').origin
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH })
const page = await browser.newPage({
  viewport: { width: 1360, height: 930 },
  acceptDownloads: true,
  offline: !!standalone,
  reducedMotion: 'reduce',
})
const failures: string[] = []
let downloads = 0
page.on('pageerror', (e) => failures.push(e.message))
page.on('console', (m) => {
  if (/mixed content|content security policy/i.test(m.text())) failures.push(m.text())
})
page.on('websocket', (w) => {
  if (!w.url().includes('token=')) failures.push(w.url())
})
page.on('request', (r) => {
  if (
    r.method() !== 'GET' ||
    (!r.url().startsWith(origin + '/') && !r.url().startsWith('blob:' + origin + '/'))
  )
    failures.push(r.url())
})
page.on('download', () => downloads++)
const button = (name: string) => page.getByRole('button', { name, exact: true })
const link = (name: string) => page.getByRole('link', { name, exact: true })
const save = async (name: string) => {
  const event = page.waitForEvent('download')
  await button('Save ' + name).click()
  const file = await event
  assert.equal(file.suggestedFilename(), 'simulated-quiet-' + name)
  return readFile(await file.path())
}
const slider = page.getByLabel('Session time')
const table = page.getByRole('table', { name: 'Threshold comparison' })
const firstRow = table.locator('tbody tr').first().locator('td')
const time = () => slider.evaluate((e: HTMLInputElement) => e.valueAsNumber * 5)
page.setDefaultTimeout(15000)
try {
  if (standalone) {
    const body = await readFile(standalone)
    await page.route('**/*', async (route) => {
      assert.equal(new URL(route.request().url()).pathname, '/datasets/')
      await route.fulfill({ body, contentType: 'text/html; charset=utf-8' })
    })
  }
  // Count actual WebAudio voices, including when multiple samples pass per frame.
  await page.addInitScript(() => {
    const original = AudioContext.prototype.createOscillator
    AudioContext.prototype.createOscillator = function () {
      const el = document.documentElement
      el.dataset.voices = String(Number(el.dataset.voices ?? 0) + 1)
      return original.call(this)
    }
  })
  const voices = () => page.evaluate(() => Number(document.documentElement.dataset.voices ?? 0))
  await page.goto(origin + '/datasets/')
  await page.getByRole('heading', { name: 'Signal datasets' }).waitFor()
  await page.evaluate(() => document.fonts.ready)
  assert.equal(await time(), 0)
  assert.equal(await voices(), 0)
  assert.deepEqual(await firstRow.allTextContents(), ['62.5%', '100%', '100%'])
  await button('Next burst').click()
  assert.equal(await time(), 2395)
  await button('Calibration').click()
  assert.equal(await time(), 29600)
  await slider.press('ArrowRight')
  assert.equal(await time(), 29605)
  await button('After · music').click()
  assert.equal(await time(), 56400)
  await page.getByLabel('Playback speed').selectOption('4')
  await button('Play').click()
  await page.waitForFunction(() => Number(document.documentElement.dataset.voices) > 0)
  await button('Pause').click()
  const stop = await time()
  assert.ok(stop >= 58530 && stop < 71200)
  await page.waitForTimeout(150)
  assert.equal(await time(), stop)
  await button('Rewind').click()
  assert.equal(await time(), 0)
  await button('Mute notes').click()
  const count = await voices()
  await button('After · music').click()
  await page.getByLabel('Playback speed').selectOption('8')
  await button('Play').click()
  await button('Play').waitFor()
  assert.equal(await time(), 71195)
  assert.equal(await voices(), count)
  await button('Enable notes').click()
  await button('Play').click()
  await button('Pause').click()
  assert.ok((await time()) < 14800)
  await page.getByRole('slider', { name: 'Try a threshold' }).press('End')
  assert.deepEqual(await firstRow.allTextContents(), ['62.5%', '100%', '25%'])
  await page.getByRole('button', { name: /^Unwanted clicks/ }).click()
  assert.match(page.url(), /#artifacts$/)
  assert.deepEqual((await firstRow.allTextContents()).slice(0, 2), ['100%', '75%'])
  await button('Run checks').click()
  await page.getByText(/9 of 9 checks passed/).waitFor()
  await page.locator('.full-results > summary').click()
  await page.getByText('Inspect the recorded signal').click()
  await page.getByLabel('Inspect sample').waitFor()
  assert.equal(await page.locator('.pair-meta b').innerText(), 'Simulated example')
  for (const width of [320, 375, 390, 430, 600, 810, 851, 960, 1280]) {
    await page.setViewportSize({ width, height: 850 })
    assert.ok(
      await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
      'Overflow at ' + width,
    )
  }
  await page.setViewportSize({ width: 390, height: 844 })
  for (const id of ['clean', 'mains', 'repeat', 'quiet']) {
    await page.getByLabel('Choose a simulation').selectOption(id)
    assert.equal(await time(), 0)
    await button('Run checks').click()
    await page.getByText(/9 of 9 checks passed/).waitFor()
  }
  assert.equal(downloads, 0)
  await page.setViewportSize({ width: 1280, height: 900 })
  const raw = await save('recording.json')
  const session = readRecording(JSON.parse(raw.toString()))
  assert.equal(session.summary.source, 'Example')
  assert.equal(session.segments?.length, 5)
  await page.getByRole('button', { name: /^Spring Lab JSON/ }).click()
  const studio = await save('playback.json')
  const play = new Playback(JSON.parse(studio.toString()).runs[0].frames)
  assert.equal(play.sample(0).source, 'Playback')
  for (const [label, file, count] of [
    ['Samples CSV', 'samples.csv', 14241],
    ['Events CSV', 'events.csv', 0],
    ['Bridge JSONL', 'bridge.jsonl', 3560],
    ['OpenBCI GUI', 'openbci.txt', 14246],
  ] as const) {
    await page.getByRole('button', { name: new RegExp('^' + label) }).click()
    const text = (await save(file)).toString()
    if (file === 'openbci.txt') {
      assert.match(text, /BoardBrainFlowSynthetic\n%SIMULATED/)
      assert.match(await page.getByLabel('File preview', { exact: true }).innerText(), /EXG Channel 3/)
    }
    if (count) assert.equal(text.trim().split('\n').length, count)
    else assert.match(text, /,gesture,/)
  }
  assert.equal(downloads, 6)
  if (!standalone) {
    await page.getByRole('button', { name: /^Mains hum/ }).click()
    await link('Run in Spring Lab').click()
    await page.waitForURL(origin + '/#dataset/mains')
    await page.getByText(/Simulated playback/).waitFor()
    await page.getByText('REPLAY', { exact: true }).waitFor()
    await page.getByText(/Scripted cursor/).waitFor()
    assert.equal(await link('Mains hum').getAttribute('href'), './datasets/#mains')
    assert.match(await page.locator('.source-menu summary').innerText(), /Playback/)
    await button('Signal settings').click()
    assert.equal(await button('50 Hz').getAttribute('aria-pressed'), 'true')
    await button('Close').click()
    await button('Stop playback').click()
    await page.waitForURL(origin + '/')
    assert.match(await page.locator('.source-menu summary').innerText(), /Simulator/)
    await page.goto(origin + '/datasets/')
    await link('Recorder').click()
    await page
      .getByLabel('Choose a session JSON')
      .setInputFiles({ name: 'recording.json', mimeType: 'application/json', buffer: raw })
    await page.getByRole('heading', { name: 'Before and after calibration' }).waitFor()
    await page.getByText('Inspect the recorded signal').click()
    await page.getByText(/Replayed all five segments locally/).waitFor()
    assert.equal(await page.locator('.pair-meta b').innerText(), 'Simulated example')
    await page.goto(origin + '/')
    await button('Signal settings').click()
    await button('Playback').click()
    await page
      .locator('input[type=file][accept=".json"]')
      .setInputFiles({ name: 'playback.json', mimeType: 'application/json', buffer: studio })
    await page.getByText('Recording loaded', { exact: true }).waitFor()
    await link('Try simulated datasets').click()
    await page.getByRole('heading', { name: 'Signal datasets' }).waitFor()
    await page.goto(origin + '/kit/')
    assert.equal(await link('Signal datasets').getAttribute('href'), '../datasets/')
    for (const route of ['recorder/', 'case-study/#session']) {
      await page.goto(origin + '/' + route)
      assert.equal(await link('Run simulated datasets').getAttribute('href'), '../datasets/')
    }
  }
  assert.equal(downloads, 6)
  assert.deepEqual(failures, [])
  console.log(
    (standalone ? 'Standalone viewer offline' : 'Studio & recorder imports') +
      ' · five datasets, seek, WebAudio, threshold, raw review, nine checks, responsive widths and six explicit exports passed',
  )
} finally {
  await browser.close()
}
