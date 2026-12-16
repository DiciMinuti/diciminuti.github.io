import { build } from 'esbuild'
import { copyFile, mkdir, writeFile, readFile } from 'node:fs/promises'
import { modules } from './paths.mjs'

const wrap = content => '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 380">' + content + '</svg>'

// Reuse the public examples’ own botanical print and record artwork.
export async function covers() {
  await mkdir('dist/art', { recursive: true })
  for (const id of ['file-views', 'git', 'split']) {
    await copyFile('src/art/' + id + '.svg', 'dist/art/' + id + '.svg')
  }
  await build({
    entryPoints: ['map/demo/plates.ts', 'map/demo/specimens.ts', 'gestures/demo/art.ts'].map(p => modules + '/' + p),
    platform: 'node', bundle: true, format: 'esm', outdir: '.cache/art', entryNames: '[name]',
  })
  const { plate } = await import('../.cache/art/plates.js')
  const { specimens } = await import('../.cache/art/specimens.js')
  const { tracks } = await import('../.cache/art/art.js')
  const scene = await readFile(modules + '/git/demo/index.html', 'utf8')
  const palette = { sky: '#fbd0ad', sun: '#ff5438', ridge: '#e58267', middle: '#734867', ink: '#292445' }
  const panorama = scene.match(/<svg\s+id="print".*?<\/svg>/s)[0]
    .replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"')
    .replace(/var\(--(\w+)\)/g, (_, key) => palette[key])
  await writeFile('dist/art/panorama.svg', panorama)
  const leaf = plate(specimens[0]).replace('<svg ', '<svg x="8" y="46" width="284" height="284" ')
  await writeFile('dist/art/map.svg', wrap(
    '<rect width="300" height="380" fill="#f4efce"/>' +
    '<g transform="rotate(-9 150 190)">' + leaf + '</g>'
  ))
  const sleeve = tracks.find(t => t.title === 'Soft Focus').art.replace('<svg ', '<svg x="0" y="0" ')
  const grooves = Array.from({ length: 19 }, (_, i) =>
    '<circle r="' + (44 + i * 2.8) + '" fill="none" stroke="#aea8d9" stroke-width=".58" opacity=".35"/>'
  ).join('')
  await writeFile('dist/art/gestures.svg', wrap(
    '<rect width="300" height="380" fill="#c8bdf7"/>' +
    '<g transform="rotate(-10 150 190)">' +
    '<g transform="translate(169 148)"><circle r="100" fill="#1d192b"/>' + grooves +
    '<path d="M0 0-62-78Q-47-92-31-95Z M0 0 53 84Q70 73 79 60Z" fill="#fff" opacity=".13"/>' +
    '<circle r="38" fill="#ffdf73"/><circle r="7" fill="#c8bdf7"/></g>' +
    '<g transform="translate(35 118) scale(.875)"><rect y="4" width="240" height="239" fill="#574998" opacity=".32"/>' +
    sleeve + '</g></g>'
  ))
}
