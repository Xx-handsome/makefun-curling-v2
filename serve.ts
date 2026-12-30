import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'

createServer(async (req, res) => {
  const path = req.url?.split('?')[0] || '/'
  const file = path === '/' ? '/index.html' : path
  try {
    if (!/^\/(index\.html|src\/[a-z]+\.js)$/.test(file)) throw Error()
    const bytes = await readFile(join(import.meta.dirname, 'game', file))
    res.setHeader('Content-Type', file.endsWith('.js') ? 'text/javascript' : 'text/html')
    res.end(bytes)
  } catch {
    res.writeHead(404).end()
  }
}).listen(8080, '127.0.0.1')
