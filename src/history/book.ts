import { editorApi, type Branch, type Entry, type Project, type Repository } from '../../examples/demo/repository'
import { type FileText, revisionId } from './objects'

export const author = 'Local editor <demo@example.com>'
export type Book = { main: Project; draft: Project }

type Snapshot = { entry: Entry; files: FileText[]; parent?: string }

// One session per frame. Use the same routes, checks and branch semantics as
// the local editor. Only storage and Git object creation differ in the browser.
export function bookSession({ main, draft }: Book) {
  const tips = new Map<string, string>()
  const revisions = new Map<string, Snapshot>()
  for (const project of [main, draft]) {
    tips.set(project.branch, project.base)
    revisions.set(project.base, {
      entry: project.history[0], parent: project.history[1]?.oid, files: project.files,
    })
  }
  function history(oid: string) {
    const entries: Entry[] = []
    let current = revisions.get(oid)
    while (current && entries.length < 50) {
      entries.push(current.entry)
      current = current.parent ? revisions.get(current.parent) : undefined
    }
    return entries
  }

  function prune() {
    // Keep the 50 visible revisions of each branch, including shared ancestors.
    const live = new Set<string>()
    for (const oid of tips.values()) for (const entry of history(oid)) live.add(entry.oid)
    for (const oid of revisions.keys()) if (!live.has(oid)) revisions.delete(oid)
  }

  const store: Repository = {
    async branches(): Promise<Branch[]> {
      return Array.from(tips, ([name, oid]) => ({ name, oid })).sort((a, b) => a.name.localeCompare(b.name))
    },
    async history(oid) { return history(oid) },
    async files(oid) {
      const match = revisions.get(oid)
      if (!match) throw new Error('Unknown revision.')
      return match.files
    },
    async fork(name, from) {
      if (tips.has(name)) throw new Error('That branch already exists.')
      tips.set(name, from)
    },
    async commit({ message, branch, base, files }) {
      const previous = await store.files(base)
      const next = previous.map(file => files.find(change => change.id === file.id) ?? file)
      const timestamp = Math.floor(Date.now() / 1000)
      const oid = await revisionId(next, base, message, author, timestamp)
      if (tips.get(branch) !== base) throw new Error('Another tab saved first.')
      revisions.set(oid, { files: next, parent: base, entry: { oid, subject: message, timestamp } })
      tips.set(branch, oid)
      prune()
      return oid
    },
  }
  const api = editorApi(store, new Set(main.files.map(file => file.id)))
  return (url: string, options?: RequestInit) => api(url, options?.body ? JSON.parse(String(options.body)) : undefined)
}
