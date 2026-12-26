/**
 * Shows the plan of the courses with today's numbers. Without the catalogue,
 * nothing is shown: the page keeps the plain links written in its HTML.
 *
 * @typedef {import('../domain/subject.js').Subject} Subject
 * @typedef {import('../domain/coursePlan.js').Cell} Cell
 * @typedef {import('../domain/coursePlan.js').Frame} Frame
 * @typedef {{ subjects(): Promise<Subject[]> }} CourseCatalogue
 * @typedef {{ total: number, drawIn(frame: Frame): Cell[] }} CoursePlan
 * @typedef {{ show(plan: CoursePlan): void }} CoursePlanView
 */
import { drawCoursePlan } from '../domain/coursePlan.js'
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
    drawIn: (frame) => drawCoursePlan(subjects, frame),
  })
  return true
}
