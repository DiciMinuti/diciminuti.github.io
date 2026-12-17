import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { resolve, extname, sep } from 'node:path'
import { pathToFileURL } from 'node:url'

const root = resolve('dist')
const mime = {
  '.mp4': 'video/mp4', '.vtt': 'text/vtt', '.jpg': 'image/jpeg',
  '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.txt': 'text/plain', '.woff2': 'font/woff2',
}
export async function serve(port = 0) {
  const server = createServer(async (req, res) => {
    try {
      const url = new URL(req.url, 'http://127.0.0.1')
      const resource = decodeURIComponent(url.pathname)
      const path = resolve(root, '.' + resource, ...(resource.endsWith('/') ? ['index.html'] : []))
      if (!path.startsWith(root + sep)) throw new Error('Invalid path')
      const body = await readFile(path)
      res.writeHead(200, { 'Content-Type': mime[extname(path)] || 'application/octet-stream' })
      res.end(body)
    } catch { res.writeHead(404).end('Not found') }
  })
  await new Promise((ok, fail) => server.once('error', fail).listen(port, '127.0.0.1', ok))
  return { url: 'http://127.0.0.1:' + server.address().port, close: () => server.close() }
}
if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const app = await serve(Number(process.env.PORT ?? 4190))
  console.log(app.url)
}
