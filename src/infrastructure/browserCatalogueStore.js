/** Keeps the catalogue of the last visit in this browser, to draw the plan without waiting. */
import { catalogueFrom } from './siteCoursCatalogue.js'

export const CATALOGUE_STORAGE_KEY = 'accueil-timmy.catalogue'

/**
 * @param {() => Pick<Storage, 'getItem' | 'setItem'>} openStorage may throw when the browser refuses
 * @returns {import('../application/openHome.js').CatalogueStore}
 */
export function createBrowserCatalogueStore(openStorage) {
  return {
    last() {
      try {
        const kept = openStorage().getItem(CATALOGUE_STORAGE_KEY)
        return kept ? catalogueFrom(JSON.parse(kept)) : undefined
      } catch {
        // Storage refused or damaged: the page waits for today's catalogue.
        return undefined
      }
    },
    keep(catalogue) {
      try {
        openStorage().setItem(CATALOGUE_STORAGE_KEY, catalogue.edition)
      } catch {
        // Storage refused or full: the next visit waits for the catalogue again.
      }
    },
  }
}
