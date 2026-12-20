import type { PageDocument } from './document.ts'
import { richPlainText } from './rich-text.ts'
import type { RichText } from './rich-text.ts'

/*
 * What search engines need to list a page's event in their event results,
 * read from the page itself so the listing can never disagree with it.
 */

export interface EventListing {
  name: string
  description: string
  /** "2027-01-30T17:00:00", local time at the venue, as the old Bubbles Bash page gave it. */
  startDate: string
  endDate: string | null
  venue: string
  address: string
  /** Where tickets are sold, before any check that visitors can open it. */
  ticketUrl: string
}

const text = (value: unknown) => (typeof value === 'string' ? value.trim() : '')
const href = (link: unknown) => text((link as { href?: unknown } | null)?.href)
const external = (url: string) => (/^https?:\/\//i.test(url) ? url : '')

/**
 * The event a page describes: its first visible Event details block with a
 * date, named by its event header (or the page's title). Tickets come from a
 * Tickets block's buy button, or else the event header's main button when it
 * leads off the site. Null when the page describes no dated event.
 */
export function eventListing(doc: PageDocument, pageTitle: string): EventListing | null {
  const visible = doc.blocks.filter((b) => !b.hidden)
  const details = visible.find((b) => b.type === 'eventDetails' && /^\d{4}-\d{2}-\d{2}$/.test(text(b.content.date)))
  if (!details) return null
  const hero = visible.find((b) => b.type === 'eventHero')
  const tickets = visible.find((b) => b.type === 'tickets')

  const c = details.content
  const at = (time: string) => (/^\d{2}:\d{2}$/.test(time) ? `${c.date}T${time}:00` : null)
  const start = at(text(c.start))

  return {
    name: text(hero?.content.title) || pageTitle,
    description: richPlainText((c.body as RichText) ?? []).replace(/\s+/g, ' ').trim(),
    startDate: start ?? text(c.date),
    endDate: start ? at(text(c.end)) : null,
    venue: text(c.venue),
    address: text(c.address),
    ticketUrl: href(tickets?.content.button) || external(href(hero?.content.primary))
  }
}
