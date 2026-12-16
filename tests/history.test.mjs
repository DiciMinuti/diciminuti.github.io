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
  const { subject, timestamp } = book.main.history[0]
  assert.equal(await revisionId(book.main.files, null, subject, editor, timestamp), book.main.base)
  const draft = book.draft.history[0]
  assert.equal(await revisionId(book.draft.files, book.main.base, draft.subject, editor, draft.timestamp), book.draft.base)
  for (const r of palette.revisions) {
    assert.equal(await revisionId(swatches(r.colors), r.parents[0], r.subject, studio, r.timestamp), r.oid)
  }
})

test('one edit produces one snapshot and leaves the prior text intact', async () => {
  const api = bookSession(book)
  const file = book.main.files[0]
  const update = { body: JSON.stringify({ branch: 'main', base: book.main.base, files: [{ ...file, text: 'Mañana' }], message: 'Un día' }) }
  const next = await api('/api/commit', update)
  assert.equal((await api('/api/snapshot/' + next.base))[0].text, 'Mañana')
  assert.equal((await api('/api/snapshot/' + book.main.base))[0].text, file.text)
  await assert.rejects(api('/api/commit', update), /saved first/)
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

test('editor forks preserve their own history, including when another branch passes 50 commits', async () => {
  const api = bookSession(book)
  const { base } = book.draft
  const fork = { body: JSON.stringify({ name: 'summer', base, branch: 'draft' }) }
  await api('/api/branch', fork)
  await assert.rejects(api('/api/branch', fork), /already exists/)
  const save = (parent, text) => api('/api/commit', { body: JSON.stringify({
    branch: 'summer', message: 'Save ' + text, base: parent, files: [{ ...book.draft.files[0], text }],
  }) })
  const race = await Promise.allSettled([save(base, 'first'), save(base, 'second')])
  assert.equal(race.filter(result => result.status === 'fulfilled').length, 1)
  let current = (await api('/api/project?branch=summer')).base
  for (let i = 1; i < 52; i++) current = (await save(current, String(i))).base
  const latest = await api('/api/project?branch=summer')
  assert.equal(latest.files[0].text, '51')
  assert.equal(latest.history.length, 50)
  await assert.rejects(api('/api/snapshot/' + current + '?branch=main'), /Unknown revision/)
  assert.deepEqual(await api('/api/snapshot/' + base + '?branch=draft'), book.draft.files)
  assert.deepEqual((await api('/api/project')).files, book.main.files)
  assert.deepEqual((await bookSession(book)('/api/branches')).map(b => b.name), ['draft', 'main'])
})
