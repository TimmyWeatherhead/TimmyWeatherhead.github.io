/**
 * What a device keeps of the home page, to show it without network, in the
 * installed application for example. The course site keeps its own copies.
 */
const COPY_FAMILY = 'accueil-timmy-hors-ligne-'
export const COPY_NAME = `${COPY_FAMILY}v1`

export const CATALOGUE = '/site-cours/content/catalog.json'
export const PROJECTS = '/site-cours/projets-industriels.json'
/** Read from the course site: the page can do without them. */
export const COURSE_SITE_FILES = Object.freeze([CATALOGUE, PROJECTS])

/** Every file the page needs, kept at the first visit. */
export const HOME_FILES = Object.freeze([
  '/',
  '/favicon.svg',
  '/fonts/inter-latin-wght-normal.woff2',
  '/styles/page.css',
  '/src/application/chooseIndustrialProject.js',
  '/src/application/openHome.js',
  '/src/application/shareSite.js',
  '/src/application/showCoursePlan.js',
  '/src/application/showGrades.js',
  '/src/application/showStartedCourse.js',
  '/src/domain/coursePlan.js',
  '/src/domain/displayChoice.js',
  '/src/domain/grade.js',
  '/src/domain/industrialProject.js',
  '/src/domain/offlineCopy.js',
  '/src/domain/startedCourse.js',
  '/src/domain/subject.js',
  '/src/infrastructure/browserCatalogueStore.js',
  '/src/infrastructure/browserDisplayStore.js',
  '/src/infrastructure/browserGradeStore.js',
  '/src/infrastructure/browserReadingStore.js',
  '/src/infrastructure/browserSharingDevice.js',
  '/src/infrastructure/offlineWorker.js',
  '/src/infrastructure/siteCoursCatalogue.js',
  '/src/infrastructure/siteCoursProjects.js',
  '/src/ui/coursePlanView.js',
  '/src/ui/display.js',
  '/src/ui/gradesView.js',
  '/src/ui/headerMenu.js',
  '/src/ui/industrialProjectView.js',
  '/src/ui/main.js',
  '/src/ui/shareMenu.js',
  '/src/ui/startedCourseView.js',
])

export function isKeptOffline({ method, url }, site) {
  const { origin, pathname } = new URL(url)
  return (
    method === 'GET' &&
    origin === site &&
    (HOME_FILES.includes(pathname) || COURSE_SITE_FILES.includes(pathname))
  )
}

export function isOutdatedCopy(name) {
  return name.startsWith(COPY_FAMILY) && name !== COPY_NAME
}
