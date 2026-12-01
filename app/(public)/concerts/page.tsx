import { listCueBoxEvents } from '@/app/lib/actions/cuebox/listCueBoxEvents'
import ConcertsClient from './ConcertsClient'
import { listCueBoxEventInstances } from '@/app/lib/actions/cuebox/listCueBoxEventInstances'
import prisma from '@/prisma/client'
import { PageField } from '@/app/types/page.types'
import { JsonLd } from '@/app/lib/layout/JsonLd'
import { concertEventsJsonLd } from '@/app/lib/config/structured-data'
import { pageMetadata } from '@/app/lib/config/seo'

export const dynamic = 'force-dynamic'

/** Visitors share one CueBox response for this long, so a sold out show shows within a minute. */
const CUEBOX_CACHE_SECONDS = 60

export const metadata = pageMetadata({
  title: '2026–27 Season Concerts and Tickets',
  description: 'See every 2026–27 Pops Orchestra concert in Sarasota and Bradenton, with dates, venues and tickets.',
  path: '/concerts'
})

export default async function ConcertsPage() {
  const [concertsPageLive, page, eventsResult, instancesResult] = await Promise.all([
    prisma.siteSetting.findUnique({ where: { key: 'concertsPageLive' } }).catch(() => null),
    prisma.page.findUnique({ where: { slug: 'concerts' } }).catch(() => null),
    listCueBoxEvents({ cacheSeconds: CUEBOX_CACHE_SECONDS }).catch(() => null),
    listCueBoxEventInstances({
      startsAtFrom: '2026-01-01T00:00:00.000Z',
      startsAtTo: '2027-12-31T00:00:00.000Z',
      cacheSeconds: CUEBOX_CACHE_SECONDS
    }).catch(() => null)
  ])

  // CueBox being down is not the same as having no concerts: the page says which
  const loadFailed = !eventsResult?.success
  const events = (eventsResult?.data ?? []).filter((e) => e.status === 'ON_SALE' && e.isVisibleOnline)
  const instances = instancesResult?.data ?? []

  const content = (page?.content as unknown as PageField[]) ?? []

  return (
    <>
      {concertsPageLive?.value && <JsonLd data={concertEventsJsonLd(events, instances)} />}
      <ConcertsClient
        instances={instances}
        events={events}
        loadFailed={loadFailed}
        concertsPageLive={concertsPageLive?.value ?? false}
        content={content}
      />
    </>
  )
}
