import { strict as assert } from 'node:assert'
import { chromium, webkit } from 'playwright'
import AxeBuilder from '@axe-core/playwright'
import { serve } from '../scripts/preview.mjs'
import { projects } from '../src/projects.mjs'

const server = await serve()
const browser = await (process.argv.includes('--webkit') ? webkit : chromium).launch()
const errors = []
const button = (parent, name) => parent.getByRole('button', { name, exact: true })
const use = (locator, mobile) => mobile ? locator.tap() : locator.click()
const screens = process.env.CAPTURE_DIR

async function inspect(page, label) {
  const size = await page.evaluate(() => [document.documentElement.scrollWidth, innerWidth])
  assert.ok(size[0] <= size[1], label + ' has a horizontal scrollbar')
  if (screens) await page.screenshot({ path: screens + '/' + label + '.png' })
  if (!process.argv.includes('--webkit')) {
    const report = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze()
    const issues = report.violations.map(v => [v.id, v.nodes.map(n => [n.target, n.failureSummary])])
    if (issues.length) errors.push({ label, issues })
  }
}

async function example(page, index) {
  const project = projects[index]
  await page.waitForURL('**/#' + project.id)
  const frame = page.frameLocator('iframe:not([hidden])')
  await page.locator('#loading').waitFor({ state: 'hidden' })
  const ready = {
    'file-views': '[data-editor=B] textarea', split: '[data-split-pane]',
    map: '#world button', gestures: 'main .title', git: '#log button',
  }
  await frame.locator(ready[project.id]).first().waitFor()
  await frame.locator('html').evaluate(async el => {
    await el.ownerDocument.fonts.ready
    if (!el.ownerDocument.querySelector('link[rel="stylesheet"]')?.sheet) throw Error('Styles did not load')
  })
  assert.equal(await page.locator('#current').textContent(), project.name)
  assert.equal(await page.locator('#source').getAttribute('href'), 'https://github.com/fi3ld-org/' + project.id)
  const width = await frame.locator('html').evaluate(el => [el.scrollWidth, el.clientWidth])
  assert.ok(width[0] <= width[1], project.id + ' overflows: ' + width)
  return frame
}

async function book(f, mobile) {
  const a = f.locator('[data-editor=A] textarea')
  const b = f.locator('[data-editor=B] textarea')
  const before = await b.evaluate(el => el.scrollTop)
  assert.ok(before > 0)
  const original = await a.inputValue()
  await a.fill('June release\n' + original)
  assert.equal(await b.inputValue(), 'June release\n' + original)
  assert.equal(await b.evaluate(el => el.scrollTop), before)
  await use(f.getByRole('button', { name: /^Commit/ }), mobile)
  assert.equal(await f.getByRole('listitem').count(), 1)
  await f.getByLabel('Commit message').fill('Revisit the opening')
  await use(button(f, 'Commit to main'), mobile)
  await f.getByRole('status').filter({ hasText: 'Committed' }).waitFor()
  await use(button(f, 'History'), mobile)
  await f.getByLabel('Revision').selectOption({ index: 1 })
  const saved = f.getByLabel('Saved text')
  await f.locator('dialog .history select').last().locator('option').first().waitFor({ state: 'attached' })
  assert.equal(await saved.inputValue(), original)
  await use(button(f, 'Close dialog'), mobile)
}

async function split(f, mobile) {
  await use(button(f, 'Grid'), mobile)
  const separators = f.getByRole('separator')
  await separators.nth(2).waitFor()
  assert.equal(await separators.count(), 3)
  const columns = f.getByRole('separator', { name: 'Resize columns' })
  await columns.press('ArrowRight')
  assert.equal(await columns.getAttribute('aria-valuenow'), '55')
  await use(button(f, 'Compare'), mobile)
  assert.equal(await separators.count(), 1)
}

async function map(f, mobile) {
  await use(button(f, 'Collapse all'), mobile)
  await f.getByRole('combobox').fill('maple')
  await use(f.getByRole('option'), mobile)
  assert.equal(await f.locator('#name').textContent(), 'Red maple')
}

async function gestures(f, mobile) {
  await use(f.getByRole('button', { name: /^Orbit,/ }), mobile)
  await f.getByRole('button', { name: /^Orbit,/, pressed: true }).waitFor()
  await use(f.getByRole('button', { name: /^Static,/ }), mobile)
  await f.getByRole('status').filter({ hasText: 'Orbit moved to 5.' }).waitFor()
  assert.equal(await f.locator('.title').last().textContent(), 'Orbit')
}

async function git(f, mobile) {
  await use(f.getByText('Try warm sandstone', { exact: true }), mobile)
  await use(button(f, 'New branch'), mobile)
  await f.getByLabel('Branch name').fill('morning')
  await use(button(f, 'Create branch'), mobile)
  await f.locator('#prompt').waitFor({ state: 'hidden' })
  const sky = f.getByLabel('Edit sky color')
  await sky.fill('#ff00bb')
  await f.getByLabel('Commit message').fill('Change the sky')
  await use(button(f, 'Commit changes'), mobile)
  await f.getByText('Change the sky', { exact: true }).waitFor()
  await use(button(f, 'palette.css'), mobile)
  await f.locator('#source pre').waitFor()
  assert.match(await f.locator('#source pre').textContent(), /#ff00bb/)
  await use(button(f, 'Close'), mobile)
  await f.locator('#branch').selectOption('main')
  assert.notEqual(await sky.inputValue(), '#ff00bb')
  await f.locator('#branch').selectOption('morning')
  assert.equal(await sky.inputValue(), '#ff00bb')
}

async function exercise(mobile) {
  const width = mobile ? 390 : 1360
  const context = await browser.newContext({
    viewport: { width, height: mobile ? 844 : 924 },
    isMobile: mobile, hasTouch: mobile, reducedMotion: 'reduce',
  })
  const page = await context.newPage()
  page.on('pageerror', e => errors.push(e.message))
  page.on('request', r => {
    if (r.method() !== 'GET' || r.url().includes('/api/')) errors.push('Unexpected request ' + r.url())
  })
  page.on('response', r => {
    if (r.url().startsWith(server.url) && r.status() >= 400) errors.push('Bad URL ' + r.url())
  })
  page.setDefaultTimeout(5500)
  await page.goto(server.url + '/')
  await page.evaluate(() => document.fonts.ready)
  await inspect(page, width + '-index')
  if (mobile) {
    await page.getByRole('link', { name: 'Español' }).tap()
    await page.waitForURL('**/es/')
    assert.equal(await page.locator('html').getAttribute('lang'), 'es')
    await inspect(page, width + '-es')
  }
  await use(page.locator('[data-project="file-views"]'), mobile)
  for (const [i, run] of [book, split, map, gestures, git].entries()) {
    if (i) await use(page.locator('#next'), mobile)
    const f = await example(page, i)
    await inspect(page, width + '-' + projects[i].id)
    await use(page.locator('#info'), mobile)
    const guide = page.getByRole('dialog')
    await guide.getByText(projects[i].name, { exact: true }).waitFor()
    if (i === 0) await inspect(page, width + '-guide')
    if (mobile) await guide.getByRole('button').tap()
    else await page.keyboard.press('Escape')
    await run(f, mobile)
    console.log(width, projects[i].id, 'interaction passed')
  }
  await use(page.locator('#next'), mobile)
  const f = await example(page, 0)
  assert.match(await f.locator('[data-editor=A] textarea').inputValue(), /^June release/)
  await use(page.locator('#back'), mobile)
  await page.locator('#home').waitFor()
  assert.ok(await page.locator('[data-project=file-views]').evaluate(el => el === document.activeElement))
  await use(page.locator('[data-project=git]'), mobile)
  const g = await example(page, 4)
  assert.equal(await g.locator('#branch').inputValue(), 'morning')
  await page.reload()
  const fresh = await example(page, 4)
  await fresh.locator('#log button').first().waitFor()
  assert.equal(await fresh.locator('#branch').inputValue(), 'dusk')
  await page.goto(server.url + '/es/#split')
  await example(page, 1)
  await page.locator('#back').click()
  await page.locator('#home').waitFor()
  await context.close()
}

// Hold two real stylesheets until the user has left the first frame.
// Its late load event must not hide the second frame's progress message.
async function slowConnection() {
  const page = await browser.newPage()
  page.setDefaultTimeout(7500)
  const map = Promise.withResolvers()
  const records = Promise.withResolvers()
  await page.route('**/try/map/app.css', async route => { await map.promise; await route.continue() })
  await page.route('**/try/gestures/app.css', async route => { await records.promise; await route.continue() })
  try {
    await page.goto(server.url + '/es/')
    const loading = page.getByRole('status').filter({ hasText: 'Cargando la demo' })
    await page.locator('[data-project=map]').click()
    await loading.waitFor()
    await page.locator('#next').click()
    await page.locator('iframe[title="Gestures"][aria-busy]').waitFor({ state: 'attached' })
    map.resolve()
    await page.locator('iframe[title="Map"]:not([aria-busy])').waitFor({ state: 'attached' })
    assert.ok(await loading.isVisible())
    records.resolve()
    await example(page, 3)
    await page.locator('#prev').click()
    await example(page, 2)
    console.log('Concurrent frame loading passed')
  } finally {
    map.resolve()
    records.resolve()
    await page.close()
  }
}

try {
  await slowConnection()
  await exercise(false)
  await exercise(true)
  assert.deepEqual(errors, [])
  console.log('Checked navigation, restored state, session reset and no network writes.')
} finally {
  if (errors.length) console.log(JSON.stringify(errors, null, 2).slice(0, 3300))
  await browser.close()
  server.close()
}
