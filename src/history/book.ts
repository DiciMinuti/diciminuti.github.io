import { type FileText, revisionId } from './objects'
export type Book = {
  files: FileText[]
  history: { oid: string; subject: string; timestamp: number }[]
  base: string
}
export const author = 'Local editor <demo@example.com>'

export function bookSession(initial: Book) {
  let head = initial.base
  const snapshots = new Map([[head, initial.files]])
  return async (url: string, options?: RequestInit) => {
    if (url === '/api/project') return initial
    if (url.startsWith('/api/snapshot/')) {
      const files = snapshots.get(url.slice('/api/snapshot/'.length))
      if (!files) throw new Error('Unknown revision.')
      return files
    }
    if (url !== '/api/commit') throw new Error('Unknown action.')
    const { files, message, base } = JSON.parse(String(options?.body)) as {
      files: FileText[]; message: string; base: string
    }
    const previous = snapshots.get(base)
    if (!previous || head !== base) throw new Error('The saved version has changed.')
    if (!message.trim() || message.length > 100 || /[\0\r\n]/.test(message) ||
        !files.length || files.some(f => f.text.length > 32000 || !previous.some(p => p.id === f.id))) {
      throw new Error('Check the message and keep each file under 32,000 characters.')
    }
    const values = previous.map(file => files.find(f => f.id === file.id) ?? file)
    const subject = message.trim()
    const next = await revisionId(values, base, subject, author, Math.floor(Date.now() / 1000))
    if (head !== base) throw new Error('The saved version has changed.')
    snapshots.set(next, values)
    head = next
    if (snapshots.size > 50) snapshots.delete(snapshots.keys().next().value!)
    return { base: head, subject }
  }
}
