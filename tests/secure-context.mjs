import { chromium } from 'playwright'
import assert from 'node:assert/strict'
const root = 'https://linked.davidtphung.com/'
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH })
try {
  const page = await browser.newPage()
  const failures = []
  page.on('request', (r) => {
    if (r.url().startsWith('http:')) failures.push(r.url())
  })
  page.on('download', (d) => failures.push(d.suggestedFilename()))
  page.on('console', (m) => {
    if (/mixed content|content security policy/i.test(m.text())) failures.push(m.text())
  })
  const routes = [
    '',
    'case-study/',
    'recorder/#signal-check',
    'kit/#diagnostics',
    'datasets/',
    'channels/#pytorch',
    'live/#setup',
    'live/#train',
    'usability/',
    'videos/',
    'return/',
    'return/play/',
    'preview/?file=return',
    'preview/?file=studio',
  ]
  for (const path of routes) {
    // A fragment change on /live/ reuses the document and has no TLS response.
    // Load every route as a fresh document so each certificate is checked.
    await page.goto('about:blank')
    const response = await page.goto(root + path)
    assert.equal(response.status(), 200)
    if (path.includes('#')) await page.locator('#' + path.split('#')[1]).waitFor({ timeout: 12000 })
    if (path === 'live/#setup') {
      await page.getByRole('button', { name: 'Test channels' }).waitFor()
      assert.equal(await page.locator('.map-target').count(), 5)
      await page.waitForFunction(() => Array.from(document.images).every(i => i.complete && i.naturalWidth > 0))
      await page.getByRole('button', { name: 'Back view' }).click()
      await page.locator('.map-target[href="#ground"]').waitFor()
    }
    if (path === 'channels/#pytorch') {
      const release = page.getByRole('link', { name: 'Dataset bundle', exact: true })
      assert.equal(
        await release.getAttribute('href'),
        'https://github.com/davidtphung/BCI-HUD-UI/releases/tag/ganglion-lab-v1.1.1',
      )
      await page.getByText('Show Python for this batch', { exact: true }).click()
      assert.match(await page.getByLabel('Batch example').innerText(), /first_batch\(20, 32\)/)
    }
    assert.equal(await page.evaluate(() => window.isSecureContext), true)
    assert.match((await response.securityDetails()).protocol, /TLS 1\.[23]/)
    assert.equal(await page.getByText(/Simulator only\. Camera/).count(), 0)
  }
  assert.deepEqual(failures, [])
  console.log(
    '::notice title=Secure context::All 14 routes including the electrode map, Ganglion Live, the channel lab, datasets, signal check and diagnostics opened with valid TLS, secure context and no mixed content.',
  )
  const links = {
    'portfolio.pdf': 'preview/?file=portfolio',
    'return/Return-Studio.zip': 'return/#previews',
    'return/Return-Session.xlsx': 'preview/?file=session',
    'return/Return.fig': 'preview/?file=return',
    'return/Return-Research.pdf': 'preview/?file=research',
    'return/Return-Case-Study.pdf': 'preview/?file=case',
    'return/Return.blend': 'return/?view=3d#product',
  }
  for (const [file, target] of Object.entries(links)) {
    try {
      const r = await page.goto(root + file, { waitUntil: 'commit', timeout: 12000 })
      assert.match(r.headers()['content-type'], /text\/html/)
      await page.waitForURL(root + target, { timeout: 8000 })
    } catch (e) {
      failures.push(file + ' ' + e.message.slice(0, 150))
    }
  }
  if (failures.length)
    console.log('::error title=Unresolved links::' + failures.join(' | ').replaceAll('\n', ' '))
  assert.deepEqual(failures, [])
  console.log('::notice title=Legacy links::All seven original URLs open previews without a download.')
} catch (e) {
  console.log('::error title=Browser security::' + e.message.slice(0, 400).replaceAll('\n', ' '))
  throw e
} finally {
  await browser.close()
}
