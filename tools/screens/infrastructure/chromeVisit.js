/** Opens the home page in Chrome as a visitor would, and measures what is shown. */
import { chromium } from 'playwright-core'
import { DISPLAY_STORAGE_KEY } from '../../../src/infrastructure/browserDisplayStore.js'
import { PROGRESS_STORAGE_KEY } from '../../../src/infrastructure/browserReadingStore.js'

const SETTLED_MS = 60

/** @returns {Promise<{ openVisit: Function, close: () => Promise<void> }>} */
export async function openChrome(address, visits) {
  // The scroll bar is shown, as on a computer: it takes its width from the page.
  const chrome = await chromium.launch({ channel: 'chrome', ignoreDefaultArgs: ['--hide-scrollbars'] })
  return {
    close: () => chrome.close(),
    openVisit: async (visit, touch) => createVisit(chrome, address, visits[visit], touch),
  }
}

async function createVisit(chrome, address, { reading, display, offline = false }, touch) {
  const context = await chrome.newContext({
    isMobile: touch,
    hasTouch: touch,
    reducedMotion: 'reduce',
    serviceWorkers: 'block',
  })
  const saved = Object.entries({ [PROGRESS_STORAGE_KEY]: reading, [DISPLAY_STORAGE_KEY]: display })
  await context.addInitScript(
    (entries) => entries.forEach(([key, value]) => value && localStorage.setItem(key, JSON.stringify(value))),
    saved,
  )
  if (offline) await context.route('**/site-cours/**', (route) => route.abort())
  const page = await context.newPage()
  const sizeOf = ({ width, height }) => page.setViewportSize({ width, height })
  const settle = async () => {
    if (!offline) {
      await page.locator('.plan--proportional').waitFor()
      await page.locator('#project-choice').waitFor()
    }
    await page.evaluate(() => document.fonts.ready)
    await page.waitForTimeout(SETTLED_MS)
  }
  return {
    async open(screen) {
      await sizeOf(screen)
      await page.goto(address)
      await settle()
    },
    async reload() {
      await page.reload()
      await settle()
    },
    async resize(screen) {
      await sizeOf(screen)
      await settle()
    },
    measure: () => page.evaluate(readHomeDisplay),
    close: () => context.close(),
  }
}

/** Runs inside the page: it holds everything it uses. */
function readHomeDisplay() {
  const root = document.documentElement
  const shown = (element) => element.getClientRects().length > 0
  const all = (selector) => [...document.querySelectorAll(selector)].filter(shown)
  const box = (selector) => document.querySelector(selector).getBoundingClientRect()
  const rowsOf = (elements) =>
    new Set(elements.map((element) => Math.round(element.getBoundingClientRect().top))).size
  const linesOf = (element) =>
    Math.round(element.getBoundingClientRect().height / parseFloat(getComputedStyle(element).lineHeight))
  const textLinesOf = (element) => {
    const range = document.createRange()
    range.selectNodeContents(element)
    return new Set([...range.getClientRects()].map(({ top }) => Math.round(top))).size
  }
  const menu = all('.header__nav > a, .more__button')
  const parts = { 'en-tête': '.header', plan: '.plan', reprise: '.resume', pros: '.pro', étapes: '.steps', projets: '.projects__list' }
  /** The header runs from edge to edge: its padding keeps what it shows inside. */
  const inner = (element) => {
    const { left, right } = element.getBoundingClientRect()
    if (!element.matches('.band')) return { left, right }
    const { paddingLeft, paddingRight } = getComputedStyle(element)
    return { left: left + parseFloat(paddingLeft), right: right - parseFloat(paddingRight) }
  }
  /** A text is cut when it leaves the shape that holds it. */
  const leaves = (text, frame, margin = 0) => {
    const range = document.createRange()
    range.selectNode(text.firstChild)
    const outer = frame.getBoundingClientRect()
    return [...range.getClientRects()].some(
      ({ left, right, top, bottom }) =>
        left < outer.left - 1 || right > outer.right - margin + 1 || top < outer.top - 1 || bottom > outer.bottom + 1,
    )
  }
  const point = (step) => (root.clientWidth >= 1024 ? parseFloat(getComputedStyle(step).getPropertyValue('--point')) / 2 : 0)
  const cut = [
    ...all('.plan__name, .plan__count').filter((text) => leaves(text, text.closest('.plan__link'))),
    ...all('.step__link > *').filter((text) => leaves(text, text.closest('.step'), point(text))),
    ...all('.pro__words, .pro__action').filter((text) => leaves(text, text)),
  ]
  return {
    width: root.clientWidth,
    pageWidth: root.scrollWidth,
    firstScreenBottom: box('.courses__screen').bottom + scrollY,
    menuRows: Math.max(rowsOf(menu), ...menu.map(textLinesOf)),
    nameRows: linesOf(document.querySelector('.header__name')),
    processHeight: box('.steps').bottom - box('.industry').top,
    parts: Object.entries(parts).flatMap(([name, selector]) =>
      all(selector).map((element) => ({ name, ...inner(element) })),
    ),
    cutTexts: cut.map((element) => element.textContent.trim()),
  }
}
