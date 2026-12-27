/**
 * An industrial project as the home page presents it: its phases in order,
 * each with its number of documents, and the documents to care for first.
 */
const PROJECT_ADDRESS = '/site-cours/projet-industriel'

/** The projects proposed first, in the words of the people who run them; `general` is a purchase. */
export const PROPOSED_PROJECTS = Object.freeze([
  { type: 'automation', name: 'Automatiser un poste' },
  { type: 'general', name: 'Acheter une machine' },
  { type: 'retrofit', name: 'Moderniser une machine' },
  { type: 'relayout', name: 'Déplacer un atelier' },
  { type: 'new-product', name: 'Lancer un produit' },
  { type: 'compliance', name: 'Mettre en conformité' },
  { type: 'cost-saving', name: 'Réduire les coûts' },
  { type: 'shutdown', name: 'Préparer un grand arrêt' },
])

export function createIndustrialProject({ type = 'general', scope, watch, phases, decisive }) {
  if (!phases?.length) throw new Error(`Project without phases: ${type}`)
  return Object.freeze({
    type,
    scope,
    watch,
    phases: phases.map((phase) => Object.freeze({ ...phase })),
    decisive: Object.freeze([...decisive]),
    documentCount: phases.reduce((total, { documentCount }) => total + documentCount, 0),
  })
}

/** The page of the project on the course site, open on one of its phases if one is given. */
export function projectAddress({ type }, phaseId) {
  const choices = new URLSearchParams()
  if (type !== 'general') choices.set('type', type)
  if (phaseId) choices.set('etape', phaseId)
  return choices.size > 0 ? `${PROJECT_ADDRESS}?${choices}` : PROJECT_ADDRESS
}
