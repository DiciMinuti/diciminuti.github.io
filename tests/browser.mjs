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

async function checkScreens(page, lang) {
  const fi3ld = page.locator('.intro .screen')
  const ruleOne = page.locator('.work .screen')
  const projects = page.locator('#projects')
  const screenshots = await page.locator('.screen img').evaluateAll(async images => {
    await Promise.all(images.map(image => {
      image.loading = 'eager'
      return image.decode()
    }))
    return images.map(image => [image.naturalWidth, image.naturalHeight])
  })
  assert.deepEqual(screenshots, [[1200, 630], [1440, 1050]])
  assert.equal(await fi3ld.getAttribute('href'), 'https://fi3ldalpha.com/')
  assert.equal(await ruleOne.getAttribute('href'), 'https://rule-one-portfolio.vercel.app/')
  const feature = await fi3ld.boundingBox()
  const other = await ruleOne.boundingBox()
  const demos = await projects.boundingBox()
  assert.ok(feature.y + feature.height <= demos.y && demos.y + demos.height <= other.y)
  assert.ok(feature.width > other.width)
  assert.equal(await page.locator('.film').getAttribute('href'), '#demo-' + lang)
  const movies = page.locator('.films video')
  assert.deepEqual(await movies.evaluateAll(nodes => nodes.map(v => [
    v.getAttribute('src'), v.preload, v.querySelector('track').srclang,
  ])), [
    ['/films/demo-' + lang + '.mp4', 'none', lang],
    ['/films/engineering-' + lang + '.mp4', 'none', lang],
  ])
  const row = await page.locator('.films').boundingBox()
  assert.ok(feature.y + feature.height <= row.y && row.y + row.height <= demos.y)
  for (const link of [fi3ld, ruleOne]) {
    assert.equal(await link.getAttribute('target'), '_blank')
    await link.click({ trial: true })
  }
  await page.evaluate(() => window.scrollTo(0, 0))
}

async function book(f, mobile, page) {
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
  const dialog = f.getByRole('dialog')
  const picker = f.locator('button.branch')
  async function switchTo(branch) {
    await use(picker, mobile)
    await use(button(dialog, branch), mobile)
    await dialog.waitFor({ state: 'hidden' })
    assert.equal(await picker.textContent(), branch)
  }
  await switchTo('draft')
  assert.match(await a.inputValue(), /^# Draft release notes/)
  await switchTo('main')
  assert.match(await a.inputValue(), /^June release/)
  await use(button(f, 'Four panes'), mobile)
  assert.equal(await f.locator('[data-editor]').count(), 4)
  const fourth = f.locator('[data-editor=D] textarea')
  await use(fourth, mobile)
  await use(button(f, 'Map'), mobile)
  await use(button(dialog, 'review.md'), mobile)
  assert.match(await fourth.inputValue(), /^# Review checklist/)
  const length = await page.evaluate(() => history.length)
  await use(button(f, 'Back in pane D'), mobile)
  assert.match(await fourth.inputValue(), /^export function/)
  await use(button(f, 'Forward in pane D'), mobile)
  assert.match(await fourth.inputValue(), /^# Review checklist/)
  assert.equal(await page.evaluate(() => history.length), length)
  await fourth.fill('A new checklist')
  await use(picker, mobile)
  assert.ok(await button(dialog, 'draft').isDisabled())
  await dialog.getByLabel('New branch name').fill('summer')
  await use(button(dialog, 'Create branch'), mobile)
  await dialog.waitFor({ state: 'hidden' })
  await use(f.getByRole('button', { name: /^Commit/ }), mobile)
  await use(button(f, 'Commit to summer'), mobile)
  await f.getByRole('status').filter({ hasText: 'Committed' }).waitFor()
  await switchTo('main')
  assert.match(await fourth.inputValue(), /^# Review checklist/)
  await switchTo('summer')
  assert.equal(await fourth.inputValue(), 'A new checklist')
  await use(button(f, 'Two panes'), mobile)
  assert.equal(await f.locator('[data-editor]').count(), 2)
  assert.match(await a.inputValue(), /^June release/)
}

async function drag(page, x, y, dx, dy) {
  await page.mouse.move(x, y)
  await page.mouse.down()
  await page.mouse.move(x + dx, y + dy, { steps: 8 })
  await page.mouse.up()
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))))
}

async function split(f, mobile, page) {
  await use(button(f, 'Grid'), mobile)
  const separators = f.getByRole('separator')
  await separators.nth(2).waitFor()
  assert.equal(await separators.count(), 3)
  const columns = f.getByRole('separator', { name: 'Resize columns' })
  await columns.press('ArrowRight')
  assert.equal(await columns.getAttribute('aria-valuenow'), '55')
  if (!mobile) {
    const rows = f.getByRole('separator', { name: 'Resize right rows' })
    for (const [grip, dx, dy] of [[columns, 95, 0], [rows, 0, -70]]) {
      const start = await grip.boundingBox()
      await drag(page, start.x + start.width / 2, start.y + start.height / 2, dx, dy)
      const end = await grip.boundingBox()
      assert.ok(Math.abs(end.x - start.x - dx) <= 3 && Math.abs(end.y - start.y - dy) <= 3, 'Divider snapped back')
    }
    await button(f, 'Grid').focus()
    assert.ok(Number(await columns.getAttribute('aria-valuenow')) > 58)
  }
  await use(button(f, 'Compare'), mobile)
  assert.equal(await separators.count(), 1)
}

async function map(f, mobile, page) {
  if (!mobile) {
    const view = await f.locator('#viewport').boundingBox()
    const first = f.locator('#world button').first()
    const start = await first.boundingBox()
    await drag(page, view.x + 24, view.y + 21, 100, 65)
    const end = await first.boundingBox()
    assert.ok(Math.abs(end.x - start.x - 100) < 2 && Math.abs(end.y - start.y - 65) < 2)
    await button(f, 'Fit to view').click()
    const centered = await first.boundingBox()
    assert.ok(Math.abs(centered.x - start.x) < 2 && Math.abs(centered.y - start.y) < 2)
  }
  await use(button(f, 'Collapse all'), mobile)
  await f.getByRole('combobox').fill('maple')
  await use(f.getByRole('option'), mobile)
  assert.equal(await f.locator('#name').textContent(), 'Red maple')
}

async function gestures(f, mobile, page) {
  if (!mobile) {
    const tracks = f.locator('#tracks button')
    const original = await tracks.allTextContents()
    await page.keyboard.press('ArrowRight')
    await page.keyboard.press('ArrowRight')
    assert.ok(await tracks.nth(1).evaluate(el => el === el.ownerDocument.activeElement))
    assert.equal(await f.locator('#tracks [aria-pressed=true]').count(), 0)
    await page.keyboard.press('Space')
    await page.keyboard.press('ArrowRight')
    assert.equal(await f.locator('#tracks [aria-pressed=true]').count(), 1)
    await page.keyboard.press('Escape')
    assert.deepEqual(await tracks.allTextContents(), original)
  }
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
  await checkScreens(page, 'en')
  await inspect(page, width + '-index')
  if (mobile) {
    await page.getByRole('link', { name: 'Español' }).tap()
    await page.waitForURL('**/es/')
    assert.equal(await page.locator('html').getAttribute('lang'), 'es')
    await checkScreens(page, 'es')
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
    if (i === 0) {
      const standalone = guide.locator('a[href="/try/file-views/"]')
      assert.equal(await standalone.getAttribute('target'), '_blank')
      await inspect(page, width + '-guide')
    }
    if (mobile) await guide.getByRole('button').tap()
    else await page.keyboard.press('Escape')
    await run(f, mobile, page)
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
