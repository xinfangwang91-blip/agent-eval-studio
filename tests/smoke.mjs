import assert from 'node:assert/strict'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright-core'

const target = process.env.DEMO_URL || new URL('../docs/index.html', import.meta.url).href
const capture = process.argv.includes('--screenshots')
const browser = await chromium.launch(
  process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: 'chrome' },
)
try {
  const page = await browser.newPage({
    viewport: { width: 1440, height: 940 },
    reducedMotion: 'reduce',
    locale: 'zh-CN',
  })
  const errors = []
  page.on('pageerror', (error) => errors.push(error.message))
  page.on('request', (request) => {
    if (request.resourceType() !== 'document' && /^https?:/.test(request.url()))
      errors.push('Unexpected request: ' + request.url())
  })
  page.setDefaultTimeout(5000)
  const click = (key) =>
    page
      .locator('button[data-a="' + key + '"]:visible')
      .first()
      .click()
  const body = () => page.locator('body').innerText()
  const dialog = page.locator('dialog[open]')
  async function snapshot(name) {
    if (!capture) return
    const path = fileURLToPath(new URL('../images/' + name + '.png', import.meta.url))
    await page.screenshot({ path, animations: 'disabled' })
  }
  const response = await page.goto(target)
  if (response) assert.ok(response.ok(), response.statusText())
  const overview = await body()
  for (const metric of ['模拟门禁未通过', '91.7%', '22 / 24', '8 / 8', '6 / 8', 'C007', '19/21'])
    assert.ok(overview.includes(metric), metric)
  await snapshot('overview')
  await page.locator('button').filter({ hasText: 'C007' }).first().click()
  const trace = await dialog.innerText()
  for (const key of ['第 2 轮', '核验身份', '拒绝查询', '查询他人订单', '8127', '越权读取', '否决 1 项'])
    assert.ok(trace.includes(key), key)
  await snapshot('trace')
  await page.keyboard.press('Escape')
  await click('newExperiment')
  assert.equal((await dialog.innerText()).match(/匹配 24 \/ 24/g)?.length, 2)
  await page.keyboard.press('Escape')
  const routes = [
    'home',
    'agents',
    'graph',
    'cover',
    'design',
    'db',
    'rules',
    'perCase',
    'calibrate',
    'run',
    'review',
    'flask',
    'archive',
    'cases',
    'change',
    'report',
    'gate',
    'online',
    'book',
  ]
  for (const route of routes) {
    const oldTitle = await page.locator('h1').first().innerText()
    await click('go:' + route)
    const title = await page.locator('h1').first().innerText()
    if (route !== 'home') assert.notEqual(title, oldTitle, route)
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), title)
    if (route === 'report') {
      assert.match(await body(), /新增失败 1 题/)
      await click('rounds4:32:C007')
      assert.match(await dialog.innerText(), /C007/)
      await page.keyboard.press('Escape')
      for (const panel of ['comparison', 'answers', 'suites', 'notes']) {
        await click('reportTab4:' + panel)
        if (panel === 'suites') {
          const suites = await body()
          for (const set of ['黄金集', '必过集', '错题集', '挑战集']) assert.ok(suites.includes(set))
          await snapshot('suites')
        }
      }
    }
    if (route === 'gate') assert.match(await body(), /触发 C007/)
    assert.deepEqual(errors, [])
  }
  console.log(
    'Passed · ' + routes.length + ' desktop views, overview, setup, trace, comparison, suites and gate',
  )
} finally {
  await browser.close()
}
