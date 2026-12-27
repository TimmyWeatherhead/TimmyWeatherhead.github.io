/**
 * The course the visitor may take up again: the last one opened on the course
 * site and not read to its end. The course site decides it the same way.
 *
 * @typedef {Readonly<{ id: string, title: string, subjectId: string }>} Course
 *
 * @typedef {Readonly<{
 *   courseId: string, percent: number, visitedAt: string,
 *   section: Readonly<{ anchor: string, title: string }> | null,
 * }>} Reading How far an opened and unfinished course was read.
 *
 * @typedef {Readonly<{ course: Course, reading: Reading }>} StartedCourse
 *
 * @typedef {{ unfinished(): Reading[] }} ReadingStore
 */

/**
 * @param {readonly Reading[]} readings
 * @param {readonly Course[]} courses the courses still published
 * @returns {StartedCourse | undefined}
 */
export function courseToResume(readings, courses) {
  const published = new Map(courses.map((course) => [course.id, course]))
  const [reading] = readings
    .filter(({ courseId }) => published.has(courseId))
    .sort((a, b) => (a.visitedAt < b.visitedAt ? 1 : -1))
  return reading && Object.freeze({ course: published.get(reading.courseId), reading })
}
