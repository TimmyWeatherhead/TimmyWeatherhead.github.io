/** Starts the page: gives the real catalogue and the real view to the use case. */
import { showCoursePlan } from '../application/showCoursePlan.js'
import { showGrades } from '../application/showGrades.js'
import { showStartedCourse } from '../application/showStartedCourse.js'
import { createBrowserGradeStore } from '../infrastructure/browserGradeStore.js'
import { createBrowserReadingStore } from '../infrastructure/browserReadingStore.js'
import { startOfflineWorker } from '../infrastructure/offlineWorker.js'
import { createSiteCoursCatalogue } from '../infrastructure/siteCoursCatalogue.js'
import { createCoursePlanView } from './coursePlanView.js'
import { createGradesView } from './gradesView.js'
import { createStartedCourseView } from './startedCourseView.js'

const catalogue = createSiteCoursCatalogue((...request) => fetch(...request))

const resume = () =>
  showStartedCourse({
    catalogue,
    store: createBrowserReadingStore(() => localStorage),
    view: createStartedCourseView({
      link: document.getElementById('resume'),
      title: document.getElementById('resume-title'),
      place: document.getElementById('resume-place'),
    }),
  })
// Coming back from a course, the browser may show the page as it was left.
addEventListener('pageshow', ({ persisted }) => persisted && resume())

// The line first: the plan then takes the height that is left.
await resume()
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
