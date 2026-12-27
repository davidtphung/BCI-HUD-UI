import assert from 'node:assert/strict'
import { chromium } from 'playwright'

const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH })
const origin = process.env.TEST_URL ?? 'http://127.0.0.1:5173/'
const errors: string[] = []
const timers = new Set<ReturnType<typeof setInterval>>()
try {
  const page = await browser.newPage({ viewport: { width: 320, height: 844 }, reducedMotion: 'reduce' })
  page.setDefaultTimeout(12000)
  page.on('pageerror', (e) => errors.push(e.message))
  // No real hardware. Exercise USB, synthetic and native metadata on the same page.
  let boardId = 1,
    connections = 0
  await page.routeWebSocket(/^ws:\/\/localhost:8765\/?$/, (ws) => {
    connections++
    let i = 0
    const start = performance.now()
    const timer = setInterval(() => {
      const due = Math.floor((performance.now() - start) / 5) - i
      if (due <= 0) return
      ws.send(
        JSON.stringify(
          Array.from({ length: due }, () => {
            const n = i++
            return {
              board: boardId === -1 ? 'Synthetic' : 'Ganglion',
              board_id: boardId,
              hz: 200,
              t_ms: n * 5,
              brainflow_ms: n * 5,
              packet: boardId === -1 ? n * 2 : Math.floor(n / 2) % 100,
              ch: [0, 0, Math.sin((n * Math.PI) / 4) * 4, 0],
              commit_pulse: true,
            }
          }),
        ),
      )
    }, 20)
    timers.add(timer)
    ws.onClose(() => {
      clearInterval(timer)
      timers.delete(timer)
    })
  })
  await page.goto(new URL('#openbci', origin).href)
  const dialog = page.locator('dialog')
  const kit = dialog.locator('.kit')
  const button = (name: string) => kit.getByRole('button', { name, exact: true })
  const monitor = kit.locator('.kit-monitor')
  const fits = async () => {
    assert.equal(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth), true)
    assert.equal(await monitor.evaluate((el) => el.scrollWidth <= el.clientWidth), true)
  }
  await button('Connect bridge').click()
  await kit.getByText(/stayed flat/).waitFor()
  await monitor.getByText(/BLED112.*frames\/s/).waitFor()
  assert.equal(await button('Calibrate').isDisabled(), true)
  assert.equal(await monitor.locator('polyline').count(), 4)
  await fits()
  if (process.env.STREAM_SCREENSHOT)
    await kit.locator('.kit-monitor').screenshot({ path: process.env.STREAM_SCREENSHOT })
  await button('CH3').click()
  await button('Calibrate').click()
  await kit.getByText('Rest · 5 s', { exact: true }).waitFor()
  boardId = -1
  await dialog
    .getByText(/Bridge source changed/)
    .first()
    .waitFor()
  await kit.getByText(/Test signal only/).waitFor()
  await monitor.getByText(/Synthetic.*frames\/s/).waitFor()
  await monitor.getByText('RMS · a.u.').waitFor()
  assert.equal(await button('Calibrate').count(), 0)
  assert.equal(await button('Scan notes').count(), 0)
  await fits()
  boardId = 46
  await monitor.getByText(/Native BLE.*frames\/s/).waitFor()
  await kit.getByText('Uncalibrated', { exact: true }).waitFor()
  await kit.getByText(/Reconnected/).waitFor()
  await monitor.getByText('2 interruptions').waitFor()
  await fits()
  assert.equal(await button('Calibrate').isEnabled(), true)
  await button('Disconnect').click()
  await button('Connect bridge').waitFor()
  assert.equal(connections, 3)
  assert.deepEqual(errors, [])
  console.log(
    'Studio health, flat leads, source isolation, recovery and narrow layout passed with a mock bridge.',
  )
} finally {
  timers.forEach(clearInterval)
  await browser.close()
}
