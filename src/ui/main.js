/** Starts the page: gives the real catalogue and the real views to the use cases. */
import { chooseIndustrialProject } from '../application/chooseIndustrialProject.js'
import { openHome } from '../application/openHome.js'
import { showCoursePlan } from '../application/showCoursePlan.js'
import { showGrades } from '../application/showGrades.js'
import { showStartedCourse } from '../application/showStartedCourse.js'
import { createBrowserCatalogueStore } from '../infrastructure/browserCatalogueStore.js'
import { createBrowserGradeStore } from '../infrastructure/browserGradeStore.js'
import { createBrowserReadingStore } from '../infrastructure/browserReadingStore.js'
import { startOfflineWorker } from '../infrastructure/offlineWorker.js'
import { readSiteCoursCatalogue } from '../infrastructure/siteCoursCatalogue.js'
import { readSiteCoursProjects } from '../infrastructure/siteCoursProjects.js'
import { createCoursePlanView } from './coursePlanView.js'
import { createGradesView } from './gradesView.js'
import { createIndustrialProjectView } from './industrialProjectView.js'
import { closeMoreMenuWhenDone } from './moreMenu.js'
import { createStartedCourseView } from './startedCourseView.js'

const byId = (id) => document.getElementById(id)
closeMoreMenuWhenDone(byId('more'))

const planView = createCoursePlanView({
  list: byId('plan'),
  count: byId('course-count'),
  hint: byId('plan-hint'),
})
const gradesView = createGradesView({ section: byId('grades'), list: byId('grade-list') })
const startedCourseView = createStartedCourseView({
  link: byId('resume'),
  title: byId('resume-title'),
  place: byId('resume-place'),
})
const gradeStore = createBrowserGradeStore(() => localStorage)
const readingStore = createBrowserReadingStore(() => localStorage)

let shown
const resume = () =>
  showStartedCourse({ catalogue: shown, store: readingStore, view: startedCourseView })
// Coming back from a course, the browser may show the page as it was left.
addEventListener('pageshow', ({ persisted }) => persisted && shown && resume())

chooseIndustrialProject({
  projects: () => readSiteCoursProjects((...request) => fetch(...request)),
  view: createIndustrialProjectView({
    choices: byId('project-choices'),
    steps: byId('project-steps'),
    summary: byId('project-summary'),
    count: byId('project-count'),
    scope: byId('project-scope'),
    first: byId('project-first'),
    watch: byId('project-watch'),
    open: byId('project-open'),
  }),
})

await openHome({
  store: createBrowserCatalogueStore(() => localStorage),
  today: () => readSiteCoursCatalogue((...request) => fetch(...request)),
  async show(catalogue) {
    shown = catalogue
    // The line first: the plan then takes the height that is left.
    await resume()
    await showCoursePlan({ catalogue, view: planView })
    await showGrades({ catalogue, store: gradeStore, view: gradesView })
  },
})
await startOfflineWorker()
