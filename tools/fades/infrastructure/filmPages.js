/** Films a change of page in Chrome and gives the brightness of each frame. */
const FADED_MS = 1300

export async function filmPages(chrome, { address, saved, from, link }) {
  const context = await chrome.newContext({
    viewport: { width: 1280, height: 800 },
    serviceWorkers: 'block',
  })
  await context.addInitScript(([key, choice]) => localStorage.setItem(key, choice), saved)
  const page = await context.newPage()
  await page.goto(new URL(from, address).href, { waitUntil: 'networkidle' })
  const camera = await context.newCDPSession(page)
  const pictures = []
  camera.on('Page.screencastFrame', ({ data, sessionId }) => {
    pictures.push(data)
    camera.send('Page.screencastFrameAck', { sessionId }).catch(() => {})
  })
  await camera.send('Page.startScreencast', { format: 'jpeg', quality: 60, maxWidth: 320 })
  await page.waitForTimeout(200)
  await page.locator(link).click()
  await page.waitForTimeout(FADED_MS)
  await camera.send('Page.stopScreencast')
  // Read on an empty page: the policy of the home page refuses data: pictures.
  const reader = await chrome.newPage()
  const film = await reader.evaluate(readFrames, pictures)
  await reader.close()
  await context.close()
  return film
}

/** Runs inside the page: the brightness of a small grid of points of each picture. */
async function readFrames(pictures) {
  const canvas = document.createElement('canvas')
  canvas.width = 32
  canvas.height = 20
  const context = canvas.getContext('2d', { willReadFrequently: true })
  const film = []
  for (const picture of pictures) {
    const image = new Image()
    image.src = `data:image/jpeg;base64,${picture}`
    await image.decode()
    context.drawImage(image, 0, 0, canvas.width, canvas.height)
    const { data } = context.getImageData(0, 0, canvas.width, canvas.height)
    film.push(
      Array.from({ length: data.length / 4 }, (_, point) => {
        const [red, green, blue] = data.subarray(point * 4, point * 4 + 3)
        return 0.299 * red + 0.587 * green + 0.114 * blue
      }),
    )
  }
  return film
}
