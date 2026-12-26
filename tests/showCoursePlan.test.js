import { test } from 'node:test'
import assert from 'node:assert/strict'
import { showCoursePlan } from '../src/application/showCoursePlan.js'
import { createSubject } from '../src/domain/subject.js'
import { createSiteCoursCatalogue } from '../src/infrastructure/siteCoursCatalogue.js'

const answer = (body, ok = true) => async () => ({ ok, status: ok ? 200 : 503, json: async () => body })
const catalogueBody = {
  schemaVersion: 1,
  subjects: [
    { id: 'physique', name: 'Physique', chapters: [{ courses: [{}, {}] }, { courses: [{}] }] },
    { id: 'lycee', name: 'Lycée', chapters: [{ courses: [{}] }] },
  ],
}

test('the catalogue of the course site gives the subjects and their counts', async () => {
  const subjects = await createSiteCoursCatalogue(answer(catalogueBody)).subjects()
  assert.deepEqual(subjects.map((s) => [s.id, s.courseCount]), [['physique', 3], ['lycee', 1]])
})

test('a refused, unknown or damaged catalogue is an error, never a wrong number', async () => {
  for (const fetcher of [
    answer({}, false), answer({}), answer({ ...catalogueBody, schemaVersion: 2 }),
    answer({ schemaVersion: 1, subjects: [{ id: 'a', name: 'A' }] }),
    async () => { throw new TypeError('network') },
  ]) {
    await assert.rejects(createSiteCoursCatalogue(fetcher).subjects())
  }
})

test('the plan is shown with the total and both frames', async () => {
  const shown = []
  const catalogue = { subjects: async () => [createSubject({ id: 'a', name: 'A', courseCount: 4 })] }
  assert.equal(await showCoursePlan({ catalogue, view: { show: (p) => shown.push(p) } }), true)
  assert.equal(shown[0].total, 4)
  assert.equal(shown[0].desktop.length, 1)
  assert.equal(shown[0].phone.length, 1)
})

test('without a catalogue the page keeps its plain list of links', async () => {
  const view = { show: () => assert.fail('nothing to show') }
  const failing = { subjects: async () => { throw new Error('down') } }
  assert.equal(await showCoursePlan({ catalogue: failing, view }), false)
  assert.equal(await showCoursePlan({ catalogue: { subjects: async () => [] }, view }), false)
})
