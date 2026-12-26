/** Keeps the school year chosen under the key of the course site, served from the same address. */
export const GRADE_STORAGE_KEY = 'site-cours.classe'

/**
 * @param {() => Pick<Storage, 'setItem'>} openStorage may throw when the browser refuses
 * @returns {import('../domain/grade.js').GradeStore}
 */
export function createBrowserGradeStore(openStorage) {
  return {
    keep(grade) {
      try {
        openStorage().setItem(GRADE_STORAGE_KEY, grade.id)
      } catch {
        // Storage refused: the link still leads to the courses of the year.
      }
    },
  }
}
