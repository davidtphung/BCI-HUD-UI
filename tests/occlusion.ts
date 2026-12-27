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

  const footprint = () =>
    field.evaluate((el) => {
      const box = el.getBoundingClientRect()
      return [box.x, box.y + scrollY, box.width, box.height]
    })
  for (const width of [320, 390, 768, 1440]) {
    await page.setViewportSize({ width, height: width >= 1000 ? 980 : 844 })
    assert.deepEqual(await coveredCenters(), [])
    const closed = await footprint()
    await toggle.click()
    const panel = page.locator('.scope')
    await panel.waitFor()
    await page.waitForFunction(
      () => document.querySelector('.scope')!.getBoundingClientRect().bottom <= innerHeight + 1,
    )
    assert.deepEqual(await coveredCenters(), [])
    assert.deepEqual(await footprint(), closed, 'Opening traces moved the task at ' + width)
    const fits = await panel.evaluate((el) => el.scrollWidth <= el.clientWidth)
    assert.ok(fits, 'Traces overflow at ' + width)
    await page.getByRole('button', { name: 'Close traces' }).click()
    await panel.waitFor({ state: 'hidden' })
    assert.ok(await toggle.evaluate((el) => el === document.activeElement))
    assert.deepEqual(await coveredCenters(), [])
    if (width === 390 || width === 1440) {
      await page.getByRole('button', { name: 'Fullscreen', exact: true }).click()
      await toggle.click()
      await panel.waitFor()
      assert.deepEqual(await coveredCenters(), [])
      await toggle.click()
      await page.getByRole('button', { name: 'Exit fullscreen' }).click()
    }
  }
  console.log(
    'Targets reachable with traces open and closed at 320, 390, 768 and 1440 px. No overlap or movement in the standard view. Fullscreen also passed.',
  )
} finally {
  await browser.close()
}
