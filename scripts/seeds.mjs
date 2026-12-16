// Populate both browser examples from their own public Node demos. The
// native Git repositories exist only during the build and are then removed.
import { build } from 'esbuild'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { packages, alias } from './paths.mjs'

async function readDemo(name, entry, ...endpoints) {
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
    const data = []
    for (const endpoint of endpoints) {
      const response = await fetch(server.url + endpoint)
      if (!response.ok) throw new Error('Failed to generate ' + name)
      data.push(await response.json())
    }
    return data
  } finally {
    await server.close()
  }
}

export async function snapshots() {
  const [[main, draft], [palette]] = await Promise.all([
    readDemo('file-views', 'server.ts', '/api/project', '/api/project?branch=draft'),
    readDemo('git', 'server.mjs', '/api/history'),
  ])
  if (main.files.length !== 6 || main.history.length !== 1 || palette.revisions.length !== 5 ||
      draft.history.length !== 2 || draft.history[1].oid !== main.base || draft.branch !== 'draft') {
    throw new Error('Check the sample data before updating the demos.')
  }
  return { book: { main, draft }, palette }
}
