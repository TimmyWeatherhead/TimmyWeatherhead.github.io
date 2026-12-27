import { test } from 'node:test'
import assert from 'node:assert/strict'
import { showStartedCourse } from '../src/application/showStartedCourse.js'
import {
  createBrowserReadingStore,
  PROGRESS_STORAGE_KEY,
} from '../src/infrastructure/browserReadingStore.js'
import { createSiteCoursCatalogue } from '../src/infrastructure/siteCoursCatalogue.js'

const course = (id) => ({ id, title: `Titre ${id}` })
const body = {
  schemaVersion: 1,
  subjects: [
    { id: 'maths', name: 'Maths', chapters: [{ courses: [course('maths/a'), course('maths/b')] }] },
    { id: 'physique', name: 'Physique', chapters: [{ courses: [course('physique/c')] }] },
  ],
}
const catalogue = createSiteCoursCatalogue(async () => ({ ok: true, status: 200, json: async () => body }))
const reading = (day, more = {}) => ({
  percent: 40, section: null, read: false, visitedAt: `2026-12-${day}T10:00:00.000Z`, ...more,
})
const storeOf = (saved) =>
  createBrowserReadingStore(() => ({
    getItem: (key) => (key === PROGRESS_STORAGE_KEY ? saved : null),
  }))
const kept = (courses) => storeOf(JSON.stringify({ version: 1, courses }))
async function shownWith(store, from = catalogue) {
  let shown = 'untouched'
  const view = { show: (started) => { shown = started }, hide: () => { shown = 'hidden' } }
  await showStartedCourse({ catalogue: from, store, view })
  return shown
}

test('the last course opened and not finished is shown, at the section being read', async () => {
  const section = { anchor: 'formules', title: '2 Les formules' }
  const shown = await shownWith(kept({
    'maths/a': reading(20),
    'physique/c': reading(22, { section, percent: 61.4 }),
    'maths/b': reading(24, { read: true, percent: 100 }),
  }))
  assert.deepEqual(shown.course, { ...course('physique/c'), subjectId: 'physique' })
  assert.deepEqual([shown.reading.percent, shown.reading.section], [61, section])
})

test('a course no longer published is passed over', async () => {
  const shown = await shownWith(kept({ 'maths/a': reading(20), 'maths/retire': reading(25) }))
  assert.equal(shown.course.id, 'maths/a')
})

test('nothing is shown at a first visit, once all is read, or with a damaged or unknown save', async () => {
  for (const saved of [null, '{', '[]', '{"version":2,"courses":{}}', '{"version":1}']) {
    assert.equal(await shownWith(storeOf(saved)), 'hidden', String(saved))
  }
  assert.equal(await shownWith(kept({ 'maths/a': reading(20, { read: true }) })), 'hidden')
  assert.equal(await shownWith(createBrowserReadingStore(() => { throw new Error('refused') })), 'hidden')
})

test('nothing is shown without the catalogue', async () => {
  const failing = { courses: async () => { throw new Error('down') } }
  assert.equal(await shownWith(kept({ 'maths/a': reading(20) }), failing), 'hidden')
})
