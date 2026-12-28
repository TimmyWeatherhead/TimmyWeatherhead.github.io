/** Closes a list of the header (« Plus », the sharing) once a link is chosen, on a press elsewhere and with Escape. */
export function closeWhenDone(menu) {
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
