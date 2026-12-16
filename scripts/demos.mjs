import { build } from 'esbuild'
import { readFile, mkdir, writeFile, copyFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { alias, packages } from './paths.mjs'
import { snapshots } from './seeds.mjs'

const entries = {
  'file-views': 'main.tsx', split: 'main.tsx', map: 'app.ts', gestures: 'main.ts', git: 'studio.js',
}

function updated(text, old, next) {
  if (!text.includes(old)) throw new Error('Review the upstream demo adaptation for ' + old)
  return text.replace(old, next)
}

// Use the public UIs as-is. The two localhost demos get a module-scoped
// adapter in the bundle, with the lifetime of the browser session made clear.
async function adapter(name, data) {
  const branch = name === 'git' ? 'palette' : 'book'
  const file = resolve('.cache', branch + '-session.ts')
  await writeFile(file, [
    "import { respond } from '../src/history/respond'",
    "import { " + branch + "Session } from '../src/history/" + branch + "'",
    'export const fetch = respond(' + branch + 'Session(' + JSON.stringify(data) + '))',
  ].join('\n'))
  return [file]
}

export async function examples() {
  const { book, palette } = await snapshots()
  for (const [name, entry] of Object.entries(entries)) {
    const dir = resolve(packages[name], 'demo')
    const out = resolve('dist', 'try', name)
    await mkdir(out, { recursive: true })
    let html = await readFile(resolve(name === 'split' ? packages[name] : dir, 'index.html'), 'utf8')
    html = html.replace(/<script type="importmap">.*?<\/script>/s, '')
      .replace(/<link rel="stylesheet".*?>/, '')
      .replace(/<script type="module" src="[^"]+"><\/script>/, '')
      .replace('</head>', '<link rel="stylesheet" href="./app.css"><script type="module" src="./app.js"></script></head>')
    if (name === 'git') html = updated(html, 'Local Git repository · Temporary session', 'Browser session · Resets on reload')
    if (!entry.endsWith('tsx')) await copyFile(resolve(dir, 'style.css'), resolve(out, 'app.css'))
    await writeFile(resolve(out, 'index.html'), html)
    await build({
      bundle: true, minify: true, target: 'es2022', format: 'esm', jsx: 'automatic', alias,
      entryPoints: [resolve(dir, entry)], outfile: resolve(out, 'app.js'), legalComments: 'eof',
      define: { 'process.env.NODE_ENV': '"production"' },
      inject: ['file-views', 'git'].includes(name) ? await adapter(name, name === 'git' ? palette : book) : [],
      plugins: [{
        name: 'public-examples',
        setup(ctx) {
          ctx.onResolve({ filter: /^\.\.\/dist\/index\.js$/ }, () => ({ path: resolve(packages[name], 'src/index.ts') }))
          ctx.onLoad({ filter: /\/Dialogs\.tsx$/ }, async ({ path }) => {
            const contents = updated(await readFile(path, 'utf8'),
              'Saved in a temporary Git repository until you stop the demo server.',
              'Saved in this tab only. Reloading the page clears your edits and history.')
            return { contents, loader: 'tsx' }
          })
        },
      }],
    })
  }
}
