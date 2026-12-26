/**
 * A school year the courses are written for, with its number of courses.
 * Value object, like a subject.
 *
 * @typedef {Readonly<{ id: string, name: string, courseCount: number }>} Grade
 *
 * @typedef {{ keep(grade: Grade): void }} GradeStore
 *   Keeps the year chosen, for the course site to start from it.
 */
import { isIdentifier } from './subject.js'

/** @returns {Grade} */
export function createGrade({ id, name, courseCount }) {
  if (!isIdentifier(id)) throw new RangeError(`Not a grade identifier: ${id}`)
  if (typeof name !== 'string' || name.trim() === '') {
    throw new RangeError(`The grade ${id} has no name`)
  }
  if (!Number.isInteger(courseCount) || courseCount < 0) {
    throw new RangeError(`The grade ${id} has no valid number of courses`)
  }
  return Object.freeze({ id, name, courseCount })
}

/** The years worth offering, in their order. @param {readonly Grade[]} grades */
export function gradesWithCourses(grades) {
  return grades.filter((grade) => grade.courseCount > 0)
}
