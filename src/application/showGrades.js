/**
 * Shows the school years, each leading to its courses. Without the catalogue,
 * or with one that names no year, nothing is shown.
 *
 * @typedef {import('../domain/grade.js').Grade} Grade
 * @typedef {{ grades(): Promise<Grade[]> }} GradeCatalogue
 * @typedef {{ show(grades: Grade[], choose: (grade: Grade) => void): void }} GradesView
 */
import { gradesWithCourses } from '../domain/grade.js'

/**
 * @param {{ catalogue: GradeCatalogue, store: import('../domain/grade.js').GradeStore, view: GradesView }} ports
 * @returns {Promise<boolean>} whether the years are shown
 */
export async function showGrades({ catalogue, store, view }) {
  let grades
  try {
    grades = gradesWithCourses(await catalogue.grades())
  } catch {
    return false
  }
  if (grades.length === 0) return false
  view.show(grades, (grade) => store.keep(grade))
  return true
}
