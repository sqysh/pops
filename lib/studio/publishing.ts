import { BUBBLES_BASH_SLUG } from '../constants/bubbles-bash.constants.ts'

/*
 * How a live Studio page can be taken down, which depends on where it came
 * from. A page made in Studio is taken offline. One of the site's own pages
 * is switched back to its old built-in version instead, since the site needs
 * it; the exception is a page that comes and goes, like a yearly event, which
 * can also go offline (until Studio, it had a switch in Settings).
 */

/** The site's own pages that can go offline. Keep in step with the switches they replaced. */
const COMES_AND_GOES = [BUBBLES_BASH_SLUG, 'concerts', 'camp-application']

/** What visitors see at a page while it's offline, where that isn't "page not found": Concerts says the season is coming soon, as its switch did. */
const OFFLINE_SHOWS: Record<string, string> = { concerts: 'the “coming soon” screen' }

export interface TakeDown {
  /** Visitors see `offlineShows` until the page is published again. */
  offline: boolean
  /** The old built-in page shows again, with its Page Content wording. */
  oldPage: boolean
  /** What visitors see while it's offline. */
  offlineShows: string
}

export function takeDownOptions(slug: string, builtIn: boolean): TakeDown {
  return { offline: !builtIn || COMES_AND_GOES.includes(slug), oldPage: builtIn, offlineShows: OFFLINE_SHOWS[slug] ?? '“page not found”' }
}
