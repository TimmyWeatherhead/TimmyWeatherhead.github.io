/**
 * Shows the plan of the courses with today's numbers. Without the catalogue,
 * nothing is shown: the page keeps the plain links written in its HTML.
 *
 * @typedef {import('../domain/subject.js').Subject} Subject
 * @typedef {import('../domain/coursePlan.js').Cell} Cell
 * @typedef {{ subjects(): Promise<Subject[]> }} CourseCatalogue
 * @typedef {{ show(plan: { total: number, desktop: Cell[], phone: Cell[] }): void }} CoursePlanView
 */
import { DESKTOP_FRAME, PHONE_FRAME, drawCoursePlan } from '../domain/coursePlan.js'
import { totalCourses } from '../domain/subject.js'

/**
 * @param {{ catalogue: CourseCatalogue, view: CoursePlanView }} ports
 * @returns {Promise<boolean>} whether the plan is shown
 */
export async function showCoursePlan({ catalogue, view }) {
  let subjects
  try {
    subjects = await catalogue.subjects()
  } catch {
    return false
  }
  const total = totalCourses(subjects)
  if (total === 0) return false
  view.show({
    total,
    desktop: drawCoursePlan(subjects, DESKTOP_FRAME),
    phone: drawCoursePlan(subjects, PHONE_FRAME),
  })
  return true
}
