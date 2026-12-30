import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
const browser = await chromium.launch({ channel: 'chrome', args: ['--enable-unsafe-swiftshader'] })
try {
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
  })
  const session = await page.context().newCDPSession(page)
  page.setDefaultTimeout(15000)
  page.on('pageerror', (e) => {
    throw e
  })
  await page.goto(process.env.STRIKE_URL || 'http://localhost:4173')
  await page.waitForSelector('.opener:enabled')
  await page.screenshot({ path: 'test-results/touch.jpg' })
  for (const [i, x] of [250, 215, 183, 145, 110, 85, 50, null].entries()) {
    await session.send('Input.dispatchTouchEvent', {
      type: x === null ? 'touchEnd' : i ? 'touchMove' : 'touchStart',
      touchPoints: x ? [{ x, y: 365 }] : [],
    })
    await page.waitForTimeout(26)
  }
  await page.waitForSelector('.choices button:enabled')
  await page.screenshot({ path: 'test-results/opened.jpg' })
  await page.touchscreen.tap(67, 458)
  await page.waitForURL('**/experience')
  await page.locator('.return').tap()
  await page.waitForSelector('.choices button:enabled')
  await page.locator('.closebox').tap()
  await page.waitForSelector('.opener:enabled')
  for (const [width, height] of [
    [320, 568],
    [768, 1024],
    [667, 375],
    [915, 412],
  ]) {
    await page.setViewportSize({ width, height })
    await page.waitForTimeout(300)
    await page.screenshot({ path: 'test-results/' + width + '.jpg' })
    assert(await page.evaluate(() => document.body.scrollWidth <= innerWidth))
    await page.locator('.opener').tap()
    await page.waitForSelector('.choices button:enabled')
    await page.screenshot({ path: 'test-results/' + width + 'open.jpg' })
    await page.locator('.closebox').tap()
    await page.waitForSelector('.opener:enabled')
    console.log(width, 'OK')
  }
} finally {
  await browser.close()
}
