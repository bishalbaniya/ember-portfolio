import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
const b = await chromium.launch({ channel: 'chrome', args: ['--enable-unsafe-swiftshader'] })
try {
  const root = process.env.STRIKE_URL || 'http://localhost:4173'
  const errors = []
  const page = await b.newPage({ viewport: { width: 1220, height: 800 } })
  page.setDefaultTimeout(15000)
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (e) => {
    // Chromium reports synchronous pixel reads when capturing WebGL screenshots.
    if (e.type() === 'warning' && /GL Driver Message .*GPU stall due to ReadPixels/.test(e.text())) return
    if (e.type() === 'error' || e.type() === 'warning') errors.push(e.text())
  })
  const wait = (t) => page.waitForTimeout(t)
  const shot = async (name) => {
    await wait(200)
    await page.screenshot({ path: 'test-results/' + name + '.jpg', quality: 90 })
  }
  const visible = (sel) => page.waitForSelector(sel, { timeout: 15000 })
  const check = async (path) => {
    await page.waitForURL(root + path, { timeout: 15000 })
    await page.waitForFunction((p) => document.title.toLowerCase().startsWith(p), path.slice(1))
    await visible('.page:not([inert])')
    assert(await page.evaluate(() => document.body.scrollWidth <= innerWidth))
    console.log(path, await page.title())
  }
  await page.goto(root)
  await visible('.opener')
  assert.equal(await page.locator('.sound').getAttribute('aria-pressed'), 'true')
  await page.click('.sound')
  await page.reload()
  await visible('.opener')
  assert.equal(await page.locator('.sound').getAttribute('aria-pressed'), 'false')
  await page.click('.sound')
  await shot('front')
  await page.mouse.move(602, 395)
  await page.mouse.down()
  await page.mouse.move(374, 420, { steps: 6 })
  await page.mouse.up()
  await visible('.choices button:enabled')
  await shot('open')
  for (const [index, id] of ['about', 'projects', 'experience', 'contact'].entries()) {
    await visible('.choices button:enabled')
    await page.locator('.choices button').nth(index).click()
    if (!index) {
      await wait(1240)
      await shot('fire')
    }
    await check('/' + id)
    await wait(400)
    await shot(id)
    if (id === 'contact')
      assert.equal(await page.locator('a[href="https://github.com/bishalbaniya"]').count(), 1)
    if (id === 'projects') {
      assert.equal(await page.locator(".projectLinks button").count(), 4)
      await page.click('.projectLinks button')
      await wait(650)
      assert.equal(await page.locator('dt').count(), 8)
      await page.click('.projectLinks button')
    }
    await page.click('.return')
  }
  await visible('.choices button:enabled')
  assert.equal(await page.locator('.choices .sr').count(), 4)
  await shot('visited')
  await page.goBack()
  await check('/contact')
  await page.goForward()
  await visible('.choices button:enabled')
  await page.click('footer button')
  await visible('.opener:enabled')
  assert.equal(await page.evaluate(() => localStorage.getItem('strike.visited')), '')
  await page.goto(root + '/experience')
  await check('/experience')
  assert.equal(await page.locator('.stage').count(), 0)
  await page.click('.menu')
  await page.click('nav a[href="/contact"]')
  await check('/contact')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.click('.return')
  await visible('.choices button:enabled')
  await page.click('.choices button:first-child')
  await check('/about')
  await page.click('.menu')
  assert(await page.isChecked('input'))
  await page.keyboard.press('Escape')
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.click('.menu')
  await page.check('input')
  await page.keyboard.press('Escape')
  await page.click('.return')
  await visible('.choices button:enabled')
  await page.click('.choices button:nth-child(2)')
  await check('/projects')
  await page.click('.brand')
  await visible('.opener:enabled')
  assert.equal(await page.evaluate(() => localStorage.getItem('strike.visited')), '')
  await page.click('.menu')
  await page.click('nav a[href="/about"]')
  await check('/about')
  await page.click('.return')
  await visible('.choices button:enabled')
  await page.click('.brand')
  await visible('.opener:enabled')
  assert.equal(await page.evaluate(() => localStorage.getItem('strike.visited')), '')
  await page.addInitScript(() => {
    const get = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function (c, ...args) {
      return c.startsWith('webgl') ? null : get.call(this, c, ...args)
    }
  })
  await page.setViewportSize({ width: 360, height: 700 })
  await page.goto(root)
  await visible('.flat')
  await page.click('.flat-cover')
  await visible('.choices button:enabled')
  await shot('fallback')
  const head = await page.locator('[data-id="projects"]').evaluate((el) => {
    const rect = el.getBoundingClientRect()
    return { x: rect.left + 12, y: rect.top + rect.height * 0.69 }
  })
  await page.mouse.click(head.x, head.y)
  await check('/projects')
  console.log('warnings/errors', errors)
  assert(!errors.length)
} finally {
  await b.close()
}
