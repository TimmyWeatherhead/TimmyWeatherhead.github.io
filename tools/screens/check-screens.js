/** `npm run screens`: the home page fits every screen, or the command fails and says where. */
import { readFile } from 'node:fs/promises'
import { checkHomeDisplays } from './application/checkHomeDisplays.js'
import { createScreen } from './domain/homeDisplay.js'
import { openChrome } from './infrastructure/chromeVisit.js'
import { serveHome } from './infrastructure/homeServer.js'

const PROBLEMS = {
  'slides-sideways': 'la page glisse sur le côté',
  'empty-strip': 'le premier écran laisse une bande vide en bas',
  'pushed-below': 'le premier écran dépasse en bas',
  'menu-wraps': 'le menu passe sur plusieurs lignes',
  'name-wraps': 'le nom passe sur plusieurs lignes',
  'process-out-of-sight': "les étapes du projet ne se voient pas toutes d'un coup",
  'unused-width': "une partie n'utilise pas la largeur",
  'touches-edge': 'une partie touche le bord',
  'cut-text': 'un texte est coupé',
}
const course = 'mathematiques/fil-1-linearite/exponentielle-logarithme'
const reading = {
  version: 1,
  courses: { [course]: { percent: 40, section: null, read: false, visitedAt: '2026-12-27T10:00:00Z' } },
}
const VISITS = {
  'première visite': {},
  'cours commencé': { reading },
  'grand texte': { reading, display: { theme: 'light', textSize: 'large' } },
  'sans réseau': { offline: true },
}

const sizes = JSON.parse(await readFile(new URL('screens.json', import.meta.url), 'utf8'))
const windows = sizes.windowHeights.flatMap((height, turn) => {
  const widths = turn % 2 === 0 ? sizes.windowWidths : sizes.windowWidths.toReversed()
  return widths.map((width) => createScreen({ name: 'fenêtre', width, height }))
})
const home = await serveHome()
const chrome = await openChrome(home.address, VISITS)
try {
  const { displays, failures } = await checkHomeDisplays({
    screens: sizes.screens.map(createScreen),
    windows,
    visits: Object.keys(VISITS),
    openVisit: chrome.openVisit,
  })
  for (const { visit, screen, when, problems } of failures) {
    console.error(`${screen.name} ${screen.width} × ${screen.height}, ${visit}, ${when} :`)
    for (const { code, detail } of problems) console.error(`  ${PROBLEMS[code]} (${detail})`)
  }
  if (failures.length > 0) {
    console.error(`${failures.length} affichage(s) sur ${displays} ne sont pas adaptés à l'écran.`)
    process.exitCode = 1
  } else console.log(`${displays} affichages vérifiés : l'accueil est adapté à chaque écran.`)
} finally {
  await chrome.close()
  home.close()
}
