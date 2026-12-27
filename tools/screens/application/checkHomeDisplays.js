/** Looks at the home page on every screen, for every kind of visit. */
import { displayProblems } from '../domain/homeDisplay.js'

/**
 * @typedef {object} HomeVisit a visitor in front of the page
 * @property {(screen) => Promise<unknown>} open
 * @property {() => Promise<unknown>} reload
 * @property {(screen) => Promise<unknown>} resize
 * @property {() => Promise<import('../domain/homeDisplay.js').HomeDisplay>} measure
 * @property {() => Promise<unknown>} close
 */

/**
 * @param {{ screens: object[], windows: object[], visits: string[], openVisit: (visit: string, touch: boolean) => Promise<HomeVisit> }} check
 *   windows: the sizes that one window goes through without reloading
 */
export async function checkHomeDisplays({ screens, windows, visits, openVisit }) {
  let displays = 0
  const failures = []
  const look = async (page, visit, screen, when) => {
    displays += 1
    const problems = displayProblems(await page.measure(), screen)
    if (problems.length > 0) failures.push({ visit, screen, when, problems })
  }
  const loadAndReload = async (visit) => {
    for (const screen of screens) {
      const page = await openVisit(visit, screen.touch)
      await page.open(screen)
      await look(page, visit, screen, 'au chargement')
      await page.reload()
      await look(page, visit, screen, 'après rechargement')
      await page.close()
    }
  }
  const changeWindow = async (visit) => {
    const [first, ...next] = windows
    const page = await openVisit(visit, false)
    await page.open(first)
    await look(page, visit, first, 'au chargement')
    for (const screen of next) {
      await page.resize(screen)
      await look(page, visit, screen, 'fenêtre changée sans recharger')
    }
    await page.close()
  }
  await Promise.all(visits.flatMap((visit) => [loadAndReload(visit), changeWindow(visit)]))
  return { displays, failures }
}
