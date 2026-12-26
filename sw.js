/** Keeps a copy of the home page: the network first, the copy when the network fails. */
import {
  CATALOGUE,
  COPY_NAME,
  HOME_FILES,
  isKeptOffline,
  isOutdatedCopy,
} from './src/domain/offlineCopy.js'

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(COPY_NAME)
      .then(async (copy) => {
        await copy.addAll(HOME_FILES)
        // The page can do without the numbers: a missing catalogue does not stop the worker.
        await copy.add(CATALOGUE).catch(() => {})
      })
      .then(() => self.skipWaiting()),
  )
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((names) => Promise.all(names.filter(isOutdatedCopy).map((name) => caches.delete(name)))),
  )
})

self.addEventListener('fetch', (event) => {
  if (isKeptOffline(event.request, self.location.origin)) event.respondWith(answer(event.request))
})

async function answer(request) {
  const copy = await caches.open(COPY_NAME)
  const { origin, pathname } = new URL(request.url)
  const address = origin + pathname
  try {
    const response = await fetch(request)
    if (response.ok) await copy.put(address, response.clone())
    return response
  } catch (failure) {
    const kept = await copy.match(address)
    if (kept) return kept
    throw failure
  }
}
