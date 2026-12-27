/** Reads the subjects, the courses and the school years in the catalogue that the course site builds and serves. */
import { createGrade } from '../domain/grade.js'
import { createSubject } from '../domain/subject.js'

export const CATALOGUE_ADDRESS = '/site-cours/content/catalog.json'
const KNOWN_SCHEMA = 1
const PATIENCE_MS = 8000

/**
 * @returns {import('../application/showCoursePlan.js').CourseCatalogue
 *   & import('../application/showGrades.js').GradeCatalogue
 *   & import('../application/showStartedCourse.js').PublishedCourses}
 */
export function createSiteCoursCatalogue(fetcher) {
  /** The catalogue is asked once, for the subjects and the years. */
  let reading
  const read = () => (reading ??= readCatalogue(fetcher))
  return {
    async subjects() {
      const catalogue = await read()
      return catalogue.subjects.map(({ id, name, chapters }) =>
        createSubject({
          id,
          name,
          courseCount: chapters.reduce((count, chapter) => count + chapter.courses.length, 0),
        }),
      )
    },
    async courses() {
      const { subjects } = await read()
      return subjects.flatMap((subject) =>
        subject.chapters.flatMap((chapter) =>
          chapter.courses.map(({ id, title }) => Object.freeze({ id, title, subjectId: subject.id })),
        ),
      )
    },
    /** A catalogue built before the years names none. */
    async grades() {
      const { grades = [], subjects } = await read()
      const courses = subjects.flatMap(({ chapters }) => chapters.flatMap((chapter) => chapter.courses))
      return grades.map(({ id, name }) =>
        createGrade({ id, name, courseCount: courses.filter(({ grade }) => grade === id).length }),
      )
    },
  }
}

async function readCatalogue(fetcher) {
  const response = await fetcher(CATALOGUE_ADDRESS, { signal: AbortSignal.timeout(PATIENCE_MS) })
  if (!response.ok) throw new Error(`Catalogue refused: ${response.status}`)
  const catalogue = await response.json()
  if (catalogue.schemaVersion !== KNOWN_SCHEMA) {
    throw new Error(`Unknown catalogue schema: ${catalogue.schemaVersion}`)
  }
  return catalogue
}
