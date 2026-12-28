/** A computer also has a share sheet in some browsers, but a poor one: only a finger opens it. */
const FINGER = '(pointer: coarse)'

/** @returns {import('../application/shareSite.js').SharingDevice} */
export const createBrowserSharingDevice = () => ({
  hasShareSheet: () => typeof navigator.share === 'function' && matchMedia(FINGER).matches,
  async openShareSheet({ title, address }) {
    try {
      await navigator.share({ title, url: address })
    } catch (error) {
      // Closing the sheet without sharing is a choice, not a failure.
      if (error.name !== 'AbortError') throw error
    }
  },
  copy: (address) => navigator.clipboard.writeText(address),
})
