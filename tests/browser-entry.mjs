import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { chromium } from 'playwright'

const host = 'linked.davidtphung.com'
const plain = 'http://' + host
const secure = 'https://' + host
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome' })
const notice = (name, message) =>
  console.log('::notice title=' + name + '::' + message.replaceAll('%', '%25').replaceAll('\n', ' '))
try {
  for (const [initial, js, path] of [
    [secure, true, '/#atlas'],
    [plain, true, '/#atlas'],
    [secure, true, '/kit/'],
    [plain, true, '/kit/'],
    [secure, true, '/datasets/'],
    [plain, true, '/datasets/'],
    [secure, true, '/live/'],
    [plain, true, '/live/?source=ganglion#connect'],
    [secure, true, '/channels/'],
    [plain, true, '/channels/?channel=4#pytorch'],
    [secure, true, '/'],
    [plain, true, '/'],
    [plain, true, '/return/?view=3d#product'],
    [plain, false, '/'],
  ]) {
    const page = await browser.newPage({ javaScriptEnabled: js, serviceWorkers: 'block' })
    page.setDefaultTimeout(12000)
    const session = await page.context().newCDPSession(page)
    let state = 'unknown'
    session.on('Security.visibleSecurityStateChanged', ({ visibleSecurityState }) => {
      state = visibleSecurityState.securityState
    })
    await session.send('Security.enable')
    const chain = []
    const untrusted = []
    const issues = []
    // Only allow a plain HTTP landing document if it matches the release exactly.
    // Keep the response status and headers. Never execute an untrusted HTTP asset.
    await page.route(plain + '/**', async (route) => {
      const request = route.request()
      if (!request.isNavigationRequest()) {
        untrusted.push(request.resourceType())
        return route.abort()
      }
      const response = await route.fetch({ maxRedirects: 0 })
      if (response.status() === 200) {
        const target = new URL(request.url()).pathname
        assert.ok(['/', '/return/', '/kit/', '/datasets/', '/channels/', '/live/'].includes(target))
        const expected = await readFile('published' + target + 'index.html')
        if (!(await response.body()).equals(expected)) return route.abort()
      } else if (response.headers().location !== request.url().replace('http:', 'https:'))
        return route.abort()
      await route.fulfill({ response })
    })
    page.on('response', (r) => {
      if (r.request().isNavigationRequest()) chain.push(r.status() + ' ' + r.url())
    })
    page.on('console', (m) => {
      if (/mixed content|content security policy/i.test(m.text())) issues.push(m.text().slice(0, 100))
    })
    await page.goto(initial + path, { waitUntil: 'commit' })
    if (js) {
      await page.waitForURL(secure + path)
      const selector = path.startsWith('/live/') ? '.console' : path.startsWith('/channels/') ? '.channel-scope canvas' : path.startsWith('/return/') ? '.product' : path === '/kit/' ? 'a[download]' : path === '/datasets/' ? '.scope canvas' : '.field'
      await page.locator(selector).waitFor()
      if (path === '/#atlas') await page.locator('.eras button[aria-pressed=true]').waitFor()
      assert.equal(await page.evaluate(() => window.isSecureContext), true)
      assert.equal(await page.getByText(/Simulator only\. Camera/).count(), 0)
    } else await page.waitForLoadState('domcontentloaded')
    notice(
      js ? 'Fresh Chrome' : 'Chrome with JavaScript off',
      chain.join(' -> ') +
        ' | final ' +
        page.url() +
        ' | Chrome security state ' +
        state +
        ' | insecure subresource attempts ' +
        untrusted.length +
        ' | security console messages ' +
        issues.length,
    )
    if (js) {
      assert.equal(state, 'secure')
      assert.deepEqual(issues, [])
    }
    if (initial === secure && path === '/#atlas') {
      await page.getByRole('button', {name:'Signal settings'}).click()
      await page.getByRole('dialog').getByRole('button', {name:'Ganglion'}).click()
      await page.waitForTimeout(1500)
      notice('Ganglion connection attempt', state + ' | warnings ' + issues.join(' '))
      await page.reload()
      await page.locator('.eras button[aria-pressed=true]').waitFor()
      notice('Atlas reload', state)
    }
    await page.close()
  }
} catch (e) {
  notice('Entry error', e.message.slice(0, 400))
  throw e
} finally {
  await browser.close()
}
