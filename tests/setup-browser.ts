import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import { practiceRow } from '../src/live/instrument'

const origin = new URL(process.env.TEST_URL ?? 'http://127.0.0.1:4174/').origin
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH })
const page = await browser.newPage({ reducedMotion: 'reduce', viewport: { width: 1320, height: 850 } })
page.setDefaultTimeout(10000)
const errors: string[] = []
page.on('pageerror', (error) => errors.push(error.message))
page.on('console', (m) => {
  if (/content security policy|mixed content/i.test(m.text())) errors.push(m.text())
})
page.on('download', (d) => errors.push('Unexpected download ' + d.suggestedFilename()))
page.on('request', (r) => {
  if (r.method() !== 'GET' || new URL(r.url()).origin !== origin) errors.push(r.url())
})

const button = (name: string) => page.getByRole('button', { name, exact: true })
const click = (name: string) => button(name).click()
const channels = [1, 2, 3, 4]
const result = (ch: number, status: string) =>
  page.locator('[data-site="' + ch + '"][data-result="' + status + '"]').waitFor()
const phase = (ch: number, name: 'rest' | 'hold' | 'release') =>
  page.waitForFunction(
    (selector) => document.querySelector(selector) !== null,
    '[data-check-phase="' + name + '"][data-channel="' + ch + '"]',
    { polling: 25 },
  )
const sounding = (count: number) =>
  page.waitForFunction((n) => document.querySelectorAll('.strip.playing').length === n, count)

async function widths() {
  await page.evaluate(() => document.fonts.ready)
  for (const width of [320, 375, 430, 560, 700, 768, 820, 1024, 1320]) {
    await page.setViewportSize({ width, height: 850 })
    const body = await page.evaluate(() => document.documentElement.scrollWidth)
    assert.equal(body, width, page.url() + ' overflow at ' + width + 'px')
  }
}

// The browser never connects to an actual device. The fixture sends pairs of
// generated samples and changes the active input only after the UI cues it.
const timers = new Set<ReturnType<typeof setInterval>>()
let connections = 0
let held = 0
let flat = 0
let gap = false
async function follow(ch: number, physical: boolean) {
  await phase(ch, 'rest')
  await phase(ch, 'hold')
  if (physical) held = 1 << (ch - 1)
  await phase(ch, 'release')
  held = 0
  await result(ch, ch === flat ? 'flat' : 'ready')
}

try {
  await page.routeWebSocket(/^ws:\/\/localhost:8765\/?$/, (socket) => {
    connections++
    const start = performance.now()
    let n = 0
    const timer = setInterval(() => {
      const rows = []
      const due = Math.floor((performance.now() - start) / 5)
      while (n < due) {
        if (gap) {
          n += 2
          gap = false
        }
        const pair = Math.floor(n / 2)
        rows.push({
          board: 'Ganglion',
          board_id: 1,
          packet: pair % 100,
          brainflow_ms: pair * 10 + 0.75,
          hz: 200,
          t_ms: n * 5,
          ch: practiceRow(n, held).map((v, i) => (flat === i + 1 ? 0 : v) + 1100 * (i + 1)),
        })
        n++
      }
      if (rows.length) socket.send(JSON.stringify(rows))
    }, 20)
    timers.add(timer)
    socket.onClose(() => {
      clearInterval(timer)
      timers.delete(timer)
    })
  })

  await page.goto(origin + '/live/#setup')
  await button('Test channels').waitFor()
  assert.ok(await page.evaluate(() => window.isSecureContext))
  await widths()
  await click('Back view')
  await page.locator('.map-target[href="#ground"] rect').click()
  await page.locator('.close-up[aria-label*="back view"]').waitFor()
  await page.getByRole('link', { name: 'Setup home' }).click()
  await page.getByRole('link', { name: 'Start setup' }).click()
  await page.locator('#board').waitFor()
  await widths()
  await click('Place electrodes')
  await page.locator('#ch1').waitFor()
  await widths()
  await page.getByRole('checkbox').first().check()
  await click('Mark placed & next')
  await page.locator('#ch2').waitFor()
  await page.getByRole('link', { name: 'Setup home' }).click()
  await page.getByRole('link', { name: 'Continue' }).click()
  for (const ch of [2, 3, 4]) {
    // The hash changes before React has rendered the new pair of contacts.
    await page.locator('#ch' + ch).waitFor()
    await click('Mark placed & next')
  }
  await page.locator('#ground').getByRole('checkbox', { name: /D_G/ }).check()
  await page.getByText('9 / 9 pads').waitFor()
  await page.getByRole('link', { name: 'Setup home' }).click()
  await click('Test channels')
  await page.waitForURL((url) => url.hash === '#signals')
  await click('Practice')
  await button('Run simulation').waitFor()
  await widths()
  await click('Run simulation')
  for (const ch of channels) await follow(ch, false)
  await widths()
  await click('Record for PyTorch')
  await page.waitForURL((url) => url.hash === '#record')
  await page.getByRole('heading', { name: 'Record training cues' }).waitFor()
  assert.equal(await page.getByRole('checkbox', { name: /Play a generated example/ }).isChecked(), false)
  await page.getByRole('link', { name: 'Electrode setup', exact: true }).click()
  await page.getByRole('link', { name: 'View checks' }).click()
  for (const ch of channels) await result(ch, 'ready')
  await click('Ganglion')
  for (const ch of channels) await result(ch, 'pending')
  assert.equal(connections, 0)
  console.log('Practice visited all 12 prompts. Switching to Ganglion cleared every generated result.')

  await page.goto(origin + '/live/?source=ganglion#signals')
  await result(1, 'pending')
  if (!(await button('Connect Ganglion').isVisible())) {
    await page.locator('.check-connect summary').click()
  }
  await click('Connect Ganglion')
  await click('Test all channels')
  for (const ch of channels) await follow(ch, true)
  await click('Play music')
  await page.waitForURL((url) => url.hash === '#play')
  await page.locator('.console').waitFor()
  assert.equal(await page.getByRole('checkbox', { name: /I agree/ }).isChecked(), false)
  // Supply a quiet interval after handoff before opening the new gates.
  await page.waitForTimeout(250)
  await sounding(0)
  held = 15
  await sounding(4)
  held = 0
  await sounding(0)
  assert.equal(connections, 1)
  await page.getByRole('link', { name: 'Electrode setup', exact: true }).click()
  await click('Test channels')
  for (const ch of channels) await result(ch, 'ready')

  flat = 1
  await click('Test CH1')
  await follow(1, true)
  for (const ch of channels.slice(1)) await result(ch, 'ready')
  flat = 0
  await click('Test CH1')
  await follow(1, true)
  for (const ch of channels) await result(ch, 'ready')

  await click('Test CH2')
  await phase(2, 'hold')
  gap = true
  await page
    .getByText(/stream was interrupted/)
    .first()
    .waitFor()
  for (const ch of channels) await result(ch, 'pending')
  assert.equal(connections, 1)
  assert.deepEqual(errors, [])
  console.log(
    'Electrode setup passed with generated data, nine widths, emulated hardware, four-voice handoff, single-channel retesting and reset on packet loss.',
  )
} catch (error) {
  console.error((await page.locator('body').innerText()).slice(0, 1300))
  throw error
} finally {
  for (const timer of timers) clearInterval(timer)
  await browser.close()
}
