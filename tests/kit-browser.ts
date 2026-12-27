import assert from 'node:assert/strict'
import { chromium } from 'playwright'

const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH })
const origin = process.env.TEST_URL ?? 'http://127.0.0.1:5173/'
const errors: string[] = []
let timer: ReturnType<typeof setInterval> | undefined
try {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' })
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => {
    if (/content security policy/i.test(m.text())) errors.push(m.text())
  })
  const button = (name: string) => page.getByRole('button', { name, exact: true })
  const text = (name: string) => page.getByText(name, { exact: true })
  page.setDefaultTimeout(14000)
  // Deterministic mock board signal on CH3. No physical hardware or real bridge involved.
  let amplitude = 4
  let sending = true
  let connections = 0
  await page.routeWebSocket(/^ws:\/\/localhost:8765\/?$/, (ws) => {
    connections++
    let index = 0
    const start = performance.now()
    clearInterval(timer)
    const id = (timer = setInterval(() => {
      // Match a 200 Hz acquisition clock even when the host delays a timer callback.
      const due = Math.floor((performance.now() - start) / 5) - index
      if (sending && due > 0)
        ws.send(
          JSON.stringify(
            Array.from({ length: due }, () => {
              const i = index++
              return {
                board: 'Ganglion',
                t_ms: i * 5,
                ch: [0, 0, amplitude * Math.sin((i * Math.PI) / 4), 0],
              }
            }),
          ),
        )
    }, 20))
    ws.onClose(() => clearInterval(id))
  })
  await page.goto(origin + 'case-study/#openbci')
  await text('3/3 intended · 0 extra').waitFor()
  await button('8 µV').click()
  await text('3/3 intended · 1 extra').waitFor()
  await button('20 µV').click()
  await text('1/3 intended · 0 extra').waitFor()
  await text('17.6 s').waitFor()
  await text('6.4 s').waitFor()
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 390)
  await page.locator('#openbci .case-cta').click()
  await button('Connect bridge').waitFor()
  assert.equal(await page.locator('dialog').evaluate((d) => d.scrollWidth <= d.clientWidth), true)
  await button('USB dongle').click()
  await page
    .getByText(/bash bridge\/mac.sh usb/)
    .first()
    .waitFor()
  if (process.env.KIT_SCREENSHOTS) await page.screenshot({ path: '/tmp/kit-mobile.png' })
  await page.setViewportSize({ width: 1366, height: 950 })
  assert.equal(connections, 0)
  await button('Connect bridge').click()
  await page.locator('dialog').getByText('Ganglion · live', { exact: true }).waitFor()
  await button('CH3').click()
  await page.locator('.kit summary').first().click()
  await button('Calibrate').click()
  await text('Activate · 5 s').waitFor()
  amplitude = 50
  await text('0 detected').waitFor()
  if (process.env.KIT_SCREENSHOTS) await page.screenshot({ path: '/tmp/kit-status.png' })
  amplitude = 4
  await page.waitForTimeout(900)
  amplitude = 50
  await text('1 detected').waitFor()
  amplitude = 4
  await button('Scan notes').click()
  await button('Record').click()
  await button('Recording').waitFor()
  await page.waitForTimeout(500)
  await page.locator('.pads .scan').waitFor()
  amplitude = 50
  await page.waitForTimeout(1200)
  await page.getByRole('button', { name: /^Step 1 [CDEGA]/ }).waitFor()
  await page.waitForTimeout(750)
  await button('Step 2 rest').waitFor()
  amplitude = 4
  await button('Signal settings').click()
  await button('Scan targets').click()
  await page.getByRole('heading', { name: 'WebGrid', exact: true }).waitFor()
  sending = false
  await page
    .getByText(/simulator active/i)
    .first()
    .waitFor()
  sending = true
  await button('Signal settings').click()
  await page.locator('dialog').getByText('Ganglion · live', { exact: true }).waitFor()
  await text('Uncalibrated').waitFor()
  assert.ok(connections >= 2)
  await button('Disconnect').click()
  assert.deepEqual(errors, [])
  console.log('Kit studies, calibration, single pulse, note recording, WebGrid and reconnect passed.')
} finally {
  clearInterval(timer)
  await browser.close()
}
