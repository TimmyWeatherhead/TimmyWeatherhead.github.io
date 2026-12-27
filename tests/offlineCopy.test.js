import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { test } from 'node:test'
import {
  COPY_NAME,
  HOME_FILES,
  isKeptOffline,
  isOutdatedCopy,
} from '../src/domain/offlineCopy.js'

const SITE = 'https://exemple.github.io'
const read = (address, method = 'GET') => ({ method, url: `${SITE}${address}` })

test('keeps the home page, its files and the catalogue', () => {
  assert.equal(isKeptOffline(read('/'), SITE), true)
  assert.equal(isKeptOffline(read('/#projets'), SITE), true)
  assert.equal(isKeptOffline(read('/src/ui/main.js'), SITE), true)
  assert.equal(isKeptOffline(read('/site-cours/content/catalog.json'), SITE), true)
  assert.equal(isKeptOffline(read('/site-cours/projets-industriels.json'), SITE), true)
})

test('leaves the course site, other sites and other methods alone', () => {
  assert.equal(isKeptOffline(read('/site-cours/'), SITE), false)
  assert.equal(isKeptOffline(read('/site-cours/matiere/physique'), SITE), false)
  assert.equal(isKeptOffline(read('/', 'POST'), SITE), false)
  assert.equal(isKeptOffline({ method: 'GET', url: 'https://ailleurs.example/' }, SITE), false)
})

test('drops its own old copies, never those of the course site', () => {
  assert.equal(isOutdatedCopy('accueil-timmy-hors-ligne-v0'), true)
  assert.equal(isOutdatedCopy(COPY_NAME), false)
  assert.equal(isOutdatedCopy('site-cours-hors-ligne-v2'), false)
})

test('lists files that exist, with every module and file the page asks for', () => {
  const files = HOME_FILES.filter((address) => address !== '/')
  for (const address of files) assert.ok(existsSync(`.${address}`), address)
  const page = readFileSync('index.html', 'utf8')
  for (const [, address] of page.matchAll(/(?:src|href)="(\/(?:src|styles|fonts|favicon)[^"]*)"/g)) {
    assert.ok(HOME_FILES.includes(address), address)
  }
  for (const module of files.filter((address) => address.endsWith('.js'))) {
    const code = readFileSync(`.${module}`, 'utf8')
    for (const [, path] of code.matchAll(/^import .* from '([^']+)'/gm)) {
      assert.ok(HOME_FILES.includes(new URL(path, SITE + module).pathname), `${module}: ${path}`)
    }
  }
})
