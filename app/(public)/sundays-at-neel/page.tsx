import { pageMetadata } from '@/app/lib/config/seo'
import { JsonLd } from '@/app/lib/layout/JsonLd'
import { concertEventsJsonLd } from '@/app/lib/config/structured-data'
import { sundaysAtNeelInstances } from './selection'
import { listCueBoxEvents } from '@/app/lib/actions/cuebox/listCueBoxEvents'
import { listCueBoxEventInstances } from '@/app/lib/actions/cuebox/listCueBoxEventInstances'
import { getSubscriptions } from '@/app/lib/actions/subscription'
import { SUNDAYS_AT_NEEL_PREFIX } from '@/app/lib/constants/subscription.constants'
import { SundaysAtNeelClient } from './SundaysAtNeelClient'
import prisma from '@/prisma/client'
import { PageField } from '@/app/types/page.types'

export const revalidate = 3600

export const metadata = pageMetadata({
  title: 'Sundays@Neel',
  description:
    'Sunday afternoon concerts by The Pops Orchestra at Neel Performing Arts Center in Bradenton, with dates, programs and tickets.',
  path: '/sundays-at-neel'
})

/** CueBox caps the range at two years. Anchor it to now so it doesn't go stale. */
function seasonRange() {
  const now = new Date()
  return {
    startsAtFrom: new Date(Date.UTC(now.getUTCFullYear(), 0, 1)).toISOString(),
    startsAtTo: new Date(Date.UTC(now.getUTCFullYear() + 1, 11, 31)).toISOString()
  }
}

export default async function SundaysAtNeelPage() {
  const [events, instances, subs, page] = await Promise.all([
    listCueBoxEvents({ cacheSeconds: 60 }).catch(() => ({ success: false as const, data: [] })),
    listCueBoxEventInstances({ ...seasonRange(), cacheSeconds: 60 }).catch(() => ({ success: false as const, data: [] })),
    getSubscriptions().catch(() => ({ success: false as const, data: [] })),
    prisma.page.findUnique({ where: { slug: 'sundays-at-neel' } }).catch(() => null)
  ])

  // same rule as the admin states: On Sale and visible
  const subscriptions = (subs.data ?? []).filter(
    (sub) => sub.isVisible && sub.status === 'ON_SALE' && sub.name.startsWith(SUNDAYS_AT_NEEL_PREFIX)
  )

  const content = (page?.content as unknown as PageField[]) ?? []
  const concerts = events.data ?? []
  const performances = instances.data ?? []

  return (
    <>
      {/* the same performances the page shows, so they can appear as event listings in search */}
      <JsonLd data={concertEventsJsonLd(concerts, sundaysAtNeelInstances(concerts, performances))} />
      <SundaysAtNeelClient concerts={concerts} instances={performances} subscriptions={subscriptions} content={content} />
    </>
  )
}
