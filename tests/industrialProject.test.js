import { test } from 'node:test'
import assert from 'node:assert/strict'
import { chooseIndustrialProject } from '../src/application/chooseIndustrialProject.js'
import { createIndustrialProject, projectAddress } from '../src/domain/industrialProject.js'
import { readSiteCoursProjects } from '../src/infrastructure/siteCoursProjects.js'

const phases = [
  { id: 'need', name: 'Besoin', documentCount: 3 },
  { id: 'design', name: 'Conception', documentCount: 12 },
]
const body = {
  schemaVersion: 1,
  projects: [
    { scope: 'Acheter.', phases, decisive: [] },
    { type: 'automation', scope: 'Robots.', watch: 'Le contrat.', phases, decisive: ['Avis du CSE'] },
    { type: 'scrap', scope: 'Démonter.', phases, decisive: [] },
  ],
}
const answering = (content, ok = true) => async () => ({ ok, status: ok ? 200 : 404, json: async () => content })
function screen() {
  const seen = { proposed: [], shown: [] }
  return {
    seen,
    view: {
      propose(projects, choose) {
        seen.proposed = projects.map(({ name }) => name)
        seen.choose = choose
      },
      show: ({ type, documentCount }) => seen.shown.push([type, documentCount]),
    },
  }
}

test('proposes the known projects and shows the first, then the chosen one', async () => {
  const { seen, view } = screen()
  await chooseIndustrialProject({ projects: () => readSiteCoursProjects(answering(body)), view })
  assert.deepEqual(seen.proposed, ['Automatiser un poste', 'Acheter une machine'])
  seen.choose('general')
  assert.deepEqual(seen.shown, [['automation', 15], ['general', 15]])
})

test('leaves the page as written without the projects, or with ones it cannot read', async () => {
  for (const fetcher of [answering(body, false), answering({ ...body, schemaVersion: 2 })]) {
    const { seen, view } = screen()
    await chooseIndustrialProject({ projects: () => readSiteCoursProjects(fetcher), view })
    assert.deepEqual(seen, { proposed: [], shown: [] })
  }
})

test('leads to the project, on one of its phases', () => {
  const general = createIndustrialProject(body.projects[0])
  const automation = createIndustrialProject(body.projects[1])
  assert.equal(projectAddress(general), '/site-cours/projet-industriel')
  assert.equal(projectAddress(general, 'need'), '/site-cours/projet-industriel?etape=need')
  assert.equal(projectAddress(automation, 'design'), '/site-cours/projet-industriel?type=automation&etape=design')
})

test('refuses a project without phases', () => {
  assert.throws(() => createIndustrialProject({ type: 'x', phases: [], decisive: [] }))
})
