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
      .container {width: 85%}
      .masthead {min-height: 65px}
      .identity img, nav, .actions, .section-head span, .project svg,
      .project span, .films, .work, footer {display: none}
      .identity span {display:flex;align-items:baseline;gap:15px}
      .identity strong {font-size:23px}
      .identity small {font-size:18px}
      .intro {padding: 17px 0 20px;grid-template-columns: 1fr 350px}
      .intro h1 {font-size: 50px;max-width:10em}
      :lang(es) .intro h1 {font-size: 44px;max-width:12em}
      .intro p {font-size: 18px;margin-top:9px;max-width:31em}
      .section-head {margin-bottom:14px}
      .section-head h2 {font-size:19px}
      .project h3 {font-size:20px;margin-top:12px}
    ` })
    await page.evaluate(() => document.fonts.ready)
    const lastRow = await page.locator('.shelf').boundingBox()
    console.log(prefix, lastRow)
    if (!lastRow || lastRow.y + lastRow.height > 616) throw new Error('Review social preview layout')
    await page.screenshot({ path: 'src/' + file + '.png' })
  }
} finally {
  await browser.close()
  preview.close()
}
