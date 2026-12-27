/** Closes the list of « Plus » once a page is chosen, on a press elsewhere and with Escape. */
export function closeMoreMenuWhenDone(menu) {
  const close = () => {
    menu.open = false
  }
  menu.addEventListener('click', ({ target }) => {
    if (target.closest('a')) close()
  })
  document.addEventListener('pointerdown', ({ target }) => {
    if (!menu.contains(target)) close()
  })
  document.addEventListener('keydown', ({ key }) => {
    if (key !== 'Escape' || !menu.open) return
    close()
    menu.querySelector('summary').focus()
  })
}
