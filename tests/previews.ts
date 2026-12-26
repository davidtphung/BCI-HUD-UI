import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import library from '../src/preview/frames.json'

const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH })
const url = (path = '') => new URL(path, process.env.TEST_URL ?? 'http://127.0.0.1:5173/').href
try {
  const page = await browser.newPage({ viewport: { width: 1320, height: 860 } })
  page.setDefaultTimeout(15000)
  const errors: string[] = []
  page.on('download', (d) => errors.push('unexpected download ' + d.suggestedFilename()))
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('response', (r) => {
    if (r.status() >= 400) errors.push(r.url())
  })
  page.on('console', (m) => {
    if (/content security policy/i.test(m.text())) errors.push(m.text())
  })
  page.on('request', (r) => {
    if (/\.(fig|zip|xlsx|blend|pdf)$/i.test(r.url())) errors.push(r.url())
  })
  const button = (name: string) => page.getByRole('button', { name, exact: true })
  const frame = page.locator('#frame')
  const check = async (key: keyof typeof library, n = 0) => {
    const item = library[key][n]
    const image = page.locator('#frame[src$="/' + item.file + '.webp"]')
    await image.waitFor()
    await image.evaluate((el: HTMLImageElement) => el.decode())
    assert.ok(await image.evaluate((el: HTMLImageElement) => el.naturalWidth > 300))
    assert.equal(await page.locator('a[download]').count(), 0)
    const { width, body } = await page.evaluate(() => ({
      width: innerWidth,
      body: document.documentElement.scrollWidth,
    }))
    assert.equal(width, body)
    const box = await frame.boundingBox()
    assert.ok(box && box.width > 50 && box.height > 50)
  }
  for (const [name, key] of [
    ['Figma preview', 'return'],
    ['Design case study', 'case'],
    ['Research proposal', 'research'],
    ['Session workbook', 'session'],
  ] as const) {
    await page.goto(url('return/'))
    await page.getByRole('link', { name, exact: true }).click()
    await page.waitForURL(url('preview/?file=' + key))
    await check(key)
    if (key === 'return') {
      await page.getByRole('link', { name: 'Component library', exact: true }).click()
      await check(key, 22)
      await page.keyboard.press('Home')
      await check(key)
    }
    await button('Next page').click()
    await check(key, 1)
    await button('Read text').click()
    await page.locator('article').waitFor()
    await page.keyboard.press('Escape')
    await check(key, 1)
    await button('Zoom in').click()
    await button('Fit to screen').click()
    await button('Preview index').click()
    assert.equal(await page.locator('nav').count(), 0)
    await page.setViewportSize({ width: 320, height: 700 })
    await page.keyboard.press('End')
    await check(key, library[key].length - 1)
    await page.reload()
    await check(key, library[key].length - 1)
    await page.keyboard.press('ArrowLeft')
    await check(key, library[key].length - 2)
    await page.setViewportSize({ width: 1320, height: 860 })
  }
  for (const path of ['', 'case-study/']) {
    await page.goto(url(path))
    const link = page.getByRole('link', { name: /^Figma( preview)?$/ })
    assert.equal(await link.evaluate((el: HTMLAnchorElement) => el.href), url('preview/?file=studio'))
    assert.equal(await page.locator('[download]').count(), 0)
  }
  await page.goto(url('preview/?file=portfolio'))
  await check('portfolio')
  await page.getByRole('link', { name: 'Figma file & guide' }).click()
  await check('studio')
  await page.keyboard.press('End')
  await check('studio', library.studio.length - 1)
  assert.deepEqual(errors, [])
  console.log(
    'Both Figma previews, frame links, zoom, text, mobile navigation, portfolio and project documents passed with no file downloads.',
  )
} finally {
  await browser.close()
}
