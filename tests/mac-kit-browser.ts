import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFile } from 'node:fs/promises'
import { chromium } from 'playwright'

const origin = new URL(process.env.TEST_URL ?? 'http://127.0.0.1:4173/').origin
const local = process.env.LOCAL_KIT === '1'
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH })
const page = await browser.newPage({ reducedMotion: 'reduce', acceptDownloads: true })
const errors: string[] = []
let downloads = 0
let archiveRequests = 0
let sockets = 0
page.setDefaultTimeout(15000)
page.on('pageerror', (e) => errors.push(e.message))
page.on('download', () => downloads++)
page.on('websocket', () => sockets++)
page.on('console', (m) => {
  if (/mixed content|content security policy/i.test(m.text())) errors.push(m.text())
})
page.on('request', (r) => {
  if (!r.url().startsWith(origin + '/') || r.method() !== 'GET') errors.push(r.url())
  if (r.url().endsWith('.zip')) archiveRequests++
})
page.on('response', (r) => {
  if (r.status() >= 400) errors.push(r.status() + ' ' + r.url())
})
const button = (name: string) => page.getByRole('button', { name, exact: true })
const link = (name: string) => page.getByRole('link', { name, exact: true })
try {
  const kit = origin + '/kit/'
  const context = page.context()
  await context.grantPermissions(['clipboard-read', 'clipboard-write'], { origin })
  for (const [path, scope] of [
    ['/', '.kit-entry'],
    ['/#openbci', 'dialog'],
    ['/recorder/', '.rec-options'],
    ['/case-study/#session', '#session'],
  ]) {
    await page.goto(origin + path)
    const entry = page.locator(scope).getByRole('link', { name: /Mac connection kit/ })
    await entry.click()
    await page.waitForURL(kit)
    await page.getByRole('heading', { name: 'Ganglion on Mac' }).waitFor()
  }
  assert.equal(await page.evaluate(() => window.isSecureContext), true)
  assert.equal(await page.locator('meta[name="telepathy-kit"]').count(), local ? 1 : 0)
  const setup = origin + (local ? '/live/?source=ganglion#setup' : '/live/#setup')
  for (const label of ['Electrode setup', 'Open the placement map']) {
    assert.equal(await link(label).evaluate((a: HTMLAnchorElement) => a.href), setup)
  }
  await link('Electrode setup').click()
  await page.waitForURL(setup)
  await page.goto(kit)
  await page.getByRole('heading', { name: 'Ganglion on Mac' }).waitFor()
  for (const width of [320, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 860 })
    await page.evaluate(() => document.fonts.ready)
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width)
  }
  for (const [mode, cmd] of [
    ['Software check', 'check'],
    ['Rehearse', 'practice'],
    ['USB dongle', 'usb'],
    ['Native BLE', 'native'],
  ]) {
    await button(mode).click()
    assert.equal(await button(mode).getAttribute('aria-pressed'), 'true')
    await button('Copy').click()
    await button('Copied').waitFor()
    const command = 'cd "$HOME/Downloads/Telepathy-Ganglion-Mac" &&\nbash Start.command ' + cmd
    assert.equal(await page.evaluate(() => navigator.clipboard.readText()), command)
    assert.equal(await page.locator('pre code').innerText(), command)
    if (cmd === 'usb' || cmd === 'native') {
      const music = page.getByRole('checkbox', { name: /Open Ganglion Live/ })
      await music.check()
      assert.equal(await page.locator('pre code').innerText(), command + ' --music')
      await button('Copy').click()
      await button('Copied').waitFor()
      assert.equal(await page.evaluate(() => navigator.clipboard.readText()), command + ' --music')
      await music.uncheck()
    }
  }
  for (const question of await page.locator('summary').all()) {
    await question.click()
    assert.ok(await question.evaluate((el) => el.parentElement?.hasAttribute('open')))
  }
  assert.equal(await link('See the music setup').evaluate((a: HTMLAnchorElement) => a.href), setup)
  assert.equal(downloads, 0)
  assert.equal(archiveRequests, 0)
  assert.equal(sockets, 0)
  const guide = link('View one-page PDF')
  assert.equal(await guide.getAttribute('download'), null)
  assert.equal(await guide.getAttribute('target'), '_blank')
  const pdf = await context.request.get(await guide.evaluate((a: HTMLAnchorElement) => a.href))
  assert.equal(pdf.status(), 200)
  assert.match(pdf.headers()['content-type'], /application\/pdf/)
  assert.doesNotMatch(pdf.headers()['content-disposition'] ?? '', /attachment/i)
  assert.ok((await pdf.body()).equals(await readFile('public/kit/Ganglion-Mac-Quick-Start.pdf')))
  if (!local) {
    const name = 'Telepathy-Ganglion-Mac.zip'
    const checksum = await context.request.get(
      await link('SHA-256').evaluate((a: HTMLAnchorElement) => a.href),
    )
    assert.equal(checksum.status(), 200)
    const download = page.waitForEvent('download', { timeout: 60000 })
    await link('Download Mac kit').click()
    const file = await download
    assert.equal(file.url(), kit + name)
    assert.equal(file.suggestedFilename(), name)
    const bytes = await readFile(await file.path())
    const hash = createHash('sha256').update(bytes).digest('hex')
    assert.equal(await checksum.text(), hash + '  ' + name + '\n')
    assert.equal(
      hash,
      process.env.EXPECTED_SHA256 ||
        createHash('sha256')
          .update(await readFile('dist/kit/' + name))
          .digest('hex'),
    )
    if (process.env.SAVE_KIT) await file.saveAs(process.env.SAVE_KIT)
    assert.equal(downloads, 1)
    console.log('Mac kit download verified', bytes.length, 'bytes', hash)
  } else {
    assert.equal(await page.locator('a[download]').count(), 0)
    await link('Open local recorder').click()
    await page.waitForURL(origin + '/recorder/')
    await page.getByText('Mac setup and safety').click()
    await page.getByText(/The Mac launcher started the bridge/).waitFor()
    assert.equal(await page.getByText(/git clone/).count(), 0)
    await button('Connect Ganglion').click()
    await page.getByText(/Synthetic bridge detected/).waitFor()
    assert.ok(await button('Start session').isDisabled())
    await page.goto(origin + '/#openbci')
    await button('Connect bridge').click()
    await page.locator('dialog').getByText('Synthetic board · live').waitFor()
    await page
      .locator('.kit-monitor')
      .getByText(/frames\/s/)
      .waitFor()
    assert.equal(await page.locator('.kit-monitor polyline').count(), 4)
    await button('Disconnect').click()
    assert.equal(downloads, 0)
    assert.equal(archiveRequests, 0)
    console.log('Loopback studio verified with four generated traces and protected hardware mode.')
  }
  assert.deepEqual(errors, [])
  console.log(
    'All four entry paths, responsive guide, copy commands, PDF and explicit download behavior passed.',
  )
} catch (error) {
  if (process.env.GITHUB_ACTIONS)
    console.log('::error title=Mac kit::' + String(error).slice(0, 440).replaceAll('\n', ' '))
  throw error
} finally {
  await browser.close()
}
