import assert from 'node:assert/strict'
import { chromium, type Page } from 'playwright'

const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH })
const url = new URL('usability/', process.env.TEST_URL ?? 'http://127.0.0.1:5173/').href
const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true })
const board = 'canvas[aria-label^="Note board"]'

try {
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
  })
  page.setDefaultTimeout(8000)
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => {
    if (/content security policy/i.test(m.text())) errors.push(m.text())
  })
  await page.goto(url)
  await page.getByRole('checkbox', { name: /I agree/ }).check()
  await button(page, 'Volunteer').click()
  assert.ok(await button(page, 'Continue').isDisabled())
  await page.getByRole('checkbox', { name: /volunteer understands/i }).check()
  await page.getByRole('combobox').selectOption('Touch')
  await button(page, 'Continue').click()
  await button(page, 'Practice one note').click()
  await page.locator(board).waitFor()
  const bounds = await page.locator(board).boundingBox()
  assert.ok(bounds)
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 390)
  const session = await page.context().newCDPSession(page)
  const pos = { x: bounds.x + bounds.width / 2, y: bounds.y + bounds.height * 0.16 }
  await session.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [pos] })
  await page.locator('canvas[data-aligned]').waitFor()
  await page.waitForTimeout(730)
  await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
  await button(page, 'Start baseline').waitFor()
  await button(page, 'Start baseline').click()
  await button(page, 'Stop & clear').click()
  assert.ok(await button(page, 'Continue').isDisabled())

  await page.setViewportSize({ width: 320, height: 700 })
  await page.getByRole('combobox').selectOption('Keyboard')
  await page.getByRole('checkbox', { name: /I agree/ }).check()
  await button(page, 'Continue').click()
  await button(page, 'Start baseline').click()
  await page.keyboard.press('Escape')
  await button(page, 'Resume').click()
  const area = page.locator(board)
  await area.waitFor()
  assert.ok(await area.evaluate((el) => el === document.activeElement))
  for (let i = 0; i < 10; i++) await page.keyboard.press('ArrowUp')
  await page.waitForTimeout(800)
  await page.keyboard.press('Enter')
  await page.getByText('1 of 6 played', { exact: true }).waitFor()
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 320)
  await button(page, 'Stop & clear').click()
  assert.ok(await button(page, 'Continue').isDisabled())
  assert.deepEqual(errors, [])
  console.log('Touch practice, consent reset, small screens, keyboard selection and stopping passed.')
} finally {
  await browser.close()
}
