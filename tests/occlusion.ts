import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import { spring } from '../src/eras/eras'

const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH,
  args: ['--enable-unsafe-swiftshader'],
})
try {
  const viewport = { width: 390, height: 844 }
  const page = await browser.newPage({ viewport })
  await page.goto(process.env.TEST_URL ?? 'http://localhost:5173/')
  const field = page.getByLabel('Target selection area', { exact: true })
  const toggle = page.getByRole('button', { name: 'Four-channel oscilloscope' })
  await field.waitFor()
  await page.evaluate(() => document.fonts.ready)

  async function coveredCenters() {
    await field.scrollIntoViewIfNeeded()
    const { w, h } = await field.evaluate((el) => ({ w: el.clientWidth, h: el.clientHeight }))
    const targets = spring.layout(w, h, 6)
    return field.evaluate((el, targets) => {
      const { left, top } = el.getBoundingClientRect()
      const covered: string[] = []
      for (const { label, x, y } of targets) {
        const hit = document.elementFromPoint(left + x, top + y)
        if (hit?.closest('.scope')) covered.push(label)
        else if (hit !== el) throw new Error('Unexpected obstruction at target ' + label)
      }
      return covered
    }, targets)
  }

  assert.deepEqual(await coveredCenters(), [])
  await toggle.click()
  await page.locator('.scope').waitFor()
  const covered = await coveredCenters()
  assert.deepEqual(covered, ['A', 'B', 'C', 'D', 'E', 'F'])
  await toggle.click()
  await page.locator('.scope').waitFor({ state: 'hidden' })
  assert.deepEqual(await coveredCenters(), [])
  console.log('390 × 844 viewport. Expanded scope covered 6 of 6 target centers. Collapsed covered 0.')
} finally {
  await browser.close()
}
