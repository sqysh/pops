import type { CueBoxEvent, CueBoxEventInstance } from '@/types/cuebox.types'
import type { PageDocument } from '@/lib/studio/document'
import type { LiveData } from '@/lib/studio/live'
import { sundaysAtNeelInstances } from '@/app/(public)/sundays-at-neel/selection'

export interface ListedConcert {
  event: CueBoxEvent
  instances: CueBoxEventInstance[]
}

const byStart = (a: CueBoxEventInstance, b: CueBoxEventInstance) =>
  new Date(a.startsAt).getTime() - new Date(b.startsAt).getTime()

/**
 * The concerts a Concerts block lists, each with the performances it shows:
 * "all" is every concert on sale and visible in CueBox, in CueBox's order, as
 * the concerts page lists them; "sundays" is the Sundays@Neel series in date
 * order, as its page lists them; "season" is all but that series.
 */
export function selectConcerts(events: CueBoxEvent[], instances: CueBoxEventInstance[], source: string): ListedConcert[] {
  const series = sundaysAtNeelInstances(events, instances).sort(byStart)
  if (source === 'sundays') {
    return [...new Set(series.map((i) => i.eventId))].flatMap((id) => {
      const event = events.find((e) => e.id === id)
      return event ? [{ event, instances: series.filter((i) => i.eventId === id) }] : []
    })
  }
  const inSeries = new Set(series.map((i) => i.eventId))
  return events
    .filter((e) => e.status === 'ON_SALE' && e.isVisibleOnline && (source !== 'season' || !inSeries.has(e.id)))
    .map((event) => ({ event, instances: instances.filter((i) => i.eventId === event.id) }))
}

/** A Concerts block's concerts, without those it leaves out, cut to its "How many". */
export function blockConcerts(content: Record<string, unknown>, live: LiveData | undefined): ListedConcert[] {
  const skip = (Array.isArray(content.skip) ? content.skip : []).map((w) => String(w).trim().toLowerCase()).filter(Boolean)
  const listed = selectConcerts(live?.concerts?.events ?? [], live?.concerts?.instances ?? [], String(content.source)).filter(
    ({ event }) => !skip.some((w) => event.name.toLowerCase().includes(w))
  )
  const limit = Number(content.limit)
  return limit > 0 ? listed.slice(0, limit) : listed
}

/** Every concert the page's visible Concerts blocks list, for its search-engine event listings. */
export function concertsOnPage(doc: PageDocument, live: LiveData | undefined) {
  const listed = doc.blocks.filter((b) => b.type === 'concerts' && !b.hidden).flatMap((b) => blockConcerts(b.content, live))
  const events = [...new Map(listed.map((c) => [c.event.id, c.event])).values()]
  const instances = [...new Map(listed.flatMap((c) => c.instances).map((i) => [i.id, i])).values()]
  return { events, instances }
}

const TIMEZONE = 'America/New_York'
const part = (iso: string, options: Intl.DateTimeFormatOptions) => new Date(iso).toLocaleDateString('en-US', { timeZone: TIMEZONE, ...options })

/** A concert's performances as the season lineup prints them: "February 13–15", or "February 28 – March 1" across months. */
export function performanceDates(instances: CueBoxEventInstance[]): string {
  if (!instances.length) return ''
  const sorted = [...instances].sort(byStart)
  const [first, last] = [sorted[0].startsAt, sorted[sorted.length - 1].startsAt]
  const [month1, day1] = [part(first, { month: 'long' }), part(first, { day: 'numeric' })]
  const [month2, day2] = [part(last, { month: 'long' }), part(last, { day: 'numeric' })]
  if (month1 === month2) return day1 === day2 ? `${month1} ${day1}` : `${month1} ${day1}–${day2}`
  return `${month1} ${day1} – ${month2} ${day2}`
}

/** Performances still to come that visitors may see. */
export const upcoming = (instances: CueBoxEventInstance[], now = Date.now()) =>
  instances.filter((i) => i.isVisibleOnline && new Date(i.startsAt).getTime() >= now).sort(byStart)
