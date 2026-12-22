import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'

// Exercise the release under both schemes without making public DNS or network
// requests. This tests the app's upgrade logic, not the real Pages certificate.
const host = (await readFile('dist/CNAME', 'utf8')).trim()
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH })
try {
  for (const tlsAvailable of [false, true]) {
    const page = await browser.newPage({ offline: true })
    const errors: string[] = []
    page.on('pageerror', (e) => errors.push(e.message))
    page.on('console', (m) => {
      if (/content security policy/i.test(m.text())) errors.push(m.text())
    })
    await page.route('**/*', async (route) => {
      const url = new URL(route.request().url())
      assert.equal(url.host, host)
      if (url.protocol === 'https:' && !tlsAvailable) return route.abort()
      await route.fulfill({ path: 'dist' + (url.pathname === '/' ? '/index.html' : url.pathname) })
    })
    const path = host + '/?tour=1#music'
    await page.goto('http://' + path, { waitUntil: 'commit' })
    if (tlsAvailable) await page.waitForURL('https://' + path, { timeout: 8000 })
    await page.getByRole('heading', { name: 'Daily Life', exact: true }).waitFor({ timeout: 8000 })
    assert.equal(await page.evaluate(() => window.isSecureContext), tlsAvailable)
    const policy = await page
      .locator('meta[http-equiv="Content-Security-Policy"]')
      .getAttribute('content')
    assert.match(policy ?? '', /default-src 'none'/)
    assert.doesNotMatch(policy ?? '', /'unsafe-inline'|'unsafe-eval'/)
    assert.equal(await page.locator('meta[name=referrer]').getAttribute('content'), 'no-referrer')
    const button = (name: string) => page.getByRole('button', { name, exact: true })
    await button('Signal settings').click()
    for (const source of ['Webcam', 'Ganglion', 'Playback']) {
      assert.equal(await button(source).isEnabled(), tlsAvailable)
    }
    await button('Close').click()
    await button('Listen to songs').click()
    assert.equal(await button('Choose local songs').isEnabled(), tlsAvailable)
    assert.deepEqual(errors, [])
    await page.close()
  }
  console.log('Offline Pages checks passed for HTTPS upgrade and restricted HTTP mode.')
} finally {
  await browser.close()
}
