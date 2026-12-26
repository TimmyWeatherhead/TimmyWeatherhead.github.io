/** Starts the page: gives the real catalogue and the real view to the use case. */
import { showCoursePlan } from '../application/showCoursePlan.js'
import { showGrades } from '../application/showGrades.js'
import { createBrowserGradeStore } from '../infrastructure/browserGradeStore.js'
import { startOfflineWorker } from '../infrastructure/offlineWorker.js'
import { createSiteCoursCatalogue } from '../infrastructure/siteCoursCatalogue.js'
import { createCoursePlanView } from './coursePlanView.js'
import { createGradesView } from './gradesView.js'

const catalogue = createSiteCoursCatalogue((...request) => fetch(...request))

await showCoursePlan({
  catalogue,
  view: createCoursePlanView({
    list: document.getElementById('plan'),
    count: document.getElementById('course-count'),
    hint: document.getElementById('plan-hint'),
  }),
})
await showGrades({
  catalogue,
  store: createBrowserGradeStore(() => localStorage),
  view: createGradesView({
    section: document.getElementById('grades'),
    list: document.getElementById('grade-list'),
  }),
})
await startOfflineWorker()
