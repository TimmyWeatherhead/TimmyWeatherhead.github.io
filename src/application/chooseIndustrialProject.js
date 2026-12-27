/**
 * Lets the visitor pick their project and see its phases at once. Without the
 * projects, the page keeps the phases written in its HTML.
 *
 * @typedef {ReturnType<typeof import('../domain/industrialProject.js').createIndustrialProject>} IndustrialProject
 * @typedef {{
 *   propose(projects: { type: string, name: string }[], choose: (type: string) => void): void,
 *   show(project: IndustrialProject): void,
 * }} IndustrialProjectView
 */
import { PROPOSED_PROJECTS } from '../domain/industrialProject.js'

/** @param {{ projects: () => Promise<IndustrialProject[]>, view: IndustrialProjectView }} ports */
export async function chooseIndustrialProject({ projects, view }) {
  let known
  try {
    known = new Map((await projects()).map((project) => [project.type, project]))
  } catch {
    return
  }
  const proposed = PROPOSED_PROJECTS.filter(({ type }) => known.has(type))
  if (proposed.length === 0) return
  view.propose(proposed, (type) => view.show(known.get(type)))
  view.show(known.get(proposed[0].type))
}
