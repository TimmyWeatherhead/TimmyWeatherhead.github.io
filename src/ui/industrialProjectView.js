/** Draws the chosen project on the chevrons already written in the page. */
import { projectAddress } from '../domain/industrialProject.js'

/** Under this number of documents, a chevron keeps the width its name needs. */
const NARROWEST = 7

/** @returns {import('../application/chooseIndustrialProject.js').IndustrialProjectView} */
export function createIndustrialProjectView({ choices, steps, summary, count, scope, first, watch, open }) {
  const buttons = new Map()
  return {
    propose(projects, choose) {
      choices.replaceChildren(
        ...projects.map(({ type, name }) => {
          const button = document.createElement('button')
          button.type = 'button'
          button.className = 'industry__choice'
          button.textContent = name
          button.addEventListener('click', () => choose(type))
          buttons.set(type, button)
          return button
        }),
      )
      choices.hidden = false
      summary.hidden = false
    },
    show(project) {
      for (const [type, button] of buttons) button.setAttribute('aria-pressed', String(type === project.type))
      // The same chevrons stay in place: they stretch from one project to the next.
      project.phases.forEach((phase, index) => {
        const step = steps.children[index]
        if (step) drawStep(step, phase, projectAddress(project, phase.id))
      })
      count.textContent = `${project.documentCount} documents`
      scope.textContent = project.scope
      fill(first, project.decisive.join(', '))
      fill(watch, project.watch)
      open.href = projectAddress(project)
    },
  }
}

function drawStep(step, { name, documentCount }, address) {
  step.style.flexGrow = Math.max(documentCount, NARROWEST)
  const link = step.querySelector('a')
  link.href = address
  const number = document.createElement('span')
  number.className = 'step__count'
  number.textContent = String(documentCount)
  const unit = document.createElement('span')
  unit.className = 'visually-hidden'
  unit.textContent = documentCount > 1 ? ' documents' : ' document'
  number.append(unit)
  const label = document.createElement('span')
  label.className = 'step__name'
  label.textContent = name
  link.replaceChildren(label, ' ', number)
}

/** A line without anything to say is left out, its title with it. */
function fill(place, text) {
  place.textContent = text ?? ''
  place.parentElement.hidden = !text
}
