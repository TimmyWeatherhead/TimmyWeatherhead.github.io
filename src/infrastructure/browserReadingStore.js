/** Reads the progress that the course site, served from the same address, keeps in this browser. */
export const PROGRESS_STORAGE_KEY = 'site-cours.progression'
const KNOWN_VERSION = 1

/**
 * @param {() => Pick<Storage, 'getItem'>} openStorage may throw when the browser refuses
 * @returns {import('../domain/startedCourse.js').ReadingStore}
 */
export function createBrowserReadingStore(openStorage) {
  return {
    unfinished() {
      try {
        const saved = JSON.parse(openStorage().getItem(PROGRESS_STORAGE_KEY))
        if (saved?.version !== KNOWN_VERSION) return []
        return Object.entries(saved.courses).flatMap(([courseId, course]) =>
          course?.read === false && typeof course.visitedAt === 'string'
            ? [readingFrom(courseId, course)]
            : [],
        )
      } catch {
        // Storage refused or damaged: the page shows as at a first visit.
        return []
      }
    },
  }
}

function readingFrom(courseId, { percent, section, visitedAt }) {
  const known = typeof section?.anchor === 'string' && typeof section.title === 'string'
  return Object.freeze({
    courseId,
    percent: Number.isFinite(percent) ? Math.round(Math.min(100, Math.max(0, percent))) : 0,
    visitedAt,
    section: known ? Object.freeze({ anchor: section.anchor, title: section.title }) : null,
  })
}
