import { test } from 'node:test'
import assert from 'node:assert/strict'
import { checkHomeDisplays } from '../tools/screens/application/checkHomeDisplays.js'
import { createScreen, displayProblems } from '../tools/screens/domain/homeDisplay.js'

const screen = createScreen({ name: 'grand écran', width: 1920, height: 1080 })
const wellPlaced = {
  width: 1920,
  pageWidth: 1920,
  firstScreenBottom: 1080,
  menuRows: 1,
  nameRows: 1,
  processHeight: 700,
  parts: [{ name: 'plan', left: 150, right: 1770 }],
  cutTexts: [],
}
const codes = (change, on = screen) =>
  displayProblems({ ...wellPlaced, ...change }, on).map(({ code }) => code)

test('a page that fits its screen has no problem', () => {
  assert.deepEqual(codes({}), [])
})

test('the page never slides sideways', () => {
  assert.deepEqual(codes({ pageWidth: 1932 }), ['slides-sideways'])
})

test('the first screen ends where the screen ends: no empty strip, nothing pushed below', () => {
  assert.deepEqual(codes({ firstScreenBottom: 1000 }), ['empty-strip'])
  assert.deepEqual(codes({ firstScreenBottom: 1100 }), ['pushed-below'])
})

test('on a screen too low to hold everything, the page may go on below', () => {
  const low = createScreen({ name: 'très bas', width: 1920, height: 300 })
  assert.deepEqual(codes({ firstScreenBottom: 340 }, low), [])
})

test('each part uses the width of the screen, without touching its edges', () => {
  assert.deepEqual(codes({ parts: [{ name: 'plan', left: 386, right: 1534 }] }), ['unused-width'])
  assert.deepEqual(codes({ parts: [{ name: 'plan', left: 0, right: 1920 }] }), ['touches-edge'])
})

test('the menu and the name stay on one line, and no text is cut', () => {
  assert.deepEqual(codes({ menuRows: 2 }), ['menu-wraps'])
  assert.deepEqual(codes({ nameRows: 2 }), ['name-wraps'])
  assert.deepEqual(codes({ cutTexts: ['Physique'] }), ['cut-text'])
})

test('the whole process is in sight on arriving at its part, except on a screen too low for it', () => {
  assert.deepEqual(codes({ processHeight: 1200 }), ['process-out-of-sight'])
  const low = createScreen({ name: 'bas', width: 1920, height: 600 })
  assert.deepEqual(codes({ processHeight: 650, firstScreenBottom: 600 }, low), [])
})

test('a screen refuses a size that is not a whole number of pixels', () => {
  assert.throws(() => createScreen({ name: 'x', width: 0, height: 800 }))
  assert.throws(() => createScreen({ name: 'x', width: 360.5, height: 800 }))
})

test('every visit is checked on every screen: opened, reloaded, then while the window changes', async () => {
  const seen = []
  const visit = (name) => ({
    open: async (on) => seen.push(`${name} open ${on.width}`),
    reload: async () => seen.push(`${name} reload`),
    resize: async (on) => seen.push(`${name} resize ${on.width}`),
    measure: async () => ({ ...wellPlaced, pageWidth: name === 'large' ? 2000 : 1920 }),
    close: async () => seen.push(`${name} close`),
  })
  const small = createScreen({ name: 'autre', width: 1900, height: 1080 })
  const report = await checkHomeDisplays({
    screens: [screen],
    windows: [small, screen],
    visits: ['first', 'large'],
    openVisit: async (name) => visit(name),
  })
  assert.equal(report.displays, 8)
  assert.deepEqual(
    seen.filter((step) => step.startsWith('first')).sort(),
    ['first close', 'first close', 'first open 1900', 'first open 1920', 'first reload', 'first resize 1920'],
  )
  assert.equal(report.failures.length, 4)
  assert.deepEqual(new Set(report.failures.map((failure) => failure.visit)), new Set(['large']))
})
