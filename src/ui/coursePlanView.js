/** Draws the plan in the list of links already written in the page. */
const SUBJECT_ADDRESS = '/site-cours/matiere/'
const percent = (share) => `${(share * 100).toFixed(4)}%`

/** @returns {import('../application/showCoursePlan.js').CoursePlanView} */
export function createCoursePlanView({ list, count, hint }) {
  return {
    show({ total, desktop, phone }) {
      const phoneCells = new Map(phone.map((cell) => [cell.subject.id, cell]))
      list.replaceChildren(
        ...desktop.map((cell) => drawCell(cell, phoneCells.get(cell.subject.id))),
      )
      list.classList.add('plan--proportional')
      count.textContent = `${total} cours`
      hint.hidden = false
    },
  }
}

function drawCell(desktopCell, phoneCell) {
  const { subject } = desktopCell
  const item = document.createElement('li')
  item.className = 'plan__cell'
  for (const [screen, cell] of [['desktop', desktopCell], ['phone', phoneCell]]) {
    for (const side of ['left', 'top', 'width', 'height']) {
      item.style.setProperty(`--${screen}-${side}`, percent(cell[side]))
    }
  }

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
