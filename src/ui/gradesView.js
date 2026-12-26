/** Draws the school years as links to their courses. */
const GRADE_ADDRESS = '/site-cours/classe/'

/** @returns {import('../application/showGrades.js').GradesView} */
export function createGradesView({ section, list }) {
  return {
    show(grades, choose) {
      list.replaceChildren(...grades.map((grade) => drawItem(grade, choose)))
      section.hidden = false
    },
  }
}

function drawItem(grade, choose) {
  const link = document.createElement('a')
  link.className = 'grades__link'
  link.href = GRADE_ADDRESS + grade.id
  link.addEventListener('click', () => choose(grade))

  const number = document.createElement('span')
  number.className = 'grades__count'
  number.textContent = String(grade.courseCount)
  const unit = document.createElement('span')
  unit.className = 'visually-hidden'
  unit.textContent = ' cours'
  number.append(unit)
  link.append(grade.name, ' ', number)

  const item = document.createElement('li')
  item.append(link)
  return item
}
