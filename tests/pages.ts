import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'

// Exercise the release under both schemes without making public DNS or network
// requests. This tests the app's upgrade logic, not the real Pages certificate.
const host = (await readFile('dist/CNAME', 'utf8')).trim()
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH })
try {
  for (const published of [false, true]) {
    const page = await browser.newPage({ offline: true })
    const errors: string[] = []
    page.on('pageerror', (e) => errors.push(e.message))
    page.on('console', (m) => {
      if (/content security policy/i.test(m.text())) errors.push(m.text())
    })
    await page.route('**/*', async (route) => {
      const url = new URL(route.request().url())
      assert.equal(url.host, published ? host : 'preview.example.test')
      await route.fulfill({
        path: 'dist' + (url.pathname.endsWith('/') ? url.pathname + 'index.html' : url.pathname),
      })
    })
    const path = (published ? host : 'preview.example.test') + '/?tour=1#music'
    await page.goto('http://' + path, { waitUntil: 'commit' })
    if (published) await page.waitForURL('https://' + path, { timeout: 8000 })
    await page.getByRole('heading', { name: 'Daily Life', exact: true }).waitFor({ timeout: 8000 })
    assert.equal(await page.evaluate(() => window.isSecureContext), published)
    const policy = await page
      .locator('meta[http-equiv="Content-Security-Policy"]')
      .getAttribute('content')
    assert.match(policy ?? '', /default-src 'none'/)
    assert.doesNotMatch(policy ?? '', /'unsafe-inline'|'unsafe-eval'/)
    assert.equal(await page.locator('meta[name=referrer]').getAttribute('content'), 'no-referrer')
    const button = (name: string) => page.getByRole('button', { name, exact: true })
    await button('Signal settings').click()
    for (const source of ['Webcam', 'Ganglion', 'Playback']) {
      assert.equal(await button(source).isEnabled(), published)
    }
    await button('Close').click()
    await button('Listen to songs').click()
    assert.equal(await button('Choose local songs').isEnabled(), published)
    const recorder = (published ? host : 'preview.example.test') + '/recorder/?test=1'
    await page.goto('http://' + recorder, { waitUntil: 'commit' })
    if (published) await page.waitForURL('https://' + recorder)
    await button('Connect Ganglion').waitFor()
    assert.equal(await button('Connect Ganglion').isEnabled(), published)
    assert.equal(await button('Open session JSON').isEnabled(), published)
    assert.equal(await button('Start session').isEnabled(), false)
    assert.equal(await button('Practice').isEnabled(), true)
    const kit = (published ? host : 'preview.example.test') + '/kit/?test=1#steps'
    await page.goto('http://' + kit, { waitUntil: 'commit' })
    if (published) await page.waitForURL('https://' + kit)
    await page.getByRole('heading', { name: 'Ganglion on Mac' }).waitFor()
    assert.equal(await page.locator('a[download]').count(), published ? 1 : 0)
    const channels = (published ? host : 'preview.example.test') + '/channels/?channel=2#inspect'
    await page.goto('http://' + channels, { waitUntil: 'commit' })
    if (published) await page.waitForURL('https://' + channels)
    await button('CH2').waitFor()
    assert.equal(await button('CH2').getAttribute('aria-pressed'), 'true')
    assert.equal(await page.locator('.local-file input[type=file]').isEnabled(), published)
    const live = (published ? host : 'preview.example.test') + '/live/?source=ganglion#train'
    await page.goto('http://' + live, { waitUntil: 'commit' })
    if (published) await page.waitForURL('https://' + live)
    await page.getByRole('heading', { name: 'Ganglion Live' }).waitFor()
    assert.equal(await button('Ganglion').isEnabled(), published)
    assert.equal(await button('Ganglion').getAttribute('aria-pressed'), String(published))
    await button('Practice').click()
    assert.equal(await button('Record').isEnabled(), published)
    assert.equal(await page.getByLabel('Voice model JSON').isEnabled(), published)
    await page.goto((published ? 'https://' : 'http://') + kit)
    await page.getByRole('heading', { name: 'Ganglion on Mac' }).waitFor()
    if (!published) {
      const secure = page.getByRole('link', { name: 'Open secure kit page' })
      assert.equal(await secure.getAttribute('href'), 'https://' + host + '/kit/')
    }
    if (published) {
      await page.goto('http://' + host + '/case-study/?via=portfolio#evidence', { waitUntil: 'commit' })
      await page.waitForURL('https://' + host + '/case-study/?via=portfolio#evidence')
      await page.locator('article h1').waitFor({ timeout: 8000 })
      const pdf = page.getByRole('link', { name: 'View one-page portfolio' })
      assert.equal(
        await pdf.evaluate((el: HTMLAnchorElement) => el.href),
        'https://' + host + '/preview/?file=portfolio',
      )
      const study = 'https://' + host + '/usability/'
      await page.getByRole('link', { name: 'Run a usability session' }).click()
      await page.waitForURL(study)
      assert.ok(await button('Continue').isDisabled())
      await page.goto('http://' + host + '/usability/?session=1', { waitUntil: 'commit' })
      await page.waitForURL(study + '?session=1')
      await button('Self-test').waitFor()
    }
    assert.deepEqual(errors, [])
    await page.close()
  }
  console.log('Offline Pages checks passed for HTTPS upgrade and restricted HTTP mode.')
} finally {
  await browser.close()
}
