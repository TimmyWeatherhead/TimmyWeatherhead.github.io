/** Reads the industrial projects that the course site publishes. */
import { createIndustrialProject } from '../domain/industrialProject.js'
import { PROJECTS } from '../domain/offlineCopy.js'

const KNOWN_SCHEMA = 1
const PATIENCE_MS = 8000

export async function readSiteCoursProjects(fetcher) {
  const response = await fetcher(PROJECTS, { signal: AbortSignal.timeout(PATIENCE_MS) })
  if (!response.ok) throw new Error(`Projects refused: ${response.status}`)
  const { schemaVersion, projects } = await response.json()
  if (schemaVersion !== KNOWN_SCHEMA) throw new Error(`Unknown projects schema: ${schemaVersion}`)
  return projects.map(createIndustrialProject)
}
