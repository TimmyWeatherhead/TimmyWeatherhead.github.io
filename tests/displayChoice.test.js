import { test } from 'node:test'
import assert from 'node:assert/strict'
import { displayChoiceFrom, switchTheme } from '../src/domain/displayChoice.js'
import { createBrowserDisplayStore, DISPLAY_STORAGE_KEY } from '../src/infrastructure/browserDisplayStore.js'

const storageWith = (saved) => {
  const kept = new Map(saved === undefined ? [] : [[DISPLAY_STORAGE_KEY, saved]])
  return { getItem: (k) => kept.get(k) ?? null, setItem: (k, v) => kept.set(k, v), kept }
}

test('the page starts dark with a normal text size, as the course site does', () => {
  assert.deepEqual({ ...displayChoiceFrom({}) }, { theme: 'dark', textSize: 'normal' })
  assert.deepEqual({ ...displayChoiceFrom({ theme: 'pink', textSize: 4 }) }, { theme: 'dark', textSize: 'normal' })
})

test('the key is the one of the course site, so the choice is shared', () => {
  assert.equal(DISPLAY_STORAGE_KEY, 'site-cours.affichage')
})

test('the choice made on the course site is found again', () => {
  const store = createBrowserDisplayStore(() => storageWith('{"theme":"light","textSize":"large"}'))
  assert.deepEqual({ ...store.read() }, { theme: 'light', textSize: 'large' })
})

test('switching the theme keeps the text size chosen on the course site', () => {
  const storage = storageWith('{"theme":"light","textSize":"large"}')
  const store = createBrowserDisplayStore(() => storage)
  store.save(switchTheme(store.read()))
  assert.deepEqual(JSON.parse(storage.kept.get(DISPLAY_STORAGE_KEY)), { theme: 'dark', textSize: 'large' })
})

test('a damaged save or a refused storage falls back to the defaults', () => {
  for (const saved of ['{oops', 'null', '3']) {
    assert.equal(createBrowserDisplayStore(() => storageWith(saved)).read().theme, 'dark')
  }
  const refused = createBrowserDisplayStore(() => { throw new Error('SecurityError') })
  assert.equal(refused.read().theme, 'dark')
  assert.doesNotThrow(() => refused.save(displayChoiceFrom({})))
})
