/** Starts the page: gives the real catalogue and the real view to the use case. */
import { showCoursePlan } from '../application/showCoursePlan.js'
import { startOfflineWorker } from '../infrastructure/offlineWorker.js'
import { createSiteCoursCatalogue } from '../infrastructure/siteCoursCatalogue.js'
import { createCoursePlanView } from './coursePlanView.js'

await showCoursePlan({
  catalogue: createSiteCoursCatalogue((...request) => fetch(...request)),
  view: createCoursePlanView({
    list: document.getElementById('plan'),
    count: document.getElementById('course-count'),
    hint: document.getElementById('plan-hint'),
  }),
})
await startOfflineWorker()
