import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { chromium, type Page } from 'playwright'
import { UsabilityRound } from '../src/engine/Usability'
import type { record } from '../src/engine/studyReport'

const melody = ['C', 'G', 'D', 'A', 'E', 'C′']
const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true })

async function playRound(page: Page, before: boolean) {
  const board = page.getByLabel(/^Note board\. Play /)
  await board.waitFor()
  const bounds = await board.boundingBox()
  assert.ok(bounds)
  const { width, height } = bounds
  const { targets } = new UsabilityRound(before ? 'before' : 'size', width, height)
  if (before) {
    await board.click({ position: { x: width / 2, y: height / 2 } })
    await page.getByText('Missed · try C again', { exact: true }).waitFor()
    await button(page, 'Pause').click()
    await page.getByRole('heading', { name: 'Round paused' }).waitFor()
    await button(page, 'Resume').click()
    await page.getByText('1 miss', { exact: true }).waitFor()
  }
  for (const [index, note] of melody.entries()) {
    await page.getByText(index + ' of 6 played', { exact: true }).waitFor()
    await page.getByText('Play ' + note, { exact: true }).waitFor()
    const target = targets.find((t) => t.label === note)
    assert.ok(target)
    const position = { x: target.x, y: target.y }
    await board.hover({ position })
    // Allow the simulated spring to settle before committing the selection.
    await page.waitForTimeout(900)
    await board.click({ position })
    if (index === 2) {
      await page.getByRole('heading', { name: 'Take a break' }).waitFor()
      assert.ok(await button(page, 'Pause').isDisabled())
      await button(page, 'Resume').click()
    }
  }
}

function checkReport(report: ReturnType<typeof record>) {
  assert.equal(report.setup.mode, 'Self-test')
  assert.equal(report.setup.input, 'Mouse or trackpad')
  assert.equal(report.source, 'Simulator')
  assert.match(report.permission, /local copy only/i)
  assert.equal(report.before.metrics.condition, 'before')
  assert.equal(report.after.metrics.condition, 'size')
  assert.deepEqual(report.conditions.after, { ...report.conditions.before, radiusScale: 1.4 })
  const a = report.before.metrics
  const b = report.after.metrics
  for (const result of [a, b]) {
    assert.deepEqual(result.notes, melody)
    assert.equal(result.acquisitionMs.length, melody.length)
    assert.ok(result.acquisitionMs.every((time) => time > 0))
    assert.equal(
      result.durationMs,
      result.acquisitionMs.reduce((sum, ms) => sum + ms, 0),
    )
  }
  assert.deepEqual(a.attempts, [2, 1, 1, 1, 1, 1])
  assert.deepEqual(b.attempts, [1, 1, 1, 1, 1, 1])
  assert.equal(a.errorRate, 1 / 7)
  assert.equal(b.errorRate, 0)
  assert.equal(report.change.errors, -1)
  assert.equal(report.change.firstAfterRestMs, b.acquisitionMs[3] - a.acquisitionMs[3])
  assert.equal(report.before.feedback.ease, 4)
  assert.equal(report.before.feedback.recovery, 'Without help')
  assert.deepEqual(report.after.feedback, { ease: null, recovery: null, note: '' })
  assert.equal(report.change.ease, null)
}

const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH,
  args: ['--enable-unsafe-swiftshader'],
})
try {
  const home = await browser.newPage({
    viewport: { width: 1440, height: 1000 },
    reducedMotion: 'reduce',
  })
  const errors: string[] = []
  home.context().setDefaultTimeout(10000)
  home.context().on('weberror', (event) => errors.push(event.error().message))
  home.context().on('console', (message) => {
    if (/content security policy/i.test(message.text())) errors.push(message.text())
  })
  await home.goto(process.env.TEST_URL ?? 'http://127.0.0.1:5173/')
  const opened = home.waitForEvent('popup')
  await home.getByRole('link', { name: 'Start usability test', exact: true }).click()
  const page = await opened
  await page.waitForURL(new URL('./usability/', home.url()).href)
  const consent = page.getByRole('checkbox', { name: /I agree to try/ })
  assert.ok(await button(page, 'Continue').isDisabled())
  await consent.check()
  await button(page, 'Continue').click()
  await button(page, 'Start baseline').click()
  await playRound(page, true)
  await button(page, '4').click()
  await page.getByRole('combobox', { name: /How did you resume/ }).selectOption('Without help')
  await page.getByRole('radio', { name: /Larger notes/ }).check()
  await button(page, 'Start retest').click()
  await playRound(page, false)
  await button(page, 'See results').click()
  const table = page.getByRole('table', { name: 'Before and after measurements' })
  await table.waitFor()
  const row = (name: string) =>
    table
      .getByRole('row')
      .filter({ has: page.getByRole('rowheader', { name, exact: true }) })
      .getByRole('cell')
      .allTextContents()
  assert.deepEqual(await row('Misses'), ['1', '0', '-1'])
  assert.deepEqual(await row('Error rate'), ['14.3%', '0.0%', '-14.3 pp'])
  assert.deepEqual(await row('Ease'), ['4 / 5', '—', '—'])
  assert.deepEqual(await row('Resumed'), ['Without help', '—', '—'])
  const save = button(page, 'Download JSON')
  const print = button(page, 'Print or save PDF')
  assert.ok(await save.isDisabled())
  assert.ok(await print.isDisabled())
  await page.getByRole('checkbox', { name: /permission to save/ }).check()
  assert.ok(await print.isEnabled())
  const downloading = page.waitForEvent('download')
  await save.click()
  const file = await downloading
  assert.equal(file.suggestedFilename(), 'telepathy-usability.json')
  checkReport(JSON.parse(await readFile(await file.path(), 'utf8')))
  await button(page, 'Clear session').click()
  await button(page, 'Continue').waitFor()
  assert.ok(await button(page, 'Continue').isDisabled())
  assert.equal(await consent.isChecked(), false)
  assert.ok(await save.isHidden())
  assert.deepEqual(errors, [])
  console.log('Usability self-test, rest and recovery, optional feedback and local export passed.')
} finally {
  await browser.close()
}
