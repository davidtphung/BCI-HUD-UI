import assert from 'node:assert/strict'
import { chromium } from 'playwright'
const root = process.env.TEST_URL || 'http://127.0.0.1:5173/'
const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH })
try {
  const page = await b.newPage({ viewport: { width: 1360, height: 840 } })
  page.setDefaultTimeout(12000)
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('download', () => errors.push('Unexpected download'))
  page.on('console', (m) => {
    if (/content security policy|mixed content/i.test(m.text())) errors.push(m.text())
  })
  await page.goto(root)
  await page.getByRole('link', { name: 'Videos', exact: true }).click()
  await page.waitForURL(new URL('videos/', root).href)
  const choices = page.locator('nav .item')
  assert.equal(await choices.count(), 7)
  if (process.env.CAPTURE) await page.screenshot({ path: process.env.CAPTURE + 'gallery.png' })
  for (let i = 0; i < 7; i++) {
    await choices.nth(i).click()
    await page.locator('nav .item[aria-current]').waitFor()
    const id = (await choices.nth(i).getAttribute('href')).slice(1)
    const video = page.locator('video[src$="/' + id + '.mp4"]')
    await video.waitFor()
    await video.evaluate(async (v) => {
      v.muted = true
      v.textTracks[0].mode = 'hidden'
      await v.play()
    })
    await page.waitForFunction(() => {
      const v = document.querySelector('video')
      return v.videoWidth === 1280 && v.currentTime > 0.12 && v.textTracks[0].cues?.length > 2
    })
    const duration = await video.evaluate((v) => {
      v.currentTime = v.duration - 0.45
      return v.duration
    })
    assert.ok(duration >= 10)
    await page.waitForFunction(() => document.querySelector('video').ended)
    console.log(id, 'played and sought to end', duration)
  }
  for (const path of ['videos/#model', 'return/', '']) {
    await page.goto(new URL(path, root).href)
    await page.locator('header,.identity').first().waitFor()
    await page.evaluate(() => document.fonts.ready)
    for (const width of [320, 375, 390, 640, 768, 900, 1024, 1240, 1440]) {
      await page.setViewportSize({ width, height: 844 })
      assert.ok(
        await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
        path + ' overflow ' + width,
      )
      if (process.env.CAPTURE && width === 375)
        await page.screenshot({ path: process.env.CAPTURE + 'mobile' + path.split('/')[0] + '.png' })
    }
  }
  assert.deepEqual(errors, [])
  console.log('7 films played with timed captions, seeking and responsive layouts.')
} finally {
  await b.close()
}
