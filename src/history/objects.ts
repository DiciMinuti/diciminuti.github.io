// A deliberately narrow adapter for the fixed, regular UTF-8 files in these
// examples. Compute identifiers for an in-memory revision, without a remote,
// a filesystem or credentials. Tests compare all sample IDs with native Git.
export type FileText = { id: string; text: string }
type Entry = { key: string; bytes: Promise<Uint8Array> }
const encode = (s: string) => new TextEncoder().encode(s)

function join(parts: Uint8Array[]) {
  const result = new Uint8Array(parts.reduce((n, p) => n + p.length, 0))
  let offset = 0
  for (const part of parts) {
    result.set(part, offset)
    offset += part.length
  }
  return result
}

async function objectId(kind: 'blob' | 'tree' | 'commit', data: Uint8Array) {
  const raw = join([encode(kind + ' ' + data.length + '\0'), data])
  return new Uint8Array(await crypto.subtle.digest('SHA-1', raw))
}

// The shipped sample paths are ASCII. A tree sorts as if it ended in '/'.
function tree(files: FileText[]): Promise<Uint8Array> {
  const folders = new Map<string, FileText[]>()
  const entries: Entry[] = []
  for (const { id, text } of files) {
    const slash = id.indexOf('/')
    if (slash < 0) {
      entries.push({
        key: id,
        bytes: objectId('blob', encode(text)).then(hash => join([encode('100644 ' + id + '\0'), hash])),
      })
    } else {
      const name = id.slice(0, slash)
      if (!folders.has(name)) folders.set(name, [])
      folders.get(name)!.push({ id: id.slice(slash + 1), text })
    }
  }
  for (const [name, children] of folders) {
    entries.push({
      key: name + '/',
      bytes: tree(children).then(hash => join([encode('40000 ' + name + '\0'), hash])),
    })
  }
  entries.sort((a, b) => a.key < b.key ? -1 : a.key > b.key ? 1 : 0)
  return Promise.all(entries.map(e => e.bytes)).then(parts => objectId('tree', join(parts)))
}

const hex = (bytes: Uint8Array) => Array.from(bytes, b => b.toString(16).padStart(2, '0')).join('')

export async function revisionId(files: FileText[], parent: string | null, message: string,
  author: string, timestamp: number) {
  const person = author + ' ' + timestamp + ' +0000'
  const headers = ['tree ' + hex(await tree(files))]
  if (parent) headers.push('parent ' + parent)
  headers.push('author ' + person, 'committer ' + person, '', message)
  return hex(await objectId('commit', encode(headers.join('\n'))))
}
