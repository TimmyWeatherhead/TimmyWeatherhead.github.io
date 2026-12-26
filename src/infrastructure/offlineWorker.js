/** Starts the worker that keeps the home page on the device. Without it, the page works online. */
export async function startOfflineWorker(container = navigator.serviceWorker) {
  try {
    await container?.register('/sw.js', { type: 'module' })
  } catch {
    // Refused by the browser: nothing to tell the visitor.
  }
}
