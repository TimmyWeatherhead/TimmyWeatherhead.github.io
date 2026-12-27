import { test } from 'node:test'
import assert from 'node:assert/strict'
import { openHome } from '../src/application/openHome.js'
import {
  CATALOGUE_STORAGE_KEY,
  createBrowserCatalogueStore,
} from '../src/infrastructure/browserCatalogueStore.js'
import { catalogueFrom } from '../src/infrastructure/siteCoursCatalogue.js'

const bodyWith = (...ids) => ({
  schemaVersion: 1,
  generatedAt: 'whenever',
  grades: [{ id: '3eme', name: '3ème', order: 1 }],
  subjects: [
    { id: 'a', name: 'A', chapters: [{ title: 'x', courses: ids.map((id) => ({ id, title: id, grade: '3eme', summary: 'long' })) }] },
  ],
})
function browser(kept) {
  const saved = new Map(kept ? [[CATALOGUE_STORAGE_KEY, kept]] : [])
  return {
    saved,
    store: createBrowserCatalogueStore(() => ({
      getItem: (key) => saved.get(key) ?? null,
      setItem: (key, value) => saved.set(key, value),
    })),
  }
}
async function countsShown(store, today) {
  const counts = []
  await openHome({
    store,
    today,
    show: async (catalogue) => { counts.push((await catalogue.subjects())[0].courseCount) },
  })
  return counts
}

test('the first visit waits for the catalogue and keeps only what the page uses', async () => {
  const { store, saved } = browser()
  assert.deepEqual(await countsShown(store, async () => catalogueFrom(bodyWith('a/1'))), [1])
  assert.doesNotMatch(saved.get(CATALOGUE_STORAGE_KEY), /summary|whenever/)
  assert.equal(store.last().edition, catalogueFrom(bodyWith('a/1')).edition)
})

test('the next visits open with the kept catalogue, drawn again only when it changed', async () => {
  const { edition } = catalogueFrom(bodyWith('a/1'))
  const same = await countsShown(browser(edition).store, async () => catalogueFrom(bodyWith('a/1')))
  assert.deepEqual(same, [1])
  const { store } = browser(edition)
  assert.deepEqual(await countsShown(store, async () => catalogueFrom(bodyWith('a/1', 'a/2'))), [1, 2])
  assert.deepEqual(await countsShown(store, async () => { throw new Error('down') }), [2])
})

test('a refused or damaged storage leaves the page waiting for the catalogue', async () => {
  const today = async () => catalogueFrom(bodyWith('a/1'))
  const refused = createBrowserCatalogueStore(() => { throw new Error('refused') })
  assert.deepEqual(await countsShown(refused, today), [1])
  for (const kept of ['{', '{"schemaVersion":9}', '{"schemaVersion":1}']) {
    assert.deepEqual(await countsShown(browser(kept).store, today), [1], kept)
  }
  assert.deepEqual(await countsShown(refused, async () => { throw new Error('down') }), [])
})
