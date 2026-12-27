/**
 * Shows the course to take up again. At a first visit, or without the
 * catalogue, nothing is shown.
 *
 * @typedef {import('../domain/startedCourse.js').Course} Course
 * @typedef {import('../domain/startedCourse.js').StartedCourse} StartedCourse
 * @typedef {{ courses(): Promise<Course[]> }} PublishedCourses
 * @typedef {{ show(started: StartedCourse): void, hide(): void }} StartedCourseView
 */
import { courseToResume } from '../domain/startedCourse.js'

/**
 * @param {{ catalogue: PublishedCourses, store: import('../domain/startedCourse.js').ReadingStore, view: StartedCourseView }} ports
 * @returns {Promise<boolean>} whether a course is shown
 */
export async function showStartedCourse({ catalogue, store, view }) {
  const readings = store.unfinished()
  let started
  try {
    started = readings.length > 0 ? courseToResume(readings, await catalogue.courses()) : undefined
  } catch {
    started = undefined
  }
  if (started) view.show(started)
  else view.hide()
  return started !== undefined
}
