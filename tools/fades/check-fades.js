/**
 * `npm run fades`: the way to the course site and back is soft on the eyes, or the command fails.
 * A busy machine may miss the frames of a fade: a change is filmed again before it is
 * called a problem, and a real one is there every time.
 */
import { chromium } from 'playwright-core'
import { DISPLAY_STORAGE_KEY } from '../../src/infrastructure/browserDisplayStore.js'
import { serveHome } from '../screens/infrastructure/homeServer.js'
import { fadeProblems } from './domain/pageFade.js'
import { filmPages } from './infrastructure/filmPages.js'

const PROBLEMS = {
  flash: "l'écran devient plus sombre ou plus clair que les deux pages",
  abrupt: "la page est remplacée d'un coup",
}
const THEMES = { dark: 'sombre', light: 'clair' }
const CHANGES = [
  { name: "de l'accueil aux cours", from: '/', link: '.header__nav a[href="/site-cours/"]' },
  { name: "des cours à l'accueil", from: '/site-cours/', link: '.header__home' },
]
const ATTEMPTS = 3

const home = await serveHome()
const chrome = await chromium.launch({ channel: 'chrome' })
let failures = 0
try {
  for (const [theme, themeName] of Object.entries(THEMES)) {
    const saved = [DISPLAY_STORAGE_KEY, JSON.stringify({ theme, textSize: 'normal' })]
    for (const { name, from, link } of CHANGES) {
      let problems
      for (let attempt = 0; attempt < ATTEMPTS && problems?.length !== 0; attempt += 1) {
        problems = fadeProblems(await filmPages(chrome, { address: home.address, saved, from, link }))
      }
      if (problems.length === 0) continue
      failures += 1
      console.error(`${name}, thème ${themeName} : ${problems.map((code) => PROBLEMS[code]).join(', ')}`)
    }
  }
} finally {
  await chrome.close()
  home.close()
}
if (failures > 0) {
  console.error(`${failures} changement(s) de page fatiguent les yeux.`)
  process.exitCode = 1
} else console.log('Les changements de page se font en douceur, dans les deux thèmes.')
