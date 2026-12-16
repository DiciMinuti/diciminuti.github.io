import { chromium } from 'playwright'
import { serve } from './preview.mjs'

// Render the site's own type, copy and illustrations as social previews.
// Leave the profile photo on GitHub so the repo needs no personal image.
const preview = await serve()
const browser = await chromium.launch()
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, reducedMotion: 'reduce' })
  await page.route('https://avatars.githubusercontent.com/**', route => route.abort())
  for (const [prefix, file] of [['/', 'preview'], ['/es/', 'preview-es']]) {
    await page.goto(preview.url + prefix)
    await page.addStyleTag({ content: `
      .container {width: 90%}
      .masthead {min-height: 100px}
      .identity img, nav, .intro p, .section-head span, .project svg,
      .project span, .work, footer {display: none}
      .identity span {display:flex;align-items:baseline;gap:15px}
      .identity strong {font-size:25px}
      .identity small {font-size:20px}
      .intro {padding: 36px 0 36px}
      .intro h1 {font-size: 68px}
      :lang(es) .intro h1 {font-size: 52px}
      .section-head {margin-bottom:20px}
      .section-head h2 {font-size:21px}
      .project h3 {font-size:22px;margin-top:16px}
    ` })
    await page.evaluate(() => document.fonts.ready)
    const lastRow = await page.locator('.shelf').boundingBox()
    console.log(prefix, lastRow)
    if (!lastRow || lastRow.y + lastRow.height > 610) throw new Error('Review social preview layout')
    await page.screenshot({ path: 'src/' + file + '.png' })
  }
} finally {
  await browser.close()
  preview.close()
}
