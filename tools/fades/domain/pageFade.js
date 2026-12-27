/**
 * What « a page fades softly into the next one » means on film, as on the course
 * site: no flash darker or lighter than both pages, no page replaced at once.
 */

/** How far outside the brightness of the two pages a frame may go. */
const FLASH_MARGIN = 12
/** The largest part of the whole change that may happen between two frames. */
const ABRUPT_SHARE = 0.65
const NOTHING = 1

const average = (values) => values.reduce((total, value) => total + value, 0) / values.length
const change = (from, to) => average(from.map((light, point) => Math.abs(light - to[point])))

/**
 * @param {number[][]} film the brightness of the same points of the screen, from 0 to 255, frame by frame
 * @returns {('flash' | 'abrupt')[]}
 */
export function fadeProblems(film) {
  const first = film[0]
  const last = film.at(-1)
  if (!first || change(first, last) < NOTHING) {
    throw new Error('Rien ne change à l’écran : la page n’a pas été quittée.')
  }
  const problems = []
  const ends = [average(first), average(last)]
  const darkest = Math.min(...ends) - FLASH_MARGIN
  const lightest = Math.max(...ends) + FLASH_MARGIN
  if (film.map(average).some((light) => light < darkest || light > lightest)) problems.push('flash')
  const jumps = film.slice(1).map((frame, index) => change(film[index], frame))
  if (Math.max(...jumps) > change(first, last) * ABRUPT_SHARE) problems.push('abrupt')
  return problems
}
