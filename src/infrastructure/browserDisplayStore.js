/**
 * Keeps the display choice in the browser, under the key of the course site:
 * both are served from the same address, so each finds the other's choice.
 */
import { displayChoiceFrom } from '../domain/displayChoice.js'

export const DISPLAY_STORAGE_KEY = 'site-cours.affichage'

/**
 * @param {() => Pick<Storage, 'getItem' | 'setItem'>} openStorage may throw when the browser refuses
 * @returns {import('../domain/displayChoice.js').DisplayStore}
 */
export function createBrowserDisplayStore(openStorage) {
  return {
    read() {
      try {
        return displayChoiceFrom(JSON.parse(openStorage().getItem(DISPLAY_STORAGE_KEY)))
      } catch {
        return displayChoiceFrom({})
      }
    },
    save(choice) {
      try {
        openStorage().setItem(DISPLAY_STORAGE_KEY, JSON.stringify(choice))
      } catch {
        // Storage refused (private browsing): the choice lasts until the page closes.
      }
    },
  }
}
