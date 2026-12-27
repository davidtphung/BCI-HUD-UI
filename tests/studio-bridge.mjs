import { chromium } from 'playwright'
import assert from 'node:assert/strict'

const host = 'https://linked.davidtphung.com'
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome' })
try {
  const page = await browser.newPage()
  page.setDefaultTimeout(15000)
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message.slice(0, 120)))
  page.on('console', (m) => {
    if (/mixed content|content security policy/i.test(m.text())) errors.push(m.text().slice(0, 100))
  })
  const session = await page.context().newCDPSession(page)
  let state = ''
  session.on('Security.visibleSecurityStateChanged', ({ visibleSecurityState: s }) => {
    state = s.securityState
  })
  await session.send('Security.enable')
  await page.goto(host + '/case-study/#openbci')
  await page.getByText('3/3 intended · 0 extra').waitFor()
  await page.getByText('6.4 s', { exact: true }).waitFor()
  await page.locator('#openbci .case-cta').click()
  await page.waitForURL(host + '/#openbci')
  assert.equal(state, 'secure')
  console.log('::notice title=Case studies::Both interactive charts loaded and opened secure kit setup.')
  // Approve loopback only for this exact origin on a fresh, disposable test runner.
  await page.context().grantPermissions(['local-network-access'], { origin: host })
  await page.getByRole('button', { name: 'Connect bridge' }).click()
  await page.locator('dialog').getByText('Synthetic board · live').waitFor()
  const meter = page.locator('.kit-monitor')
  await meter.getByText(/frames\/s/).waitFor()
  assert.equal(await meter.locator('polyline').count(), 4)
  assert.equal(state, 'secure')
  console.log(
    '::notice title=Live HTTPS bridge::' +
      state +
      ' · ' +
      (await meter.innerText()).replaceAll('\n', ' '),
  )
  await page.getByRole('button', { name: 'Disconnect' }).click()
  await page.goto(host + '/case-study/#session')
  const report = page.locator('#session')
  await report.getByText('Simulated example', { exact: true }).waitFor()
  assert.equal(await report.locator('table tbody tr').count(), 11)
  await report.getByRole('button', { name: 'Play before' }).click()
  await report.getByRole('button', { name: 'Stop before' }).click()
  await report.getByRole('link', { name: 'Open session recorder' }).click()
  await page.waitForURL(host + '/recorder/')
  const button = (name) => page.getByRole('button', { name, exact: true })
  await button('Connect Ganglion').click()
  await page.getByText(/Synthetic bridge detected/).waitFor()
  assert.equal(await button('Start session').isDisabled(), true)
  assert.equal(state, 'secure')
  console.log(
    '::notice title=Recorder::Secure case study, labeled example, phrase preview and rejection of real BrainFlow synthetic stream passed.',
  )
  await button('Preview simulated results').click()
  await page.getByRole('heading', { name: 'Before and after calibration' }).waitFor()
  await button('Play after').click()
  await button('Stop after').click()
  await button('Clear & return').click()
  await page.goto(host + '/case-study/#pinch')
  await page.getByRole('link', { name: 'Try camera controls' }).click()
  await page.waitForURL(host + '/#camera')
  await button('Webcam').waitFor()
  assert.equal(state, 'secure')
  assert.deepEqual(errors, [])
  console.log(
    '::notice title=Studio links::HTTPS recorder and pinch study lead to the correct controls, with no security errors.',
  )
} catch (e) {
  console.log('::error title=Studio check::' + e.message.slice(0, 400).replaceAll('\n', ' '))
  throw e
} finally {
  await browser.close()
}
