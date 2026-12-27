/** Writes the course to take up again in the line under the plan. */
const COURSE_ADDRESS = '/site-cours/cours/'

/** @returns {import('../application/showStartedCourse.js').StartedCourseView} */
export function createStartedCourseView({ link, title, place }) {
  return {
    show({ course, reading }) {
      const { section, percent } = reading
      link.href = COURSE_ADDRESS + course.id + (section ? `#${section.anchor}` : '')
      link.dataset.subject = course.subjectId
      title.textContent = course.title
      place.textContent = `${section ? `${section.title}, ` : ''}lu à ${percent} %`
      link.hidden = false
    },
    hide() {
      link.hidden = true
    },
  }
}
