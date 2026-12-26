import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { chromium } from 'playwright'

const root = process.env.TEST_URL ?? 'http://127.0.0.1:5173/'
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH,
  args: ['--enable-unsafe-swiftshader'],
})
try {
  const page = await browser.newPage({ reducedMotion: 'reduce', viewport: { width: 1366, height: 900 } })
  const errors: string[] = []
  const resources: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => {
    if (/content security policy/i.test(m.text())) errors.push(m.text())
  })
  page.on('response', (r) => {
    if (r.status() >= 400) errors.push(r.url())
  })
  page.on('request', (r) => resources.push(r.url()))
  const button = (name: string) => page.getByRole('button', { name, exact: true })
  page.setDefaultTimeout(12000)
  await page.goto(root)
  await page.getByRole('link', { name: 'Return', exact: true }).click()
  await page.waitForURL(new URL('return/', root).href)
  await page.getByRole('heading', { name: 'Return.' }).waitFor()
  await page.evaluate(() => document.fonts.ready)
  assert.ok(!resources.some((u) => u.endsWith('instrument.glb') || u.endsWith('Return-Studio.zip')))
  for (const width of [320, 390, 412, 750, 768, 820, 1024, 1440]) {
    await page.setViewportSize({ width, height: 850 })
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width)
  }
  assert.ok(
    await page
      .locator('.product img')
      .evaluateAll((imgs) => imgs.every((i) => (i as HTMLImageElement).naturalWidth > 0)),
  )
  await button('View in 3D').click()
  const canvas = page.locator('.product canvas')
  await canvas.waitFor()
  await button('Exploded').click()
  const exploded = await canvas.screenshot()
  await canvas.press('ArrowRight')
  assert.notDeepEqual(await canvas.screenshot(), exploded)
  await button('Reset camera').click()
  assert.deepEqual(await canvas.screenshot(), exploded)
  await page.setViewportSize({ width: 320, height: 800 })
  for (const name of ['Top view', 'Touch puck', 'Assembled']) {
    await button(name).click()
    assert.equal(await button(name).getAttribute('aria-pressed'), 'true')
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 320)
  }
  await button('Stills').click()
  assert.equal(await canvas.count(), 0)
  await button('Report lost').click()
  await page.getByText('Contact unknown', { exact: true }).waitFor()
  await button('Matched').click()
  await page.getByText('Contact matched', { exact: true }).waitFor()
  await page.locator('#research summary').click()
  assert.equal(await page.locator('#research details li a').count(), 8)
  await page.getByRole('link', { name: 'Downloads', exact: true }).click()
  const links = await page.locator('#downloads a[download]').all()
  assert.equal(links.length, 6)
  for (const link of links) {
    const name = await link.getAttribute('download')
    const [file] = await Promise.all([page.waitForEvent('download'), link.click()])
    assert.equal(file.suggestedFilename(), name)
    const [actual, expected] = await Promise.all([
      readFile(await file.path()),
      readFile('public/return/' + name),
    ])
    assert.ok(actual.equals(expected), name + ' must match release file')
    await file.delete()
  }
  await page.getByRole('link', { name: 'Play prototype' }).click()
  await page.waitForURL(new URL('return/play/', root).href)
  await page.getByRole('link', { name: 'Return overview' }).click()
  await page.waitForURL(new URL('return/', root).href)
  // Keep the gallery useful with WebGL disabled.
  await page.evaluate(() => {
    const get = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function (
      this: HTMLCanvasElement,
      id: string,
      ...args: unknown[]
    ) {
      return id === 'webgl2' ? null : Reflect.apply(get, this, [id, ...args])
    } as typeof get
  })
  await button('View in 3D').click()
  await page.getByText(/3D unavailable/).waitFor()
  await button('Exploded').click()
  assert.match((await page.locator('img.still').getAttribute('src')) ?? '', /components.webp$/)
  assert.deepEqual(errors, [])
  console.log(
    'Return links, responsive views, 3D controls, stills fallback, research and six downloads passed.',
  )
} finally {
  await browser.close()
}
