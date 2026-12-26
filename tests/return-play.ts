import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import { routeReceipt, type Strike } from '../src/return/play/receipt'

const report = { id: 1, index: 1 }
const active: Strike = { ...report, park: false, impacted: true, start: 20, timers: [] }
assert.equal(routeReceipt(null, report, 300), 'ignore')
assert.equal(routeReceipt({ ...active, impacted: false }, report, 80), 'ignore')
assert.equal(routeReceipt(active, { ...report, id: 2 }, 300), 'ignore')
assert.equal(routeReceipt(active, { ...report, index: 2 }, 300), 'ignore')
assert.equal(routeReceipt(active, report, 819), 'accept')
assert.equal(routeReceipt(active, report, 820), 'expire')

const url = new URL('return/play/', process.env.TEST_URL ?? 'http://127.0.0.1:5173/')
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH })
const errors: string[] = []
async function build(available: boolean) {
  const page = await browser.newPage({ viewport: { width: 1320, height: 900 } })
  page.setDefaultTimeout(8000)
  page.on('pageerror', (err) => errors.push(err.message))
  page.on('console', (message) => {
    if (/content security policy/i.test(message.text())) errors.push(message.text())
  })
  await page.clock.install({ time: new Date('2025-01-01T00:00:00Z') })
  await page.clock.pauseAt(new Date('2025-01-01T00:00:01Z'))
  await page.addInitScript((support) => {
    const taps: number[] = []
    Object.defineProperty(navigator, 'vibrate', {
      value: support
        ? (ms: number) => {
            taps.push(ms)
            document.body.dataset.taps = JSON.stringify(taps)
            return true
          }
        : undefined,
    })
  }, available)
  await page.goto(url.href)
  await page.waitForSelector('#device[data-phase=ready]')
  await page.evaluate(() => document.fonts.ready)
  return page
}

try {
  let p = await build(true)
  const key = (k: string) => p.keyboard.press(k)
  const click = (id: string) => p.evaluate((id) => document.getElementById(id)!.click(), id)
  const state = () => p.getAttribute('#device', 'data-phase')
  const tick = (ms: number) => p.clock.runFor(ms)
  const expectRequests = async (count: number) =>
    assert.equal(
      await p
        .locator('#events li')
        .filter({ hasText: /[CEG]4 requested/ })
        .count(),
      count,
    )
  const expectTaps = async (count: number) =>
    assert.deepEqual(
      await p.evaluate(() => JSON.parse(document.body.dataset.taps ?? '[]')),
      Array(count).fill(35),
    )
  const impacted = () =>
    p
      .locator('.steps li')
      .nth(1)
      .evaluate((li) => li.classList.contains('done'))

  assert.equal(await p.getByRole('link', { name: 'Return overview' }).getAttribute('href'), '../')
  await click('touch')
  await click('C4')
  await click('cancel')
  await key('g')
  await key('Escape')
  assert.equal(await state(), 'parked')
  await expectRequests(0)
  await expectTaps(0)
  await key('Space')
  await key('e')
  await p.keyboard.down('Space')
  await p.keyboard.down('Space')
  await p.keyboard.up('Space')
  await key('Space')
  await key('c')
  await expectRequests(1)
  assert.equal(await state(), 'pending')
  await tick(179)
  assert.equal(await impacted(), false)
  await tick(1)
  assert.equal(await impacted(), true)
  await tick(59)
  await expectTaps(0)
  assert.equal(await state(), 'pending')
  await tick(1)
  assert.equal(await state(), 'ready')
  await expectTaps(1)
  assert.equal(await p.textContent('#next'), '· Try G4')

  await click('drop')
  await key('c')
  await click('play')
  await tick(799)
  assert.equal(await state(), 'pending')
  assert.equal(await impacted(), true)
  await tick(1)
  assert.equal(await state(), 'locked')
  await key('Space')
  await key('g')
  await tick(900)
  assert.equal(await state(), 'locked')
  await expectRequests(2)
  await expectTaps(1)
  await click('play')
  assert.equal(await state(), 'ready')
  await expectRequests(2)

  await key('e')
  await key('Space')
  await key('Escape')
  await tick(250)
  assert.equal(await state(), 'parked')
  await expectTaps(1)
  await expectRequests(3)
  await key('Space')
  await click('scan')
  await tick(1500)
  await key('Space')
  assert.equal(await p.textContent('#prompt'), 'E4 staged')
  await key('Space')
  await tick(240)
  await expectRequests(4)
  await expectTaps(2)
  await key('Space')
  await tick(8999)
  assert.equal(await state(), 'staged')
  await tick(1)
  assert.equal(await state(), 'parked')
  await expectRequests(4)
  await p.close()

  p = await build(true)
  await click('touch')
  await key('g')
  await key('Space')
  await tick(180)
  // Fast-forward simulates a busy UI thread. Even a matching report fails at the deadline.
  await p.clock.fastForward(620)
  assert.equal(await state(), 'locked')
  await expectTaps(0)
  await expectRequests(1)
  await click('play')
  await key('e')
  await key('Space')
  await p.clock.fastForward(810)
  assert.equal(await state(), 'locked')
  await expectTaps(0)
  await expectRequests(2)
  assert.equal(await impacted(), false)
  await p.close()

  p = await build(false)
  assert.equal(await p.isDisabled('#touch'), true)
  await click('guide')
  await key('g')
  await key('Space')
  await tick(240)
  assert.equal(await state(), 'ready')
  assert.equal(await p.textContent('#next'), '')
  assert.equal(await p.textContent('#prompt'), 'G4 contact confirmed')
  await expectTaps(0)
  for (const width of [1320, 980, 820, 712, 390, 320]) {
    await p.setViewportSize({ width, height: 850 })
    assert.equal(await p.evaluate(() => document.documentElement.scrollWidth), width)
  }
  assert.deepEqual(errors, [])
  console.log(
    'Return switch, receipt timing, lost reports, recovery, scan, simulated vibration and layout passed.',
  )
} finally {
  await browser.close()
}
