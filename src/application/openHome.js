/**
 * Opens the page with the catalogue kept from the last visit, at once, then
 * shows today's catalogue when it brings something new. Without either, the
 * page keeps the plain links written in its HTML.
 *
 * @typedef {import('./showCoursePlan.js').CourseCatalogue
 *   & import('./showGrades.js').GradeCatalogue
 *   & import('./showStartedCourse.js').PublishedCourses
 *   & { edition: string }} HomeCatalogue two catalogues of one edition show the same page
 * @typedef {{ last(): HomeCatalogue | undefined, keep(catalogue: HomeCatalogue): void }} CatalogueStore
 */

/**
 * @param {{
 *   store: CatalogueStore,
 *   today: () => Promise<HomeCatalogue>,
 *   show: (catalogue: HomeCatalogue) => Promise<void>,
 * }} ports
 */
export async function openHome({ store, today, show }) {
  const last = store.last()
  if (last) await show(last)
  let catalogue
  try {
    catalogue = await today()
  } catch {
    return
  }
  if (catalogue.edition === last?.edition) return
  store.keep(catalogue)
  await show(catalogue)
}
