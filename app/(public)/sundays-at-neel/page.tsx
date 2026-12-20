import { pageMetadata } from '@/lib/config/seo'
import { JsonLd } from '@/lib/layout/JsonLd'
import { concertEventsJsonLd } from '@/lib/config/structured-data'
import { sundaysAtNeelInstances } from './selection'
import { listCueBoxEvents } from '@/lib/actions/cuebox/listCueBoxEvents'
import { listCueBoxEventInstances } from '@/lib/actions/cuebox/listCueBoxEventInstances'
import { getSubscriptions } from '@/lib/actions/subscription'
import { SUNDAYS_AT_NEEL_PREFIX } from '@/lib/constants/subscription.constants'
import { SundaysAtNeelClient } from './SundaysAtNeelClient'
import { seasonRange } from '@/lib/utils/cuebox.utils'
import prisma from '@/prisma/client'
import { PageField } from '@/types/page.types'
import { getStudioDocument } from '@/lib/actions/page/getStudioDocument'
import { getLiveData } from '@/lib/actions/page/getLiveData'
import { StudioPage } from '@/components/studio/StudioPage'
import { concertsOnPage } from '@/lib/utils/concert-selection'

export const revalidate = 3600

export const metadata = pageMetadata({
  title: 'Sundays@Neel',
  description:
    'Sunday afternoon concerts by The Pops Orchestra at Neel Performing Arts Center in Bradenton, with dates, programs and tickets.',
  path: '/sundays-at-neel'
})

export default async function SundaysAtNeelPage() {
  const studio = await getStudioDocument('sundays-at-neel')
  if (studio) {
    const live = await getLiveData(studio.doc)
    const { events, instances } = concertsOnPage(studio.doc, live)
    return (
      <>
        {/* the performances the page shows, so they can appear as event listings in search */}
        {!studio.preview && <JsonLd data={concertEventsJsonLd(events, instances)} />}
        <StudioPage doc={studio.doc} slug="sundays-at-neel" preview={studio.preview} live={live} />
      </>
    )
  }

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
