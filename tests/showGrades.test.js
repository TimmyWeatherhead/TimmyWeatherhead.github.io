import { test } from 'node:test'
import assert from 'node:assert/strict'
import { showGrades } from '../src/application/showGrades.js'
import { createGrade } from '../src/domain/grade.js'
import { createBrowserGradeStore, GRADE_STORAGE_KEY } from '../src/infrastructure/browserGradeStore.js'
import { createSiteCoursCatalogue } from '../src/infrastructure/siteCoursCatalogue.js'

const body = {
  schemaVersion: 1,
  grades: [{ id: '3eme', name: '3ème' }, { id: 'terminale', name: 'Terminale' }, { id: 'bac-1', name: 'BAC+1' }],
  subjects: [
    { id: 'a', name: 'A', chapters: [{ courses: [{ grade: 'bac-1' }, { grade: 'terminale' }] }] },
    { id: 'b', name: 'B', chapters: [{ courses: [{ grade: 'bac-1' }, { grade: null }] }] },
  ],
}
const catalogueOf = (content) =>
  createSiteCoursCatalogue(async () => ({ ok: true, status: 200, json: async () => content }))
const nothing = { show: () => assert.fail('nothing to show') }
const store = { keep: () => {} }

test('the years that have courses are shown in order, with their number', async () => {
  let shown
  const view = { show: (grades) => { shown = grades } }
  assert.equal(await showGrades({ catalogue: catalogueOf(body), store, view }), true)
  assert.deepEqual(shown.map((g) => [g.name, g.courseCount]), [['Terminale', 1], ['BAC+1', 2]])
})

test('without a catalogue, or with one older than the years, nothing is shown', async () => {
  const { grades, ...older } = body
  const failing = { grades: async () => { throw new Error('down') } }
  assert.equal(await showGrades({ catalogue: catalogueOf(older), store, view: nothing }), false)
  assert.equal(await showGrades({ catalogue: failing, store, view: nothing }), false)
})

test('the year chosen is kept for the course site', async () => {
  const kept = new Map()
  const view = { show: (grades, choose) => choose(grades[0]) }
  const browserStore = createBrowserGradeStore(() => ({ setItem: (key, value) => kept.set(key, value) }))
  await showGrades({ catalogue: catalogueOf(body), store: browserStore, view })
  assert.equal(kept.get(GRADE_STORAGE_KEY), 'terminale')
  const refused = createBrowserGradeStore(() => { throw new Error('refused') })
  assert.doesNotThrow(() => refused.keep(createGrade({ id: 'bac-1', name: 'BAC+1', courseCount: 1 })))
})

test('the subjects and the years are read with one request', async () => {
  let requests = 0
  const catalogue = createSiteCoursCatalogue(async () => {
    requests += 1
    return { ok: true, status: 200, json: async () => body }
  })
  await Promise.all([catalogue.subjects(), catalogue.grades()])
  assert.equal(requests, 1)
})

test('a grade refuses an identifier that could lead out of the course site', () => {
  for (const id of ['', '../x', 'BAC+1']) {
    assert.throws(() => createGrade({ id, name: 'X', courseCount: 1 }), RangeError)
  }
})
