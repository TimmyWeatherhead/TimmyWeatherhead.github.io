import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { shareSite } from '../src/application/shareSite.js'

const site = { title: 'Timmy Weatherhead', address: 'https://exemple.github.io/' }

test('a phone opens its own share sheet with the site', async () => {
  const shared = []
  const device = { hasShareSheet: () => true, openShareSheet: async (page) => void shared.push(page) }
  assert.equal(await shareSite({ site, device }), 'shared')
  assert.deepEqual(shared, [site])
})

test('a computer, or a sheet that fails, leaves the choices of the page', async () => {
  assert.equal(await shareSite({ site, device: { hasShareSheet: () => false } }), 'choices')
  const refused = { hasShareSheet: () => true, openShareSheet: () => Promise.reject(new Error('refused')) }
  assert.equal(await shareSite({ site, device: refused }), 'choices')
})

test('the page shares its own address, with icons that all have a name', () => {
  const page = readFileSync('index.html', 'utf8')
  const share = page.match(/<details class="share"[\s\S]*?<\/details>/)[0]
  const address = page.match(/<link rel="canonical" href="([^"]+)"/)[1]
  const links = [...share.matchAll(/<a [^>]*href="([^"]+)"[^>]*>/g)]
  const [linkedIn, whatsApp, email] = links.map(([, href]) => new URL(href.replaceAll('&amp;', '&')))
  assert.equal(linkedIn.host, 'www.linkedin.com')
  assert.equal(linkedIn.searchParams.get('url'), address)
  assert.equal(whatsApp.host, 'wa.me')
  assert.ok(whatsApp.searchParams.get('text').endsWith(address))
  assert.equal(email.protocol, 'mailto:')
  assert.equal(email.searchParams.get('body'), address)
  for (const [tag] of share.matchAll(/<(?:a|button|summary)\b[^>]*>/g)) {
    assert.match(tag, /aria-label="[^"]+"/)
    assert.match(tag, /title="[^"]+"/)
  }
})
