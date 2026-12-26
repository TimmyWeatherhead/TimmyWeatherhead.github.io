/** Applies the display choice before the first paint, then runs the theme switch. */
import { switchTheme } from '../domain/displayChoice.js'
import { createBrowserDisplayStore } from '../infrastructure/browserDisplayStore.js'

const store = createBrowserDisplayStore(() => localStorage)
const root = document.documentElement
let choice = store.read()

function apply() {
  root.dataset.theme = choice.theme
  root.dataset.textSize = choice.textSize
  const button = document.getElementById('theme-switch')
  if (button) button.setAttribute('aria-pressed', String(choice.theme === 'light'))
}

apply()

function start() {
  const button = document.getElementById('theme-switch')
  button.hidden = false
  button.addEventListener('click', () => {
    // Read again: the text size may have changed in a tab of the course site.
    choice = switchTheme({ ...store.read(), theme: choice.theme })
    store.save(choice)
    apply()
  })
  apply()
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start)
else start()

// Back from the course site, or changed in another tab.
for (const event of ['pageshow', 'storage']) {
  window.addEventListener(event, () => {
    choice = store.read()
    apply()
  })
}
