/** Serves the page at / and the data kept for the check at the addresses of the course site. */
import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { extname, normalize } from 'node:path'
import { CATALOGUE_ADDRESS } from '../../../src/infrastructure/siteCoursCatalogue.js'
import { PROJECTS } from '../../../src/domain/offlineCopy.js'

const ROOT = new URL('../../../', import.meta.url)
const DATA = {
  '/site-cours/': 'tools/fades/data/course-site.html',
  [CATALOGUE_ADDRESS]: 'tools/screens/data/catalog.json',
  [PROJECTS]: 'tools/screens/data/projets-industriels.json',
}
const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
}

/** @returns {Promise<{ address: string, close: () => void }>} */
export async function serveHome() {
  const server = createServer(async (request, response) => {
    const { pathname } = new URL(request.url, 'http://localhost')
    const path = normalize(pathname).replaceAll('\\', '/')
    const file = DATA[path] ?? (path === '/' ? 'index.html' : path.slice(1))
    try {
      const body = await readFile(new URL(file, ROOT))
      response.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream' })
      response.end(body)
    } catch {
      response.writeHead(404).end()
    }
  })
  await new Promise((ready) => server.listen(0, '127.0.0.1', ready))
  return { address: `http://127.0.0.1:${server.address().port}/`, close: () => server.close() }
}
