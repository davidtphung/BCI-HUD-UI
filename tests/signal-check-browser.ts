import { chromium } from 'playwright'
import assert from 'node:assert/strict'

const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH })
const base = process.env.TEST_URL ?? 'http://127.0.0.1:5173/'
const page = await browser.newPage({ hasTouch: true, viewport: { width: 390, height: 844 } })
let timer: ReturnType<typeof setInterval> | undefined
try {
  page.setDefaultTimeout(12500)
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('request', (r) => {
    if (r.url().startsWith('http') && (!r.url().startsWith(base) || r.method() !== 'GET'))
      errors.push(r.url())
  })
  page.on('download', (file) => errors.push(file.suggestedFilename()))
  page.on('console', (m) => {
    if (/mixed content|content security policy/i.test(m.text())) errors.push(m.text())
  })
  const panel = page.getByRole('region', { name: 'Optional signal check' })
  const button = (name: string) => page.getByRole('button', { name, exact: true })
  const click = (name: string) => button(name).click()
  const see = (name: string) => panel.getByText(name, { exact: true }).waitFor()
  const pulse = button('Practice switch · Space')
  const consent = page.getByRole('checkbox', { name: /I agree/ })
  const noOverflow = async () =>
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
  const levels = async () => {
    const values = (await panel.locator('li b').allTextContents()).map(Number)
    assert.equal(values.length, 3)
    assert.ok(values[0] < 5 && values[1] > 40 && values[2] < 5)
    assert.equal(await panel.getByRole('meter').count(), 3)
    assert.equal(await panel.getByRole('progressbar').count(), 0)
  }

  // This isolated browser uses a synthetic WebSocket fixture. No local receiver is opened.
  let amplitude = 0,
    stall = false,
    connections = 0
  await page.routeWebSocket(/^ws:\/\/localhost:8765\/?$/, (socket) => {
    connections++
    const start = performance.now()
    let k = 0
    const id = (timer = setInterval(() => {
      if (stall) return
      const frames = []
      while (k < Math.floor((performance.now() - start) / 5)) {
        frames.push({
          board: 'Ganglion',
          board_id: 1,
          hz: 200,
          brainflow_ms: k * 5,
          packet: Math.floor(k / 2) % 100,
          t_ms: k * 5,
          ch: [0, 0, (4 + amplitude) * Math.sin((k * Math.PI) / 4), 0],
        })
        k++
      }
      if (frames.length) socket.send(JSON.stringify(frames))
    }, 20))
    socket.onClose(() => clearInterval(id))
  })
  await page.goto(base + 'recorder/#signal-check')
  await panel.waitFor()
  assert.ok(await panel.evaluate((el) => el.getBoundingClientRect().bottom <= innerHeight))
  await consent.check()
  await click('Try with Practice')
  await see('Simulated · CH1')
  assert.equal(await consent.isChecked(), false)
  await see('Hold Space or the switch')
  await page.keyboard.down('Space')
  assert.equal(await pulse.getAttribute('aria-pressed'), 'true')
  await see('Let go of the switch')
  await page.keyboard.up('Space')
  await see('Rise and release detected')
  await levels()
  await noOverflow()
  assert.equal(connections, 0)
  assert.equal(await button('Start practice').isDisabled(), true)

  await page.setViewportSize({ width: 320, height: 760 })
  await click('Retry check')
  await see('Stay relaxed')
  await noOverflow()
  await see('No clear increase')
  await click('Retry check')
  await see('Hold Space or the switch')
  const point = await pulse.boundingBox()
  assert.ok(point)
  const touch = await page.context().newCDPSession(page)
  await touch.send('Input.dispatchTouchEvent', {
    type: 'touchStart',
    touchPoints: [{ x: point.x + 15, y: point.y + 15 }],
  })
  await see('Let go of the switch')
  await touch.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
  await see('Rise and release detected')
  await levels()
  await noOverflow()

  await click('CH3')
  await button('Start signal check').waitFor()
  await consent.check()
  await click('Start signal check')
  assert.equal(await button('Start practice').isDisabled(), true)
  await click('50 Hz')
  await button('Start signal check').waitFor()
  await click('Start signal check')
  await pulse.hover()
  await page.mouse.down()
  assert.equal(await pulse.getAttribute('aria-pressed'), 'true')
  await page.mouse.move(5, 5)
  await page.mouse.up()
  assert.equal(await pulse.getAttribute('aria-pressed'), 'false')
  await click('Stop check')
  assert.ok(await button('Start signal check').evaluate((el) => el === document.activeElement))
  await click('Start signal check')
  await page.evaluate(() => {
    Object.defineProperty(document, 'hidden', { value: true, configurable: true })
    document.dispatchEvent(new Event('visibilitychange'))
    Reflect.deleteProperty(document, 'hidden')
  })
  await panel.getByText(/page was hidden/).waitFor()
  await click('Start signal check')
  await click('Ganglion')
  await button('Try with Practice').waitFor()
  assert.equal(await consent.isChecked(), false)
  assert.equal(connections, 0)

  await page.setViewportSize({ width: 1366, height: 900 })
  await click('Connect Ganglion')
  await page.getByText(/Connected · four channels/).waitFor()
  await click('Start signal check')
  await see('Ganglion · CH3')
  assert.equal(await pulse.count(), 0)
  // All generated wire channels other than CH3 are deliberately flat.
  await click('CH4')
  assert.ok(await button('Start signal check').isDisabled())
  await click('CH3')
  await click('Start signal check')
  await see('Hold a gentle activation')
  amplitude = 76
  await see('Release and relax')
  amplitude = 0
  await see('Rise and release detected')
  await levels()
  const comparison = panel.getByRole('table', { name: /All four channels/ })
  assert.deepEqual(await comparison.locator('tbody td:last-child').allTextContents(), [
    'Flat',
    'Flat',
    'Released',
    'Flat',
  ])
  assert.equal(await comparison.locator('[aria-current] th').innerText(), 'CH3')
  await panel.getByText(/Only CH3 showed a rise and release/).waitFor()
  await noOverflow()
  await click('Retry check')
  stall = true
  await panel.getByText(/Check stopped/).waitFor()
  assert.equal(await button('Start session').isDisabled(), true)
  assert.equal(await panel.locator('li b').count(), 0)
  assert.equal(connections, 1)

  await click('Try with Practice')
  await see('No clear increase')
  await consent.check()
  await click('Start practice')
  await page.getByText('Before · 40.0 µV', { exact: true }).waitFor()
  assert.equal(await panel.count(), 0)
  await click('Stop & clear')
  await button('Try with Practice').waitFor()
  await click('Try with Practice')
  await see('Stay relaxed')
  await page.evaluate(() => dispatchEvent(new Event('pagehide')))
  await button('Try with Practice').waitFor()
  assert.equal(await pulse.count(), 0)
  assert.equal(await page.evaluate(() => localStorage.length + sessionStorage.length), 0)
  assert.deepEqual(errors, [])
  console.log(
    'Optional rehearsal passed for keyboard, captured pointer, touch, weak hold, retry, consent, settings changes, hidden tab, source switch, mock Ganglion and stream interruption.',
  )
} catch (error) {
  console.error(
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
