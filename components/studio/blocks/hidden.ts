import type { LiveData } from '@/lib/studio/live'

/** Whether a link goes to one of the site's pages that isn't live (so it, or what it belongs to, hides). */
export function linksToHiddenPage(href: string, live: LiveData | undefined) {
  if (!href.startsWith('/')) return false
  const path = href.split(/[?#]/)[0].replace(/\/$/, '') || '/'
  return !!live?.hidden?.includes(path)
}
