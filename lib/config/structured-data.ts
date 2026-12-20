import type { CueBoxEvent, CueBoxEventInstance } from '@/types/cuebox.types'
import { SITE_NAME, SITE_URL, absoluteUrl } from './seo'
import { publicUrlProblem } from '@/lib/page-content/url'
import type { PageDocument } from '@/lib/studio/document'
import { eventListing } from '@/lib/studio/event-listing'

const SCHEMA = 'https://schema.org'

/** The orchestra as other entries refer to it: the same @id as the home page's full entry. */
const PERFORMER = { '@type': 'PerformingGroup', '@id': `${SITE_URL}/#orchestra`, name: SITE_NAME, url: SITE_URL }

/** Who we are, for the home page: the orchestra, its address and phone, and the site itself. */
export const organizationJsonLd = [
  {
    '@context': SCHEMA,
    '@type': 'PerformingGroup',
    '@id': `${SITE_URL}/#orchestra`,
    name: SITE_NAME,
    // people search for both orders
    alternateName: ['The Pops Orchestra', 'The Pops Orchestra of Sarasota and Bradenton'],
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

/** An event page made in Studio (Bubbles Bash, a summer gala), from what the page itself says. */
export function studioEventJsonLd(doc: PageDocument, title: string, path: string) {
  const event = eventListing(doc, title)
  if (!event) return null

  return {
    '@context': SCHEMA,
    '@type': 'Event',
    name: event.name,
    description: event.description,
    startDate: event.startDate,
    ...(event.endDate ? { endDate: event.endDate } : {}),
    eventStatus: `${SCHEMA}/EventScheduled`,
    eventAttendanceMode: `${SCHEMA}/OfflineEventAttendanceMode`,
    location: { '@type': 'Place', name: event.venue, address: event.address },
    organizer: PERFORMER,
    url: absoluteUrl(path),
    ...(event.ticketUrl && !publicUrlProblem(event.ticketUrl) ? { offers: { '@type': 'Offer', url: event.ticketUrl, priceCurrency: 'USD' } } : {})
  }
}

/** Dr. Robyn Bell, for her page, tied to the orchestra she conducts. */
export const robynBellJsonLd = {
  '@context': SCHEMA,
  '@type': 'Person',
  '@id': `${SITE_URL}/robyn-bell#person`,
  name: 'Robyn Bell',
  honorificPrefix: 'Dr.',
  jobTitle: 'Conductor',
  url: absoluteUrl('/robyn-bell'),
  worksFor: PERFORMER
}

interface VenueInput {
  name: string
  /** Stored as one line, e.g. "5840 26th St W, Bradenton, FL 34207". */
  address: string
  city: string
  capacity: string
  imageUrl: string
}

/** Each venue as a theater with its address and seats, for local searches. */
export function venuesJsonLd(venues: VenueInput[]) {
  return venues
    .filter((venue) => venue.name)
    .map((venue) => {
      const parts = venue.address.match(/^(.*?),\s*([^,]+),\s*([A-Z]{2})\s+(\d{5})$/)
      const seats = Number(venue.capacity)

      return {
        '@context': SCHEMA,
        '@type': 'PerformingArtsTheater',
        name: venue.name,
        url: absoluteUrl('/venues'),
        address: {
          '@type': 'PostalAddress',
          ...(parts
            ? { streetAddress: parts[1], addressLocality: parts[2], addressRegion: parts[3], postalCode: parts[4] }
            : { streetAddress: venue.address, addressLocality: venue.city, addressRegion: 'FL' }),
          addressCountry: 'US'
        },
        ...(Number.isInteger(seats) && seats > 0 ? { maximumAttendeeCapacity: seats } : {}),
        ...(venue.imageUrl ? { image: venue.imageUrl } : {})
      }
    })
}

interface ArticleInput {
  id: string
  title: string
  excerpt: string
  imageUrl: string
  createdAt: Date
  updatedAt: Date
}

/** A news post, written and published by the orchestra. */
export function newsArticleJsonLd(article: ArticleInput) {
  const url = absoluteUrl(`/news/${article.id}`)
  return {
    '@context': SCHEMA,
    '@type': 'NewsArticle',
    headline: article.title.slice(0, 110),
    ...(article.excerpt ? { description: article.excerpt } : {}),
    ...(article.imageUrl ? { image: [article.imageUrl] } : {}),
    datePublished: article.createdAt.toISOString(),
    dateModified: article.updatedAt.toISOString(),
    mainEntityOfPage: url,
    url,
    author: PERFORMER,
    publisher: { ...PERFORMER, logo: absoluteUrl('/images/logo-2.png') }
  }
}
