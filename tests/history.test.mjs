import { test } from 'node:test'
import assert from 'node:assert/strict'
import { build } from 'esbuild'
import { snapshots } from '../scripts/seeds.mjs'

await build({
  entryPoints: ['src/history/objects.ts', 'src/history/book.ts', 'src/history/palette.ts'],
  outdir: '.cache/test', bundle: true, format: 'esm', platform: 'node', outExtension: { '.js': '.mjs' },
})
const { book, palette } = await snapshots()
const { revisionId } = await import('../.cache/test/objects.mjs')
const { bookSession, author: editor } = await import('../.cache/test/book.mjs')
const { paletteSession, swatches, author: studio } = await import('../.cache/test/palette.mjs')

test('identifiers agree with native Git for nested files and both sides of a branch', async () => {
  const { subject, timestamp } = book.history[0]
  assert.equal(await revisionId(book.files, null, subject, editor, timestamp), book.base)
  for (const r of palette.revisions) {
    assert.equal(await revisionId(swatches(r.colors), r.parents[0], r.subject, studio, r.timestamp), r.oid)
  }
})

test('one edit produces one snapshot and leaves the prior text intact', async () => {
  const api = bookSession(book)
  const file = book.files[0]
  const update = { body: JSON.stringify({ base: book.base, files: [{ ...file, text: 'Mañana' }], message: 'Un día' }) }
  const next = await api('/api/commit', update)
  assert.equal((await api('/api/snapshot/' + next.base))[0].text, 'Mañana')
  assert.equal((await api('/api/snapshot/' + book.base))[0].text, file.text)
  await assert.rejects(api('/api/commit', update), /changed/)
})

test('edits on a new branch leave main and the starting point untouched', async () => {
  const history = structuredClone(palette)
  const api = paletteSession(history)
  const base = history.revisions[3].oid
  const fork = { body: JSON.stringify({ base, branch: 'sun' }) }
  await api('/api/branch', fork)
  await assert.rejects(api('/api/branch', fork), /already exists/)
  const colors = ['#abcdef', ...history.revisions[3].colors.slice(1)]
  const update = { body: JSON.stringify({ base, branch: 'sun', message: 'Lighten the sky', colors }) }
  const data = await api('/api/save', update)
  assert.deepEqual(data.branches.slice(0, 2), palette.branches)
  assert.equal(data.revisions[0].parents[0], base)
  const { content } = await api('/api/files/' + data.revisions[0].oid + '/palette.json')
  assert.deepEqual(JSON.parse(content), colors)
  await assert.rejects(api('/api/save', update), /branch/)
})
