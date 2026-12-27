import { chromium } from 'playwright'
import assert from 'node:assert/strict'

const video = process.env.CAMERA_Y4M
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH,
  args: [
    '--use-fake-device-for-media-stream',
    '--use-fake-ui-for-media-stream',
    '--enable-unsafe-swiftshader',
    ...(video ? ['--use-file-for-fake-video-capture=' + video] : []),
  ],
})
try {
  const page = await browser.newPage({ viewport: { width: 1180, height: 860 } })
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => {
    if (/content security policy/i.test(m.text())) errors.push(m.text())
    if (process.env.CAMERA_LOG && ['error', 'warning'].includes(m.type()))
      console.log(m.text().slice(0, 200))
  })
  const button = (name: string) => page.getByRole('button', { name, exact: true })
  const dialog = page.getByRole('dialog')
  page.setDefaultTimeout(20000)
  await page.addInitScript(() => {
    const devices = navigator.mediaDevices
    const original = devices.getUserMedia.bind(devices)
    const tracks: MediaStreamTrack[] = []
    Object.assign(window, { cameraTracks: tracks })
    devices.getUserMedia = async (options) => {
      const stream = await original(options)
      tracks.push(...stream.getTracks())
      return stream
    }
  })
  const tracks = () =>
    page.evaluate(() =>
      (window as unknown as { cameraTracks: MediaStreamTrack[] }).cameraTracks.map((t) => [
        t.kind,
        t.readyState,
      ]),
    )
  await page.goto((process.env.TEST_URL ?? 'http://127.0.0.1:5173/') + '#camera')
  await button('Webcam').waitFor()
  assert.deepEqual(await tracks(), [])
  await button('Webcam').click()
  await dialog.getByText('Local face tracking', { exact: true }).waitFor()
  await button('Finger + pinch').click()
  await dialog.getByText('Finger + pinch · local tracking').waitFor()
  if (video) {
    await page.locator('[aria-label="Mirrored hand landmarks"] circle').first().waitFor()
    await page.waitForTimeout(600)
    await page.screenshot({ path: '/tmp/camera-studio.png' })
    console.log(
      'Hand landmarks detected from supplied video.',
      await page.locator('.hand-view').innerText(),
    )
    if (process.env.CAMERA_GESTURE_CHECK) {
      // The clip must contain index/thumb open and closure cycles. This only
      // checks recognition and event delivery. It cannot establish intent.
      await page
        .locator('.hand-view')
        .getByText(/^[1-9]\d* detected/)
        .waitFor()
      const total = () =>
        page.locator('.telemetry').evaluate((el) => {
          const texts = (el as HTMLElement).innerText.split('\n')
          return (
            Number(texts[texts.indexOf('Hits') + 1]) + Number(texts[texts.indexOf('False clicks') + 1])
          )
        })
      await button('Close').click()
      assert.equal(await total(), 0)
      const deadline = Date.now() + 20000
      while (Date.now() < deadline && !(await total())) await page.waitForTimeout(150)
      assert.ok((await total()) > 0, 'No gesture reached the live studio')
      await button('Signal settings').click()
      console.log('Tracked finger closure produced a click only after the settings panel closed.')
    }
  }
  await button('Head + pinch').click()
  await dialog.getByText('Head + pinch · local tracking').waitFor()
  await page.waitForTimeout(400)
  await button('Face gestures').click()
  await dialog.getByText('Local face tracking', { exact: true }).waitFor()
  assert.deepEqual(await tracks(), [['video', 'live']])
  await button('Stop camera').click()
  assert.deepEqual(await tracks(), [['video', 'ended']])
  assert.deepEqual(errors, [])
  console.log(
    'Camera permission, local face and hand models, mode switching and camera shutdown passed.',
  )
} finally {
  await browser.close()
}
