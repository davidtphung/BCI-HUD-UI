import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import type { Run } from '../src/engine/scoring'

const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH,
  args: [
    '--enable-unsafe-swiftshader',
    '--use-fake-device-for-media-stream',
    '--use-fake-ui-for-media-stream',
  ],
})
const page = await browser.newPage({ viewport: { width: 1280, height: 850 } })
const failures: string[] = []
page.on('pageerror', (e) => failures.push(e.message))
page.on('console', (message) => {
  if (/content security policy/i.test(message.text())) failures.push(message.text())
})
const button = (name: string) => page.getByRole('button', { name, exact: true })
const click = (name: string) => button(name).click()
const scan = () => page.getByRole('switch', { name: 'Single-switch scan' }).click()
const checkCredit = async (container: 'footer' | 'dialog') => {
  const root = page.locator(container)
  const name = root.getByText('NLT143 RESEARCH', { exact: true })
  assert.ok((await name.evaluate((el) => Number(getComputedStyle(el).fontWeight))) >= 700)
  const link = root.getByRole('link', { name: '@davidtphung', exact: true })
  assert.equal(await link.getAttribute('href'), 'https://x.com/davidtphung')
  assert.equal(await link.getAttribute('target'), '_blank')
}
const exportData = async (name: string) => {
  const downloading = page.waitForEvent('download')
  await click(name)
  const download = await downloading
  return readFile(await download.path())
}
try {
  page.setDefaultTimeout(15000)
  await page.goto(process.env.TEST_URL ?? 'http://127.0.0.1:5173/')
  await page.waitForSelector('.field')
  await checkCredit('footer')
  const b = await page.locator('.field').boundingBox()
  assert.ok(b)
  const select = async (x: number, y: number) => {
    await page.mouse.click(b.x + b.width * x, b.y + b.height * y)
    await page.waitForTimeout(650)
  }
  await select(0.737, 0.365)
  await click('Undo')
  await click('Signal settings')
  await checkCredit('dialog')
  if (process.env.TEST_BRIDGE) {
    await click('Ganglion')
    await page.locator('dialog').getByText('Synthetic board · live').waitFor()
  }
  await click('Playback')
  const playback = page.locator('dialog input[type=file]')
  await playback.setInputFiles({
    name: 'invalid.json',
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify({ runs: [{ complete: true, frames: [{}] }] })),
  })
  await page.locator('dialog').getByText('Choose a session JSON with a completed trial.').waitFor()
  await click('Webcam')
  await page.locator('dialog').getByText('Local face tracking', { exact: true }).waitFor()
  await click('Simulator')
  await click('Close')
  await click('WebGrid')
  await click('4×4')
  await click('Gravity wells')
  await click('Daily Life')
  await click('Record')
  for (const note of ['C', 'D', 'G', 'C′', 'E', 'D', 'A', 'G']) await click(note)
  await click('Recording')
  const wave = await exportData('Save WAV')
  assert.equal(wave.toString('ascii', 0, 4), 'RIFF')
  assert.ok(wave.length > 240000 && wave.slice(44).some((x) => x > 0))
  await click('Listen to songs')
  await page
    .locator('.daily input[type=file]')
    .setInputFiles({ name: 'melody.wav', mimeType: 'audio/wav', buffer: wave })
  await scan()
  await page.waitForSelector('.daily button.scan:has-text("Play song")')
  await page.keyboard.press('Enter')
  await page.waitForFunction(() => document.querySelector('audio')!.currentTime > 0.1)
  await scan()
  await click('Pause')
  await click('Softer')
  await click('Restart')
  assert.ok(
    await page
      .locator('audio')
      .evaluate(
        (a) => a instanceof HTMLAudioElement && a.paused && a.currentTime < 0.25 && a.volume === 0.5,
      ),
  )
  await click('Desktop')
  await click('Command wheel')
  await click('Dictate')
  await page.getByText(/I am ready/).waitFor()
  await click('Text entry')
  await click('Complete “PLAY MUSIC”')
  await click('Smart home')
  await click('Toggle light')
  await page.getByText(/Dark/).waitFor()
  await click('Quick phrases')
  await click('I need help')
  await click('Joystick')
  await click('Simulate burst')
  await page.getByText(/Safe stop/).waitFor()
  await click('HUD Atlas')
  for (let n = 1; n <= 5; n++) {
    await page.keyboard.press(String(n))
    await page
      .locator('.eras button[aria-pressed=true]')
      .getByText(String([1988, 2004, 2017, 2024, 2026][n - 1]))
      .waitFor()
  }
  const opened = page.waitForEvent('popup')
  await page.getByRole('link', { name: 'Case Study', exact: true }).click()
  const study = await opened
  await study.locator('article h1').waitFor()
  assert.ok(study.url().endsWith('/case-study/'))
  assert.match(await study.locator('.case-hero .plot-head').innerText(), /5 px/)
  await study.getByRole('button', { name: 'c = 8', exact: true }).click()
  assert.match(await study.locator('.case-hero .plot-head').innerText(), /37 px/)
  await study.close()
  await click('Spring Lab')
  await click('Start trial 20s')
  await page.waitForTimeout(360)
  await select(0.737, 0.365)
  await select(0.435, 0.226)
  await select(0.5, 0.1)
  await page.getByText(/Session data stays/).waitFor({ timeout: 26000 })
  const session = JSON.parse((await exportData('Session JSON')).toString())
  const run: Run = session.runs.at(-1)
  assert.ok(
    run.complete && run.frames.length >= 3800 && run.frames.length <= 4001,
    `Trial complete = ${run.complete}, recorded ${run.frames.length} frames`,
  )
  assert.equal(run.events.length, 3)
  assert.equal(
    run.events.reduce((n, e) => n + e.false_clicks, 0),
    1,
  )
  assert.ok(run.events.every((e) => e.commit_ms >= e.intent_onset_ms))
  const png = await exportData('Summary PNG')
  assert.ok(png.readUInt32BE(16) === 1920)
  await click('Close')
  await click('Signal settings')
  await click('Playback')
  await playback.setInputFiles({
    name: 'session.json',
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify(session)),
  })
  await page.locator('dialog').getByText('Recording loaded').waitFor()
  await click('Simulator')
  await click('Close')
  for (const width of [320, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 850 })
    assert.ok(
      await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
      'overflow at ' + width,
    )
  }
  assert.deepEqual(failures, [])
  console.log('Browser checks passed. Trial frames:', run.frames.length)
} finally {
  await browser.close()
}
