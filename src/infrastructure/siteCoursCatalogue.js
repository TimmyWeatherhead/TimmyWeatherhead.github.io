/** Reads the subjects, the courses and the school years in the catalogue that the course site builds and serves. */
import { createGrade } from '../domain/grade.js'
import { createSubject } from '../domain/subject.js'

export const CATALOGUE_ADDRESS = '/site-cours/content/catalog.json'
const KNOWN_SCHEMA = 1
const PATIENCE_MS = 8000

/** @returns {Promise<import('../application/openHome.js').HomeCatalogue>} */
export async function readSiteCoursCatalogue(fetcher) {
  const response = await fetcher(CATALOGUE_ADDRESS, { signal: AbortSignal.timeout(PATIENCE_MS) })
  if (!response.ok) throw new Error(`Catalogue refused: ${response.status}`)
  return catalogueFrom(await response.json())
}

/** @returns {import('../application/openHome.js').HomeCatalogue} */
export function catalogueFrom(content) {
  if (content.schemaVersion !== KNOWN_SCHEMA) {
    throw new Error(`Unknown catalogue schema: ${content.schemaVersion}`)
  }
  const { grades, subjects } = usedByHome(content)
  const courses = subjects.flatMap((subject) =>
    subject.chapters.flatMap((chapter) =>
      chapter.courses.map((course) => ({ ...course, subjectId: subject.id })),
    ),
  )
  return {
    edition: JSON.stringify({ schemaVersion: KNOWN_SCHEMA, grades, subjects }),
    subjects: async () =>
      subjects.map(({ id, name }) =>
        createSubject({
          id,
          name,
          courseCount: courses.filter(({ subjectId }) => subjectId === id).length,
        }),
      ),
    courses: async () =>
      courses.map(({ id, title, subjectId }) => Object.freeze({ id, title, subjectId })),
    grades: async () =>
      grades.map(({ id, name }) =>
        createGrade({ id, name, courseCount: courses.filter(({ grade }) => grade === id).length }),
      ),
  }
}

/** The part of the catalogue that the page shows. One built before the years names none. */
function usedByHome({ grades = [], subjects }) {
  return {
    grades: grades.map(({ id, name }) => ({ id, name })),
    subjects: subjects.map(({ id, name, chapters }) => ({
      id,
      name,
      chapters: chapters.map(({ courses }) => ({
        courses: courses.map(({ id, title, grade }) => ({ id, title, grade })),
      })),
    })),
  }
}
