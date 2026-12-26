/**
 * What the visitor chose for the display, shared with the course site.
 *
 * @typedef {'dark' | 'light'} Theme
 * @typedef {'small' | 'normal' | 'large'} TextSize
 * @typedef {Readonly<{ theme: Theme, textSize: TextSize }>} DisplayChoice
 *
 * @typedef {{ read(): DisplayChoice, save(choice: DisplayChoice): void }} DisplayStore
 */
const THEMES = ['dark', 'light']
const TEXT_SIZES = ['normal', 'small', 'large']

/** Keeps what is known, and takes the first value of each list for the rest. */
export function displayChoiceFrom(saved) {
  return Object.freeze({
    theme: THEMES.includes(saved?.theme) ? saved.theme : THEMES[0],
    textSize: TEXT_SIZES.includes(saved?.textSize) ? saved.textSize : TEXT_SIZES[0],
  })
}

/** @param {DisplayChoice} choice @returns {DisplayChoice} */
export function switchTheme(choice) {
  return Object.freeze({ ...choice, theme: choice.theme === 'dark' ? 'light' : 'dark' })
}
