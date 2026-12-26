import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createSubject, totalCourses } from '../src/domain/subject.js'

test('a subject keeps its identifier, its name and its number of courses', () => {
  const subject = createSubject({ id: 'lycee', name: 'Lycée', courseCount: 95 })
  assert.deepEqual({ ...subject }, { id: 'lycee', name: 'Lycée', courseCount: 95 })
  assert.throws(() => { subject.courseCount = 1 }, TypeError)
})

test('a subject refuses an identifier that could lead out of the course site', () => {
  for (const id of ['', '../x', 'a/b', 'javascript:x', 'Lycée']) {
    assert.throws(() => createSubject({ id, name: 'X', courseCount: 1 }), RangeError)
  }
})

test('a subject refuses an empty name or a count that is not a whole number', () => {
  assert.throws(() => createSubject({ id: 'a', name: ' ', courseCount: 1 }), RangeError)
  for (const courseCount of [-1, 1.5, Number.NaN, '3']) {
    assert.throws(() => createSubject({ id: 'a', name: 'A', courseCount }), RangeError)
  }
})

test('the total adds up the courses of every subject', () => {
  const subjects = [3, 4].map((n) => createSubject({ id: `s${n}`, name: 'S', courseCount: n }))
  assert.equal(totalCourses(subjects), 7)
})
