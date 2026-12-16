// Populate both browser examples from their own public Node demos. The
// native Git repositories exist only during the build and are then removed.
import { build } from 'esbuild'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { packages, alias } from './paths.mjs'

async function readDemo(name, entry, endpoint) {
  const bundle = resolve('.cache', name + '.mjs')
  await build({
    entryPoints: [resolve(packages[name], 'demo', entry)],
    outfile: bundle, bundle: true, platform: 'node', format: 'esm', alias,
    // Legacy JS entries point to their compiled package. Bundle its pinned source directly.
    plugins: [{
      name: 'local-package',
      setup(ctx) {
        ctx.onResolve({ filter: /^\.\.\/dist\/index\.js$/ }, () => ({ path: resolve(packages[name], 'src/index.ts') }))
      },
    }],
  })
  const { start } = await import(pathToFileURL(bundle))
  const server = await start()
  try {
    const response = await fetch(server.url + endpoint)
    if (!response.ok) throw new Error('Failed to generate ' + name)
    return await response.json()
  } finally {
    await server.close()
  }
}

export async function snapshots() {
  const [book, palette] = await Promise.all([
    readDemo('file-views', 'server.ts', '/api/project'),
    readDemo('git', 'server.mjs', '/api/history'),
  ])
  if (book.files.length !== 6 || book.history.length !== 1 || palette.revisions.length !== 5) {
    throw new Error('Check the sample data before updating the demos.')
  }
  return { book, palette }
}
