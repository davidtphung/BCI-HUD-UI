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
  assert.equal(await choices.count(), 10)
  if (process.env.CAPTURE) await page.screenshot({ path: process.env.CAPTURE + 'gallery.png' })
  for (let i = 0; i < (await choices.count()); i++) {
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
    await page.waitForFunction(
      (width) => {
        const v = document.querySelector('video')
        return v.videoWidth === width && v.currentTime > 0.12 && v.textTracks[0].cues?.length > 2
      },
      ['channels', 'live'].includes(id) ? 1920 : 1280,
    )
    if (id === 'live') {
      assert.equal(await video.evaluate((v) => v.textTracks[0].cues.length), 16)
      assert.equal(await video.evaluate((v) => v.duration), 48)
      assert.ok(await video.evaluate((v) => v.webkitAudioDecodedByteCount > 0))
    }
    if (id === 'channels') {
      assert.equal(await video.evaluate((v) => v.textTracks[0].cues.length), 15)
      assert.equal(await video.evaluate((v) => v.duration), 59)
    }
    const duration = await video.evaluate((v) => {
      v.currentTime = v.duration - 0.45
      return v.duration
    })
    assert.ok(duration >= 10)
    await page.waitForFunction(() => document.querySelector('video').ended)
    console.log(id, 'played and sought to end', duration)
  }
  await page.goto(new URL('kit/', root).href)
  await page.getByRole('link', { name: 'Watch demo · 25s' }).click()
  await page.waitForURL(new URL('videos/#switch', root).href)
  await page.getByRole('heading', { name: 'A quiet pulse, a new melody' }).waitFor()
  await page.locator('summary').click()
  await page
    .getByText(/The same pulse now plays C/)
    .last()
    .waitFor()
  await page.getByRole('link', { name: 'Try it live' }).click()
  await page.waitForURL(new URL('kit/#switch', root).href)
  await page.locator('#switch').waitFor()
  await page.goto(new URL('channels/', root).href)
  await page.getByRole('link', { name: 'Watch · 59s', exact: true }).click()
  await page.waitForURL(new URL('videos/#channels', root).href)
  await page.getByRole('heading', { name: 'Four channels, four notes' }).waitFor()
  await page.locator('summary').click()
  assert.equal(await page.locator('.line').count(), 15)
  assert.match(
    await page.getByRole('link', { name: 'Sound notebook' }).getAttribute('href'),
    /Ganglion-Sound\.ipynb$/,
  )
  await page.getByRole('link', { name: 'Try it live' }).click()
  await page.waitForURL(new URL('channels/', root).href)
  await page.goto(new URL('live/', root).href)
  await page.getByRole('link', { name: 'Watch · 48s', exact: true }).click()
  await page.waitForURL(new URL('videos/#live', root).href)
  await page.getByRole('heading', { name: 'Play, record and train' }).waitFor()
  await page.locator('summary').click()
  assert.equal(await page.locator('.line').count(), 16)
  await page.getByRole('link', { name: 'Train with PyTorch' }).click()
  await page.waitForURL(new URL('live/#train', root).href)
  await page.waitForFunction(
    () => document.querySelector('#train')?.getBoundingClientRect().top < innerHeight,
  )
  for (const path of [
    'videos/#model',
    'videos/#switch',
    'videos/#channels',
    'videos/#live',
    'return/',
    '',
  ]) {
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
  console.log('10 films played with timed captions, seeking and responsive layouts.')
} finally {
  await b.close()
}
