/**
 * Shares the site: the phone opens its own share sheet; without one, or when it
 * fails, the page shows its choices (LinkedIn, WhatsApp…).
 * @typedef {{ title: string, address: string }} SharedSite
 * @typedef {object} SharingDevice
 * @property {() => boolean} hasShareSheet
 * @property {(site: SharedSite) => Promise<void>} openShareSheet
 * @property {(address: string) => Promise<void>} copy
 * @returns {Promise<'shared' | 'choices'>}
 */
export async function shareSite({ site, device }) {
  if (!device.hasShareSheet()) return 'choices'
  try {
    await device.openShareSheet(site)
    return 'shared'
  } catch {
    return 'choices'
  }
}
