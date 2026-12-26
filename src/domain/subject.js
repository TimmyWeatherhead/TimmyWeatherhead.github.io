/**
 * A subject of the course site, with the number of courses it holds.
 * Value object: two subjects with the same content are the same subject.
 *
 * @typedef {Readonly<{ id: string, name: string, courseCount: number }>} Subject
 */

/** Plain words joined by hyphens: the identifier becomes part of an address. */
const IDENTIFIER = /^[a-z0-9]+(-[a-z0-9]+)*$/

export function isIdentifier(id) {
  return typeof id === 'string' && IDENTIFIER.test(id)
}

/** @returns {Subject} */
export function createSubject({ id, name, courseCount }) {
  if (!isIdentifier(id)) {
    throw new RangeError(`Not a subject identifier: ${id}`)
  }
  if (typeof name !== 'string' || name.trim() === '') {
    throw new RangeError(`The subject ${id} has no name`)
  }
  if (!Number.isInteger(courseCount) || courseCount < 0) {
    throw new RangeError(`The subject ${id} has no valid number of courses`)
  }
  return Object.freeze({ id, name, courseCount })
}

/** @param {readonly Subject[]} subjects */
export function totalCourses(subjects) {
  return subjects.reduce((total, subject) => total + subject.courseCount, 0)
}
