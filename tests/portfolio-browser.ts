import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { chromium } from 'playwright'
import type { ComparisonResult } from '../src/engine/Comparison'
import { spring } from '../src/eras/eras'

const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH,
  args: ['--enable-unsafe-swiftshader'],
})
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 }, reducedMotion: 'reduce' })
const errors: string[] = []
page.on('pageerror', (error) => errors.push(error.message))
page.on('console', (message) => {
  if (/content security policy/i.test(message.text())) errors.push(message.text())
})
const button = (name: string) => page.getByRole('button', { name, exact: true })
const dialog = (name: string) => page.getByRole('dialog', { name, exact: true })
const field = page.getByLabel('Target selection area', { exact: true })
const stiffness = page.getByRole('slider', { name: 'Stiffness' })
const magnetic = page.getByRole('switch', { name: 'Magnetic targets' })
const progress = page.getByRole('progressbar', { name: 'Test progress' })
const metrics = page.locator('.telemetry .data strong')

async function checkRestored() {
  await button('Park').waitFor()
  assert.equal(await stiffness.inputValue(), '130')
  assert.equal(await magnetic.getAttribute('aria-checked'), 'false')
  assert.deepEqual((await metrics.allTextContents()).slice(0, 2), ['0', '0'])
}

async function playArm(name: string, keyboard: boolean) {
  const strip = page.locator('.test-strip')
  await strip.getByText(name, { exact: true }).waitFor()
  const box = await field.boundingBox()
  assert.ok(box)
  const { x, y } = spring.layout(box.width, box.height, 6)[0]
  const position = { x, y }
  if (keyboard) {
    await field.hover({ position })
    await field.focus()
    await page.keyboard.press('Enter')
  } else await field.click({ position })
  await page.clock.fastForward(700)
  await strip.getByText(/1 hits? · 0 misses/).waitFor()
  await field.click({ position: { x: 12, y: 12 } })
  await page.clock.fastForward(700)
  await strip.getByText(/1 hits? · 1 miss/).waitFor()
  // Advance only the unused part of the arm. The real page clock also
  // runs between actions, including while waiting for a render.
  const elapsed = await progress.evaluate((el: HTMLProgressElement) => el.value)
  await page.clock.fastForward((keyboard ? 30_500 : 15_500) - elapsed)
}

try {
  page.setDefaultTimeout(10000)
  await page.clock.install()
  await page.goto(process.env.TEST_URL ?? 'http://127.0.0.1:5173/')
  await stiffness.fill('130')
  await magnetic.click()
  await button('Park').click()
  await page.getByText('Cursor parked', { exact: true }).waitFor()
  assert.ok(await button('Raw vs Elastic 30s').isDisabled())
  await page.keyboard.press('Enter')
  await page.keyboard.press('p')
  await button('Park').waitFor()
  await page.keyboard.press('Enter')
  await page.clock.fastForward(600)
  await checkRestored()

  await button('Raw vs Elastic 30s').click()
  await playArm('1/2 Raw', false)
  await playArm('2/2 Elastic', true)
  const summary = dialog('Raw vs Elastic')
  await summary.waitFor()
  const row = (name: string) =>
    summary
      .getByRole('row')
      .filter({ has: page.getByRole('rowheader', { name, exact: true }) })
      .getByRole('cell')
      .allTextContents()
  assert.deepEqual(await row('Hits'), ['1', '1'])
  assert.deepEqual(await row('Missed clicks'), ['1', '1'])
  assert.deepEqual(await row('Error rate'), ['50%', '50%'])
  const times = await row('Median time')
  await summary.getByText('Save this session with optional feedback', { exact: true }).click()
  const save = button('Download test JSON')
  assert.ok(await save.isDisabled())
  await summary.getByRole('combobox').selectOption('Elastic')
  await summary.getByRole('textbox').fill('Automated test fixture')
  assert.ok(await save.isDisabled())
  await summary.getByRole('checkbox').check()
  const downloading = page.waitForEvent('download')
  await save.click()
  const download = await downloading
  assert.equal(download.suggestedFilename(), 'telepathy-cursor-test.json')
  const record = JSON.parse(await readFile(await download.path(), 'utf8'))
  assert.equal(record.source, 'Simulator')
  assert.equal(record.secondsPerCondition, 15)
  assert.deepEqual(record.order, ['Raw', 'Elastic'])
  assert.equal(record.preferred, 'Elastic')
  assert.equal(record.observation, 'Automated test fixture')
  assert.match(record.permission, /local copy only/i)
  const { raw, elastic } = record.results as ComparisonResult
  for (const score of [raw, elastic]) {
    assert.equal(score.hits, 1)
    assert.equal(score.misses, 1)
    assert.equal(score.errorRate, 0.5)
    assert.ok(score.medianMs && score.medianMs <= 15000)
  }
  assert.deepEqual(
    times,
    [raw, elastic].map((s) => Math.round(s.medianMs!) + ' ms'),
  )
  await button('Try again').click()
  await button('End cursor test').waitFor()
  await page.keyboard.press('Escape')
  await summary.waitFor({ state: 'hidden' })
  await checkRestored()

  await button('Portfolio').click()
  await dialog('Portfolio').getByRole('button', { name: 'Physics & shaders' }).click()
  const engineering = dialog('Under the Hood & Deleted Ideas')
  await engineering.locator('.frame-meter polyline').waitFor()
  const readings = await engineering.locator('.frame-meter dd').allTextContents()
  assert.equal(readings.length, 3)
  assert.ok(readings.every((s) => parseFloat(s) > 0))
  await button('Close').click()

  // Freeze before the sweep so even software-rendered browsers observe the
  // first measurement. Advance past the next 200 ms readout refresh too.
  await page.clock.pauseAt(new Date((await page.evaluate(() => Date.now())) + 5000))
  await button('10-Second Guided Demo').click()
  await page.clock.fastForward(1450)
  await page.clock.fastForward(250)
  const peak = page.locator('.demo-shift[data-peak=true] b')
  await peak.waitFor()
  const first = parseInt(await peak.innerText(), 10)
  await page.clock.fastForward(9200)
  const outcome = page.locator('.demo-outcome')
  await outcome.waitFor()
  const match = (await outcome.locator('strong').innerText()).match(/(\d+) → (\d+) ms/)
  assert.ok(match && +match[1] === first && first > +match[2])
  assert.equal(await outcome.locator('svg rect').count(), 8)
  await button('Dismiss demo result').click()
  await checkRestored()
  assert.deepEqual(errors, [])
  console.log('Portfolio, comparison, park/recovery and guided demo passed.')
} finally {
  await browser.close()
}
