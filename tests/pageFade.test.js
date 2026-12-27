import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { fadeProblems } from '../tools/fades/domain/pageFade.js'

/** A film of evenly lit frames, from the brightness of each. */
const film = (...brightness) => brightness.map((light) => [light, light])

test('a page that fades into the next one has no problem', () => {
  assert.deepEqual(fadeProblems(film(150, 150, 170, 200, 230, 246)), [])
})

test('a flash darker or lighter than both pages is found', () => {
  assert.ok(fadeProblems(film(147, 120, 22, 120, 246)).includes('flash'))
  assert.ok(fadeProblems(film(132, 180, 246, 200, 147)).includes('flash'))
})

test('a page replaced at once is found, even by one as bright', () => {
  assert.deepEqual(fadeProblems(film(147, 147, 199)), ['abrupt'])
  assert.deepEqual(fadeProblems([[0, 200], [200, 0]]), ['abrupt'])
})

test('a film where nothing changes is refused: the page was not left', () => {
  assert.throws(() => fadeProblems(film(147, 147)), /Rien ne change/)
  assert.throws(() => fadeProblems([]), /Rien ne change/)
})

test('the page is published by GitHub Actions only once every check is green', () => {
  const ci = readFileSync('.github/workflows/ci.yml', 'utf8')
  const checks = [...ci.matchAll(/^ {2}(\w+):\n {4}name:/gm)].map(([, job]) => job)
  const [, needs] = ci.match(/^ {2}publish:[\s\S]*?^ {4}needs: \[(.+)\]$/m)
  assert.deepEqual(needs.split(', ').sort(), checks.filter((job) => job !== 'publish').sort())
  assert.ok(checks.length >= 4)
  assert.ok(!ci.includes('continue-on-error'))
})

test('what is published holds every file of the page', async () => {
  const ci = readFileSync('.github/workflows/ci.yml', 'utf8')
  const published = ci.match(/cp -r (.+) site\/$/m)[1].split(' ')
  const { HOME_FILES } = await import('../src/domain/offlineCopy.js')
  for (const address of [...HOME_FILES, '/sw.js', '/robots.txt']) {
    const [top] = (address === '/' ? '/index.html' : address).slice(1).split('/')
    assert.ok(published.includes(top), address)
  }
})
