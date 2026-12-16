import { revisionId } from './objects'
export type Palette = {
  branches: { name: string; oid: string }[]
  revisions: { oid: string; parents: string[]; subject: string; timestamp: number; colors: string[] }[]
}
export const author = 'Palette Studio <studio@example.com>'

export function swatches(colors: string[]) {
  const values = colors.map((hex, i) => '  --ink-' + (i + 1) + ': ' + hex + ';')
  return [
    { id: 'palette.css', text: [':root {', ...values, '}', ''].join('\n') },
    { id: 'palette.json', text: JSON.stringify(colors, null, 2) + '\n' },
  ]
}

// The public Palette Studio frontend uses these four operations. Only the
// checked-in native Git sample crosses the build boundary. All edits stay here.
export function paletteSession(state: Palette) {
  return async (url: string, options?: RequestInit) => {
    const revisions = state.revisions
    if (url === '/api/history') return state
    const at = /^\/api\/files\/([a-f0-9]{40})\/(palette\.(?:css|json))$/.exec(url)
    if (at) {
      const item = revisions.find(r => r.oid === at[1])
      if (!item) throw new Error('Unknown revision.')
      return { content: swatches(item.colors).find(f => f.id === at[2])!.text }
    }
    const { branch, base, colors, message } = JSON.parse(String(options?.body))
    if (typeof branch !== 'string' || !/^[a-z][a-z0-9-]{0,23}$/.test(branch)) {
      throw new Error('Use a name like evening-sky.')
    }
    if (!revisions.some(r => r.oid === base)) throw new Error('Unknown revision.')
    const head = state.branches.find(b => b.name === branch)
    if (url === '/api/branch') {
      if (head) throw new Error('That branch already exists.')
      if (state.branches.length >= 8) throw new Error('Reload to start a fresh session.')
      state.branches.push({ name: branch, oid: base })
      return state
    }
    if (url !== '/api/save' || !head || head.oid !== base) throw new Error('Choose a branch first.')
    if (!Array.isArray(colors) || colors.length !== 5 || !colors.every(c => /^#[0-9a-f]{6}$/i.test(c)) ||
        typeof message !== 'string' || !message.trim() || message.length > 80 || /[\0\n\r]/.test(message)) {
      throw new Error('Choose five colors and add a short commit message.')
    }
    const timestamp = Math.floor(Date.now() / 1000)
    const subject = message.trim()
    const oid = await revisionId(swatches(colors), base, subject, author, timestamp)
    if (head.oid !== base) throw new Error('That branch just changed.')
    if (!revisions.some(r => r.oid === oid)) revisions.unshift({ oid, timestamp, subject, parents: [base], colors })
    head.oid = oid
    return state
  }
}
