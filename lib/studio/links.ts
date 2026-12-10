// Studio core: loaded by Next, the editor and plain `node` (migration scripts),
// so it imports only zod and relative `.ts` files, never path aliases.

/** A link a client may type: a web address, an email or phone link, a page on this site, or a section of this page. */
export const safeHref = (href: string) => /^(https?:\/\/[^\s]+|mailto:[^\s]+|tel:[+\d\s()-]+|\/[^\s]*|#[\w-]+)$/i.test((href || '').trim())

/** An image or video address: uploaded (https) or a file the site already serves (/images/...). */
export const safeSrc = (src: string) => /^(https:\/\/[^\s]+|\/[^\s]+)$/i.test((src || '').trim())

/** The 11-character id in any YouTube link (watch, youtu.be, embed or shorts), or null. */
export function youtubeId(url: string) {
  const m = /(?:youtu\.be\/|[?&]v=|embed\/|shorts\/)([\w-]{11})/.exec(url || '')
  return m ? m[1] : null
}

export const mapsHref = (place: string) => 'https://maps.google.com/?q=' + encodeURIComponent(place)

/** Contact details become links only when they are usable: a phone needs 10 digits, an email needs an @ and a domain. */
export function contactHref(kind: 'phone' | 'email' | 'website' | 'address', text: string): string | null {
  const value = (text || '').trim()
  if (!value) return null
  if (kind === 'phone') {
    const digits = value.replace(/\D/g, '')
    return digits.length >= 10 ? 'tel:+1' + digits.slice(-10) : null
  }
  if (kind === 'email') return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) ? 'mailto:' + value : null
  if (kind === 'website') {
    const bare = value.replace(/^https?:\/\//i, '')
    return /^[^\s/]+\.[a-z]{2,}(\/\S*)?$/i.test(bare) ? 'https://' + bare : null
  }
  return mapsHref(value)
}
