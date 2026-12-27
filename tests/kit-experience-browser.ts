import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { chromium } from 'playwright'
import { example, interpret } from '../src/kit/setupReport'
import { notes } from '../src/engine/audio'
import { melody } from '../src/kit/gesture'

const origin = new URL(process.env.TEST_URL ?? 'http://127.0.0.1:4173/').origin
const kit = origin + '/kit/'
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH })
const page = await browser.newPage({
  reducedMotion: 'reduce',
  acceptDownloads: true,
  hasTouch: true,
  viewport: { width: 1280, height: 920 },
})
const errors: string[] = []
let downloads = 0
let sockets = 0
page.on('pageerror', (e) => errors.push(e.message))
page.on('websocket', (socket) => {
  if (!socket.url().includes('token=')) sockets++
})
page.on('request', (r) => {
  if (
    (!r.url().startsWith(origin + '/') && !r.url().startsWith('blob:' + origin + '/')) ||
    r.method() !== 'GET'
  )
    errors.push(r.url())
})
page.on('console', (m) => {
  if (/mixed content|content security policy/i.test(m.text())) errors.push(m.text())
})
page.on('download', () => downloads++)
const button = (name: string) => page.getByRole('button', { name, exact: true })
const link = (name: string) => page.getByRole('link', { name, exact: true })
const status = page.locator('.demo-status')
const pitches = page.locator('.phrase-strip b')
const summary = page.getByLabel('Diagnostic summary', { exact: true })
const advice = page.locator('#diagnosis-response')
page.setDefaultTimeout(12000)
try {
  await page.context().grantPermissions(['clipboard-read', 'clipboard-write'], { origin })
  await page.goto(kit)
  await button('Play C').waitFor()
  await page.evaluate(() => document.fonts.ready)
  await page.keyboard.down('Space')
  await page.keyboard.down('Space')
  await page.keyboard.up('Space')
  await pitches.first().waitFor()
  assert.deepEqual(await pitches.allTextContents(), ['C'])
  assert.match(await status.innerText(), /detected at \+60 ms/)
  assert.equal(await page.evaluate(() => window.scrollY), 0)
  await button('Quiet').click()
  await page.waitForTimeout(410)
  await button('Choose E').tap()
  assert.match(await status.innerText(), /Below 40/)
  assert.deepEqual(await pitches.allTextContents(), ['C'])
  const waveform = await page.locator('.pulse-chart polyline').first().getAttribute('points')
  await button('Calibrate example').click()
  assert.equal(await page.locator('.pulse-chart polyline').first().getAttribute('points'), waveform)
  await button('Restore 40 µV').waitFor()
  await button('Mute demo').click()
  await button('Choose E').tap()
  await button('Choose D').click()
  assert.match(await status.innerText(), /Too soon/)
  assert.deepEqual(await pitches.allTextContents(), ['C', 'E'])
  await button('Unmute demo').click()
  await button('Replay').click()
  await button('Stop').waitFor()
  assert.ok(await button('Choose E').isDisabled())
  await button('Stop').click()
  await button('Restore 40 µV').click()
  await button('Clear').click()
  await button('Clear phrase').click()
  assert.equal(await link('Edit in studio').count(), 0)
  await page.keyboard.press('Space')
  for (let i = 1; i < 8; i++) {
    await page.waitForTimeout(390)
    await page.keyboard.press('Space')
  }
  assert.deepEqual(
    await pitches.allTextContents(),
    melody.map((i) => notes[i]),
  )
  assert.equal(await link('Edit in studio').getAttribute('href'), '../#music/' + melody.join(''))
  await button('Replay').click()
  await page.locator('.phrase-strip b[data-now=true]').waitFor()
  await button('Replay').waitFor()
  assert.ok(await button('Choose E').isDisabled())
  for (const width of [320, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 860 })
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width)
  }
  assert.equal(downloads, 0)
  assert.equal(sockets, 0)
  await link('Edit in studio').click()
  await page.waitForURL(origin + '/#music')
  await page.getByText(/Your switch demo notes are ready/).waitFor()
  for (const [i, pitch] of melody.entries())
    await button('Step ' + (i + 1) + ' ' + notes[pitch]).waitFor()
  await button('Step 2 E').click()
  await page.locator('.pads').getByRole('button', { name: 'D', exact: true }).click()
  await button('Step 2 D').waitFor()
  await button('Play loop').click()
  await page.locator('.steps .lit').waitFor()
  await button('Stop').click()
  const file = page.waitForEvent('download')
  await button('Save WAV').click()
  const audio = await file
  assert.equal(audio.suggestedFilename(), 'telepathy-melody.wav')
  const wav = await readFile(await audio.path())
  assert.equal(wav.subarray(0, 4).toString(), 'RIFF')
  assert.equal(wav.subarray(8, 12).toString(), 'WAVE')
  assert.equal(wav.readUInt32LE(24), 44100)
  assert.equal(wav.readUInt32LE(40), wav.length - 44)
  for (let k = 0; k < 8; k++) {
    const start = 44 + 2 * Math.floor((44100 * k) / 3)
    assert.ok(
      wav.subarray(start, start + 8800).some((byte) => byte !== 0),
      'note ' + k + ' was silent',
    )
  }
  assert.equal(downloads, 1)
  await page.goto(kit + '#diagnostics')
  await summary.waitFor()
  await page.evaluate(() => document.fonts.ready)
  await page.waitForFunction(
    () => document.querySelector('#diagnostics')!.getBoundingClientRect().top < 100,
  )
  await button('Copy diagnostics command').click()
  await page.locator('#diagnostics').getByText('Copied').waitFor()
  assert.equal(
    await page.evaluate(() => navigator.clipboard.readText()),
    'cd "$HOME/Downloads/Telepathy-Ganglion-Mac" &&\nbash Start.command doctor',
  )
  await button('Try an example').click()
  await advice.getByText(/Simulated report/).waitFor()
  assert.match(await advice.innerText(), /8765 is in use/)
  await button('Clear summary').click()
  const requests: string[] = []
  page.on('request', (req) => requests.push(req.url()))
  async function paste(text: string) {
    await page.evaluate((line) => navigator.clipboard.writeText(line), text)
    await summary.focus()
    await page.keyboard.press('ControlOrMeta+v')
  }
  await paste('personal log\n' + example)
  await advice.getByText(/single summary line/).waitFor()
  assert.equal(await summary.inputValue(), '')
  const actual =
    process.env.KIT_DIAGNOSTICS || example.replace('busy', 'free').replace('ready', 'install')
  const expected = interpret(actual)
  assert.ok(expected, 'launcher did not produce a supported summary')
  await paste(actual + '\n')
  await advice.getByText(expected.next).waitFor()
  assert.equal(await summary.inputValue(), actual)
  assert.equal(await advice.getByText(/Simulated report/).count(), 0)
  for (const w of [320, 390, 768, 1280]) {
    await page.setViewportSize({ width: w, height: 860 })
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), w)
  }
  await summary.fill('reading')
  await page.keyboard.press('Space')
  assert.equal(await summary.inputValue(), 'reading ')
  assert.equal(await pitches.count(), 0)
  await button('Native BLE').click()
  await paste(example.replace('busy', 'free'))
  await link('Software check').click()
  assert.equal(await button('Software check').getAttribute('aria-pressed'), 'true')
  // Chromium may revalidate the site's fixed favicon on fragment navigation.
  assert.deepEqual(
    requests.filter((url) => url !== origin + '/favicon.svg'),
    [],
    'diagnostic interactions must stay local',
  )
  assert.equal(sockets, 0)
  await link('Try a signal check').click()
  await page.waitForURL(origin + '/recorder/#signal-check')
  await page.locator('#signal-check .check-start').waitFor()
  assert.equal(sockets, 0)
  assert.deepEqual(errors, [])
  console.log(
    'Verified eight switch notes, quiet signal, keyboard and touch, studio edit, 44.1 kHz WAV, local diagnostics and recorder link',
  )
} finally {
  await browser.close()
}
