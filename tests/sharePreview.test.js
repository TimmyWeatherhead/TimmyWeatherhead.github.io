import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const page = readFileSync('index.html', 'utf8')
const tags = new Map(
  [...page.matchAll(/<meta (?:name|property)="([^"]+)" content="([^"]*)">/g)].map(([, name, content]) => [name, content]),
)

test('a shared link shows the plan of the courses, at its full size', () => {
  assert.equal(tags.get('og:image'), 'https://timmyweatherhead.github.io/site-cours/partage.png')
  assert.equal(tags.get('og:image:width'), '1200')
  assert.equal(tags.get('og:image:height'), '630')
  assert.ok(tags.get('og:image:alt'))
  assert.equal(tags.get('twitter:card'), 'summary_large_image')
})

test('a shared link says whose site it is and what it holds', () => {
  assert.equal(tags.get('og:site_name'), 'Timmy Weatherhead')
  assert.equal(tags.get('og:title'), 'Timmy Weatherhead\u00a0: des cours rangés pour être retrouvés')
  assert.equal(
    tags.get('og:description'),
    'Maths, physique, informatique, mécanique et gestion de projet, de la 3e à bac\u00a0+5. Gratuit et sans compte.',
  )
  assert.equal(tags.get('og:url'), 'https://timmyweatherhead.github.io/')
})
