/** Reads the subjects in the catalogue that the course site builds and serves. */
import { createSubject } from '../domain/subject.js'

export const CATALOGUE_ADDRESS = '/site-cours/content/catalog.json'
const KNOWN_SCHEMA = 1
const PATIENCE_MS = 8000

/** @returns {import('../application/showCoursePlan.js').CourseCatalogue} */
export function createSiteCoursCatalogue(fetcher) {
  return {
    async subjects() {
      const response = await fetcher(CATALOGUE_ADDRESS, { signal: AbortSignal.timeout(PATIENCE_MS) })
      if (!response.ok) throw new Error(`Catalogue refused: ${response.status}`)
      const catalogue = await response.json()
      if (catalogue.schemaVersion !== KNOWN_SCHEMA) {
        throw new Error(`Unknown catalogue schema: ${catalogue.schemaVersion}`)
      }
      return catalogue.subjects.map(({ id, name, chapters }) =>
        createSubject({
          id,
          name,
          courseCount: chapters.reduce((count, chapter) => count + chapter.courses.length, 0),
        }),
      )
    },
  }
}
