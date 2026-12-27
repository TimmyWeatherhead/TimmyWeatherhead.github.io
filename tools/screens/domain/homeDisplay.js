/** What « the home page fits the screen » means, whatever the screen. */

/** Below this height, a phone lying down: the title, the plan and the lines cannot all be read at once. */
const LOWEST_FULL_SCREEN = 360
/** From this height, all the phases of an industrial project are in sight at once. */
const LOWEST_PROCESS_SCREEN = 640
const TOLERANCE = 1
/** What the bottom margin of the first screen may leave. */
const BOTTOM_MARGIN = 16
/** The share of the width that a part must use, and the margin it keeps on each side. */
const USED_WIDTH = 0.8
const SIDE_MARGIN = 8

/** @returns {{ name: string, width: number, height: number, touch: boolean }} */
export function createScreen({ name, width, height, touch = false }) {
  for (const size of [width, height]) {
    if (!Number.isInteger(size) || size <= 0) throw new Error(`Bad screen size: ${size}`)
  }
  return Object.freeze({ name, width, height, touch })
}

/**
 * @typedef {object} HomeDisplay what the browser shows, in pixels
 * @property {number} width the width given to the page, without its scroll bar
 * @property {number} pageWidth
 * @property {number} firstScreenBottom
 * @property {number} menuRows
 * @property {number} nameRows
 * @property {number} processHeight from the top of the part « Projet industriel » to its last phase
 * @property {{ name: string, left: number, right: number }[]} parts
 * @property {string[]} cutTexts
 */

/** @returns {{ code: string, detail: string }[]} */
export function displayProblems(display, screen) {
  const problems = []
  const report = (code, detail) => problems.push({ code, detail })
  const { width, pageWidth, firstScreenBottom, menuRows, nameRows, processHeight, parts, cutTexts } =
    display

  if (pageWidth > width + TOLERANCE) report('slides-sideways', `${pageWidth} px pour ${width}`)
  if (firstScreenBottom < screen.height - BOTTOM_MARGIN) {
    report('empty-strip', `${Math.round(screen.height - firstScreenBottom)} px vides`)
  }
  if (screen.height >= LOWEST_FULL_SCREEN && firstScreenBottom > screen.height + TOLERANCE) {
    report('pushed-below', `${Math.round(firstScreenBottom - screen.height)} px de trop`)
  }
  if (menuRows > 1) report('menu-wraps', `${menuRows} lignes`)
  if (nameRows > 1) report('name-wraps', `${nameRows} lignes`)
  if (screen.height >= LOWEST_PROCESS_SCREEN && processHeight > screen.height + TOLERANCE) {
    report('process-out-of-sight', `${Math.round(processHeight - screen.height)} px plus bas`)
  }
  for (const { name, left, right } of parts) {
    const used = (right - left) / width
    if (used < USED_WIDTH) report('unused-width', `${name} : ${Math.round(used * 100)} %`)
    if (left < SIDE_MARGIN || right > width - SIDE_MARGIN) report('touches-edge', name)
  }
  for (const text of cutTexts) report('cut-text', `« ${text} »`)
  return problems
}
