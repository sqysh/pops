import type { CueBoxEvent, CueBoxEventInstance } from '@/app/types/cuebox.types'
import { SITE_NAME, SITE_URL, absoluteUrl } from './seo'

const SCHEMA = 'https://schema.org'

const PERFORMER = { '@type': 'PerformingGroup', name: 'The Pops Orchestra', url: SITE_URL }

/** Who we are, for the home page: the orchestra, its address and phone, and the site itself. */
export const organizationJsonLd = [
  {
    '@context': SCHEMA,
    '@type': 'PerformingGroup',
    '@id': `${SITE_URL}/#orchestra`,
    name: 'The Pops Orchestra of Bradenton and Sarasota',
    alternateName: ['The Pops Orchestra', SITE_NAME],
    url: SITE_URL,
    logo: absoluteUrl('/images/logo-2.png'),
    description:
      "The premier pops orchestra on Florida's Cultural Coast, bringing live orchestral music to Bradenton and Sarasota.",
    telephone: '+1-941-926-7677',
    email: 'info@thepopsorchestra.org',
    address: {
      '@type': 'PostalAddress',
      streetAddress: '502 3rd Ave W',
      addressLocality: 'Bradenton',
      addressRegion: 'FL',
      postalCode: '34205',
      addressCountry: 'US'
    },
    sameAs: [
      'https://www.facebook.com/ThePopsOrchestra',
      'https://www.instagram.com/thepopsorchestra/',
      'https://www.youtube.com/user/SarasotaPops1'
    ]
  },
  {
    '@context': SCHEMA,
    '@type': 'WebSite',
    '@id': `${SITE_URL}/#website`,
    name: SITE_NAME,
    url: SITE_URL,
    publisher: { '@id': `${SITE_URL}/#orchestra` }
  }
]

const AVAILABILITY: Record<string, string> = {
  ON_SALE: `${SCHEMA}/InStock`,
  PRESALE: `${SCHEMA}/PreSale`,
  SOLD_OUT: `${SCHEMA}/SoldOut`
}

/** One Event per showtime, which is what search engines list. Nothing is invented: only what CueBox sends. */
export function concertEventsJsonLd(events: CueBoxEvent[], instances: CueBoxEventInstance[]) {
  const byId = new Map(events.map((event) => [event.id, event]))

  return instances
    .filter((instance) => instance.isVisibleOnline && byId.has(instance.eventId))
    .map((instance) => {
      const event = byId.get(instance.eventId)!
      const venue = instance.venue
      const availability = AVAILABILITY[instance.status]

      return {
        '@context': SCHEMA,
        '@type': 'MusicEvent',
        name: instance.eventName || event.name,
        ...(event.descriptionPlaintext ? { description: event.descriptionPlaintext } : {}),
        startDate: instance.startsAt,
        ...(instance.endsAt ? { endDate: instance.endsAt } : {}),
        eventStatus: `${SCHEMA}/${instance.status === 'CANCELED' ? 'EventCancelled' : 'EventScheduled'}`,
        eventAttendanceMode: `${SCHEMA}/OfflineEventAttendanceMode`,
        ...(event.publicImageUrl ? { image: [event.publicImageUrl] } : {}),
        ...(venue?.name
          ? {
              location: {
                '@type': 'Place',
                name: venue.name,
                address: {
                  '@type': 'PostalAddress',
                  streetAddress: [venue.address?.line1, venue.address?.line2].filter(Boolean).join(', '),
                  addressLocality: venue.address?.city,
                  addressRegion: venue.address?.region,
                  postalCode: venue.address?.postalCode,
                  addressCountry: venue.address?.countryCode || 'US'
                }
              }
            }
          : {}),
        performer: PERFORMER,
        organizer: PERFORMER,
        ...(availability && instance.publicTicketsUrl
          ? { offers: { '@type': 'Offer', url: instance.publicTicketsUrl, availability, priceCurrency: 'USD' } }
          : {})
      }
    })
}

interface GalaInput {
  name: string
  description: string
  /** Wording as shown on the page, e.g. "Saturday, January 30, 2027". */
  dateText: string
  /** e.g. "5:00 – 8:00 p.m." */
  timeText: string
  venueName: string
  venueAddress: string
  ticketUrl: string
  path: string
}

/** "5:00 – 8:00 p.m." becomes 17:00 and 20:00 on that day. Anything else falls back to just the date. */
function galaDates(dateText: string, timeText: string) {
  const day = new Date(dateText)
  if (Number.isNaN(day.getTime())) return null

  const pad = (n: number) => String(n).padStart(2, '0')
  const date = `${day.getFullYear()}-${pad(day.getMonth() + 1)}-${pad(day.getDate())}`

  const m = timeText.match(/(\d{1,2})(?::(\d{2}))?\s*(?:–|-|to)\s*(\d{1,2})(?::(\d{2}))?\s*([ap])\.?m/i)
  if (!m) return { startDate: date }

  const endHour12 = Number(m[3]) % 12
  const pm = m[5].toLowerCase() === 'p'
  const endHour = endHour12 + (pm ? 12 : 0)
  const startHour12 = Number(m[1]) % 12
  // "11 – 2 p.m." starts in the morning; "5 – 8 p.m." starts in the afternoon
  const startHour = startHour12 + (pm && startHour12 <= endHour12 ? 12 : 0)

  return {
    startDate: `${date}T${pad(startHour)}:${m[2] ?? '00'}:00`,
    endDate: `${date}T${pad(endHour)}:${m[4] ?? '00'}:00`
  }
}

/** Bubbles Bash as an Event, built from the wording the office edits so it never drifts from the page. */
export function galaJsonLd(gala: GalaInput) {
  const dates = galaDates(gala.dateText, gala.timeText)
  if (!dates) return null

  return {
    '@context': SCHEMA,
    '@type': 'Event',
    name: gala.name,
    description: gala.description,
    ...dates,
    eventStatus: `${SCHEMA}/EventScheduled`,
    eventAttendanceMode: `${SCHEMA}/OfflineEventAttendanceMode`,
    location: { '@type': 'Place', name: gala.venueName, address: gala.venueAddress },
    organizer: PERFORMER,
    url: absoluteUrl(gala.path),
    ...(gala.ticketUrl ? { offers: { '@type': 'Offer', url: gala.ticketUrl, priceCurrency: 'USD' } } : {})
  }
}
