/** Draws the plan in the list of links already written in the page. */
const SUBJECT_ADDRESS = '/site-cours/matiere/'
const percent = (share) => `${(share * 100).toFixed(4)}%`

/** @returns {import('../application/showCoursePlan.js').CoursePlanView} */
export function createCoursePlanView({ list, count, hint }) {
  let resizes
  return {
    show({ total, drawIn }) {
      count.textContent = `${total} cours`
      hint.hidden = false
      const first = drawIn(sizeOf(list))
      const items = new Map(first.map(({ subject }) => [subject.id, drawItem(subject)]))
      const place = (cells) => cells.forEach((cell) => placeItem(items.get(cell.subject.id), cell))
      place(first)
      list.replaceChildren(...items.values())
      list.classList.add('plan--proportional')
      // The screen turns, the window changes, the texts above grow: the plan is drawn again.
      resizes?.disconnect()
      resizes = new ResizeObserver(() => place(drawIn(sizeOf(list))))
      resizes.observe(list)
    },
  }
}

const sizeOf = (list) => ({ width: list.clientWidth, height: list.clientHeight })

function placeItem(item, cell) {
  for (const side of ['left', 'top', 'width', 'height']) item.style[side] = percent(cell[side])
}

function drawItem(subject) {
  const item = document.createElement('li')
  item.className = 'plan__cell'

  const link = document.createElement('a')
  link.className = 'plan__link'
  link.href = SUBJECT_ADDRESS + subject.id
  link.dataset.subject = subject.id

  const name = document.createElement('span')
  name.className = 'plan__name'
  name.textContent = subject.name

  const number = document.createElement('span')
  number.className = 'plan__count'
  number.textContent = String(subject.courseCount)
  const unit = document.createElement('span')
  unit.className = 'visually-hidden'
  unit.textContent = ' cours'
  number.append(unit)

  link.append(name, ' ', number)
  item.append(link)
  return item
}
