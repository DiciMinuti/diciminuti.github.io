import { build } from 'esbuild'
import { createHash } from 'node:crypto'
import { cp, copyFile, mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import { packages } from './paths.mjs'
import { covers } from './covers.mjs'
import { examples } from './demos.mjs'
import { page } from '../src/page.mjs'
import { projects } from '../src/projects.mjs'

for (const project of projects) {
  if (!existsSync(packages[project.id] + '/' + project.file)) {
    throw new Error('Missing source. Run git submodule update --init --recursive before building.')
  }
}

await rm('dist', { recursive: true, force: true })
await mkdir('dist/es', { recursive: true })
await cp('src/films', 'dist/films', { recursive: true })
const fonts = ['@fontsource-variable/dm-sans', '@fontsource/instrument-serif']
const files = [
  ['node_modules/' + fonts[0] + '/files/dm-sans-latin-standard-normal.woff2', 'dm.woff2'],
  ['node_modules/' + fonts[1] + '/files/instrument-serif-latin-400-italic.woff2', 'serif.woff2'],
  ['src/screens/fi3ld.png', 'fi3ld.png'], ['src/screens/rule-one.png', 'rule-one.png'],
  ['src/site.css', 'site.css'], ['src/mark.svg', 'mark.svg'],
]
for (const [src, dest] of files) await copyFile(src, 'dist/' + dest)
const licenses = []
for (const [name, path] of Object.entries(packages)) {
  licenses.push('@fi3ld-org/' + name + '\n' + await readFile(path + '/LICENSE', 'utf8'))
}
for (const name of [...fonts, 'react', 'react-dom']) {
  licenses.push(name + '\n' + await readFile('node_modules/' + name + '/LICENSE', 'utf8'))
}
await writeFile('dist/licenses.txt', licenses.join('\n\n'))
await build({ entryPoints: ['src/site.ts'], outfile: 'dist/site.js', format: 'esm', minify: true, target: 'es2022' })
// Make the HTML request its matching viewer assets after a Pages update.
const version = createHash('sha256')
  .update(await readFile('dist/site.js'))
  .update(await readFile('dist/site.css'))
  .digest('hex').slice(0, 12)
await writeFile('dist/index.html', page('en', version))
await writeFile('dist/es/index.html', page('es', version))
await covers()
await examples()
for (const [image, target] of [['preview', ''], ['preview-es', 'es/']]) {
  const file = 'src/' + image + '.png'
  if (existsSync(file)) await copyFile(file, 'dist/' + target + 'preview.png')
}
console.log('Built five demos, two languages and the portfolio index.')
