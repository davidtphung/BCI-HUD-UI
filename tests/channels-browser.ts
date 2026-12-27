import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { chromium } from 'playwright'
import { readGui } from '../src/channels/readGui'

const standalone = process.env.OFFLINE_CHANNELS
const origin = standalone
  ? 'https://offline.example.test'
  : new URL(process.env.TEST_URL ?? 'http://127.0.0.1:4173/').origin
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH })
const page = await browser.newPage({
  acceptDownloads: true,
  reducedMotion: 'reduce',
  hasTouch: true,
  offline: !!standalone,
})
page.setDefaultTimeout(13000)
const errors: string[] = []
const requests: string[] = []
let downloads = 0
page.on('pageerror', (e) => errors.push(e.message))
page.on('websocket', (w) => {
  if (!w.url().includes('token=')) errors.push('Socket ' + w.url())
})
page.on('console', (m) => {
  if (/mixed content|content security policy/i.test(m.text())) errors.push(m.text())
})
page.on('download', () => downloads++)
page.on('request', (r) => {
  if (r.url().startsWith('blob:' + origin)) return
  requests.push(r.url())
  if (!r.url().startsWith(origin + '/') || r.method() !== 'GET')
    errors.push('Unexpected ' + r.method() + ' ' + r.url())
})
const button = (name: string) => page.getByRole('button', { name, exact: true })
const link = (name: string) => page.getByRole('link', { name, exact: true })
const pressed = async (name: string) =>
  assert.equal(await button(name).getAttribute('aria-pressed'), 'true')
const bounds = async () =>
  assert.ok(
    await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
    'Responsive width',
  )
try {
  if (standalone) {
    const body = await readFile(standalone)
    await page.route('**/*', async (route) => {
      assert.equal(route.request().url(), origin + '/channels/')
      await route.fulfill({ body, contentType: 'text/html; charset=utf-8' })
    })
  }
  await page.goto(origin + '/channels/')
  await page.getByRole('heading', { name: 'Channel lab' }).waitFor()
  await page.evaluate(() => document.fonts.ready)
  const chart = page.getByRole('img', { name: /Simulated signals/ })
  assert.ok(await chart.isVisible())
  const table = page.getByRole('table', { name: /All four channels/ })
  const outcomes = () => table.locator('tbody tr td:last-child').allTextContents()
  await pressed('CH1')
  await pressed('60 Hz')
  await page.evaluate(() => {
    const original = AudioBufferSourceNode.prototype.start
    const stop = AudioBufferSourceNode.prototype.stop
    const report = document.body.dataset
    AudioBufferSourceNode.prototype.start = function (...args) {
      report.duration = String(this.buffer?.duration)
      report.audioStart = String(Number(report.audioStart ?? 0) + 1)
      original.apply(this, args)
    }
    AudioBufferSourceNode.prototype.stop = function (...args) {
      report.audioStop = String(Number(report.audioStop ?? 0) + 1)
      stop.apply(this, args)
    }
  })
  const audio = button('Hear simulated notes')
  assert.equal(await audio.getAttribute('aria-pressed'), 'false')
  await audio.click()
  await pressed('Hear simulated notes')
  assert.deepEqual(await page.locator('.scope-note').allTextContents(), ['C4', 'E4', 'G4', 'C5'])
  assert.equal(await page.locator('body').getAttribute('data-audio-start'), null)
  await button('Jump to Hold').click()
  await button('Play trace').click()
  await page.waitForFunction(() => document.body.dataset.audioStart === '1')
  assert.equal(await page.locator('body').getAttribute('data-duration'), '6')
  await button('Pause trace').click()
  await page.waitForFunction(() => document.body.dataset.audioStop === '1')
  await button('Play trace').click()
  await page.waitForFunction(() => document.body.dataset.audioStart === '2')
  await audio.click()
  assert.equal(await audio.getAttribute('aria-pressed'), 'false')
  await button('Reset time').click()
  assert.equal(await page.locator('.scope-note').count(), 0)
  await page.getByText('Turn the four channels into music', { exact: true }).click()
  assert.match((await link('Sound notebook').getAttribute('href')) ?? '', /Ganglion-Sound\.ipynb$/)
  for (const n of [1, 2, 3, 4]) {
    await button('CH' + n).tap()
    await pressed('Trace CH' + n)
    assert.equal((await outcomes())[n - 1], 'Released')
    assert.match(
      await page.locator('.channel-selected').innerText(),
      new RegExp('EXG Channel ' + (n - 1)),
    )
  }
  await button('50 Hz').click()
  await button('Trace CH2').click()
  await pressed('CH2')
  await button('Jump to Hold').click()
  assert.equal(await page.getByLabel('Trace time').inputValue(), '600')
  // Change the containing block and measure in the same frame, before any
  // ResizeObserver callback. A paused playhead must retain its sample position.
  const drift = await page.locator('.scope-plot').evaluate((plot) => {
    const line = plot.querySelector('.scope-hair')!
    const root = plot as HTMLElement
    const original = root.style.width
    try {
      root.style.width = '120px'
      const rect = plot.getBoundingClientRect()
      return Math.abs(line.getBoundingClientRect().left - rect.left - ((rect.width - 1) * 600) / 1199)
    } finally {
      root.style.width = original
    }
  })
  assert.ok(drift < 0.1, 'Cursor shifted by ' + drift + ' px during resize')
  await button('RMS').click()
  await button('Play trace').click()
  await page.waitForFunction(
    () => Number((document.querySelector('.scope-transport input') as HTMLInputElement).value) > 628,
  )
  await button('Pause trace').click()
  const condition = page.getByLabel('Signal condition')
  await condition.selectOption('flat')
  assert.equal((await outcomes())[1], 'Flat')
  await condition.selectOption('held')
  assert.equal((await outcomes())[1], 'Still high')
  await condition.selectOption('swapped')
  assert.equal((await outcomes())[2], 'Released')
  await condition.selectOption('mains')
  await pressed('RMS')
  await condition.selectOption('adjacent')
  assert.equal((await outcomes()).filter((s) => s === 'Released').length, 2)
  await button('Map CH4').click()
  await pressed('CH4')
  await pressed('RMS')
  await page.getByLabel('Number of muscles').selectOption('4')
  await page.getByText('9 electrodes').waitFor()
  await page.getByLabel('Window duration').selectOption('40')
  await page.getByLabel('Batch size').selectOption('64')
  await page.getByText('torch.Size([64, 4, 40])', { exact: true }).waitFor()
  await page.getByText('6 of 64', { exact: true }).waitFor()
  await page.getByLabel('Window duration').selectOption('80')
  await page.getByText('0 of 64', { exact: true }).waitFor()
  await page.getByText(/longest gesture lasts/).waitFor()
  await page.getByLabel('Window duration').selectOption('40')
  await page.getByText('Show Python for this batch').click()
  assert.match(await page.getByLabel('Batch example').innerText(), /first_batch\(40, 64\)/)
  assert.match(
    (await link('Dataset bundle').getAttribute('href')) ?? '',
    /releases\/tag\/ganglion-lab-v1\.1\.1$/,
  )
  assert.match((await link('Two-page guide').getAttribute('href')) ?? '', /Ganglion-Channel-Guide\.pdf$/)
  await page.getByText('See the model results and their limits').click()
  assert.equal(
    await page.getByRole('table', { name: 'PyTorch simulation results' }).locator('tbody tr').count(),
    4,
  )
  assert.match(
    (await link('Open in Colab').getAttribute('href')) ?? '',
    /^https:\/\/colab.research.google.com\/github\/davidtphung\/BCI-HUD-UI\/blob\/claw\/analysis\/datasets\/Ganglion.ipynb$/,
  )
  for (const width of [320, 360, 390, 430, 600, 611, 760, 850, 851, 960, 1360]) {
    await page.setViewportSize({ width, height: 900 })
    await bounds()
  }
  assert.equal(downloads, 0)
  const received = page.waitForEvent('download')
  await button('Save simulated TXT').click()
  const file = await received
  assert.equal(file.suggestedFilename(), 'simulated-ch4-adjacent-50hz-openbci.txt')
  const txt = await readFile(await file.path())
  assert.equal(readGui(txt.toString()).frames.length, 1200)
  const select = page.locator('.local-file input[type=file]')
  const before = requests.slice()
  const upload = async (buffer: Buffer) =>
    select.setInputFiles({ name: 'sample.txt', mimeType: 'text/plain', buffer })
  await upload(txt)
  await page.getByText('Synthetic playback', { exact: true }).waitFor()
  assert.match(await page.locator('.local-preview').innerText(), /0 timing or sequence warnings/)
  assert.equal(await page.locator('.local-preview canvas').count(), 1)
  await page.setViewportSize({ width: 320, height: 740 })
  await bounds()
  await button('Clear file').click()
  assert.equal(await page.locator('.local-preview').count(), 0)
  await upload(Buffer.from(txt.toString().replace('200 Hz', '250 Hz')))
  await page.getByText(/Choose a four-channel/).waitFor()
  assert.equal(await page.locator('.local-preview').count(), 0)
  await button('Clear file').click()
  assert.deepEqual(requests, before)
  assert.equal(await page.evaluate(() => localStorage.length + sessionStorage.length), 0)
  assert.equal(downloads, 1)
  const sweepFile = page.waitForEvent('download')
  await button('Save four-channel test').click()
  const sweep = await readFile(await (await sweepFile).path())
  await upload(sweep)
  await page.getByLabel('Jump to a marker').selectOption('4000')
  assert.equal(await page.locator('#inspect .scope-sound').count(), 0)
  assert.equal(await page.getByLabel('Start of preview').inputValue(), '3600')
  assert.match(await page.locator('.local-preview').innerText(), /18.000 s/)
  const time = page.locator('.local-preview .scope-clock')
  assert.equal(await time.innerText(), '20.000 s')
  await page.getByLabel('Jump to a marker').selectOption('400')
  assert.equal(await time.innerText(), '2.000 s')
  await page.getByLabel('Jump to a marker').selectOption('1600')
  assert.equal(await time.innerText(), '8.000 s')
  await page.getByLabel('Jump to a marker').selectOption('2800')
  assert.equal(await time.innerText(), '14.000 s')
  await button('Clear file').click()
  assert.equal(downloads, 2)
  assert.deepEqual(requests, before)
  if (standalone) {
    assert.equal(
      await link('Check CH4').getAttribute('href'),
      'https://linked.davidtphung.com/recorder/?channel=4&notch=50#signal-check',
    )
    assert.equal(requests.length, 1)
  } else {
    await link('Check CH4').click()
    await page.waitForURL(origin + '/recorder/?channel=4&notch=50#signal-check')
    await pressed('CH4')
    await pressed('50 Hz')
    assert.ok(await button('Connect Ganglion').isEnabled())
    assert.ok(await button('Start session').isDisabled())
    await link('Channel lab').click()
    await page.waitForURL(origin + '/channels/')
  }
  await page.setViewportSize({ width: 1280, height: 820 })
  await audio.click()
  await button('Play all 4 channels').click()
  for (const n of [1, 2, 3, 4]) {
    await page
      .locator('.channel-buttons button[aria-pressed=true]')
      .filter({ hasText: 'CH' + n })
      .waitFor()
    assert.equal((await outcomes())[n - 1], 'Released')
  }
  await button('Play all 4 channels').waitFor()
  await audio.click()
  assert.equal(await audio.getAttribute('aria-pressed'), 'false')
  assert.deepEqual(errors, [])
  console.log(
    (standalone ? 'Offline viewer · ' : 'Studio · ') +
      'Four-channel tour, WebAudio, lead mapping, six conditions, private GUI file round-trip, batches, recorder handoff and 11 responsive widths passed.',
  )
} finally {
  await browser.close()
}
