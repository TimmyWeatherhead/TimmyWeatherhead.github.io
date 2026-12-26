/**
 * The plan of the courses: one cell per subject, the largest first, whose area
 * is exactly proportional to its number of courses. The subjects are laid in
 * bands, columns or rows, chosen for the frame the screen leaves to the plan,
 * so that every name keeps enough room, whatever the counts become.
 *
 * @typedef {import('./subject.js').Subject} Subject
 *
 * @typedef {Readonly<{ width: number, height: number }>} Frame
 *   Size of the plan on the screen, in CSS pixels.
 *
 * @typedef {Readonly<{
 *   subject: Subject, left: number, top: number, width: number, height: number,
 * }>} Cell Position and size as shares of the frame, from 0 to 1.
 */
import { totalCourses } from './subject.js'

/** What a cell needs to show its name and its number, in CSS pixels. */
export const ROOM_FOR_A_NAME = Object.freeze({ width: 125, height: 36 })

/** A name without enough room weighs far more than an elongated cell. */
const LACK_OF_ROOM_WEIGHT = 100

/**
 * @param {readonly Subject[]} subjects
 * @param {Frame} frame
 * @returns {Cell[]}
 */
export function drawCoursePlan(subjects, frame) {
  const ranked = subjects
    .filter((subject) => subject.courseCount > 0)
    .sort((a, b) => b.courseCount - a.courseCount)
  const total = totalCourses(ranked)
  const columns = bestBands(ranked, total, frame, 'columns')
  const rows = bestBands(ranked, total, frame, 'rows')
  const [chosen, direction] = columns.cost < rows.cost ? [columns, 'columns'] : [rows, 'rows']
  const cells = []
  let start = 0
  for (const band of chosen.bands) {
    const thickness = totalCourses(band) / total
    cells.push(...cellsOfBand(band, start, thickness, direction))
    start += thickness
  }
  return cells
}

/** Lays the subjects of a band one after the other, across its thickness. */
function cellsOfBand(band, start, thickness, direction) {
  const bandTotal = totalCourses(band)
  let along = 0
  return band.map((subject) => {
    const length = subject.courseCount / bandTotal
    const cell =
      direction === 'columns'
        ? { subject, left: start, top: along, width: thickness, height: length }
        : { subject, left: along, top: start, width: length, height: thickness }
    along += length
    return Object.freeze(cell)
  })
}

/**
 * Best way to cut the ranked subjects into bands. `best[end]` is the best cut
 * of the first `end` subjects: the cost of a band does not depend on the others.
 */
function bestBands(ranked, total, frame, direction) {
  const best = [{ cost: 0, bands: [] }]
  for (let end = 1; end <= ranked.length; end += 1) {
    for (let from = 0; from < end; from += 1) {
      const band = ranked.slice(from, end)
      const cost = best[from].cost + costOfBand(band, total, frame, direction)
      if (!best[end] || cost < best[end].cost) {
        best[end] = { cost, bands: [...best[from].bands, band] }
      }
    }
  }
  return best[ranked.length]
}

function costOfBand(band, total, frame, direction) {
  const cells = cellsOfBand(band, 0, totalCourses(band) / total, direction)
  return cells.reduce((cost, cell) => {
    const width = cell.width * frame.width
    const height = cell.height * frame.height
    const elongation = Math.max(width / height, height / width)
    const lackOfRoom =
      Math.max(0, ROOM_FOR_A_NAME.width / width - 1) +
      Math.max(0, ROOM_FOR_A_NAME.height / height - 1)
    return cost + elongation + LACK_OF_ROOM_WEIGHT * lackOfRoom
  }, 0)
}
