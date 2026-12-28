/** The share icon of the header: the sheet of the phone, or the four choices of the page. */
import { shareSite } from '../application/shareSite.js'

const COPY_MESSAGES = { copied: 'Lien copié', failed: 'Copie impossible' }

export function startShareMenu({ menu, copyButton, status, site, device }) {
  const showCopy = (state) => {
    copyButton.dataset.state = state
    status.textContent = COPY_MESSAGES[state] ?? ''
  }
  menu.querySelector('summary').addEventListener('click', async (event) => {
    if (menu.open) return
    event.preventDefault()
    showCopy('idle')
    menu.open = (await shareSite({ site, device })) === 'choices'
  })
  copyButton.hidden = false
  copyButton.addEventListener('click', () =>
    device.copy(site.address).then(
      () => showCopy('copied'),
      () => showCopy('failed'),
    ),
  )
}
