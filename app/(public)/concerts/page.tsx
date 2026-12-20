import type { Metadata } from 'next'
import { cache } from 'react'
import { listCueBoxEvents } from '@/lib/actions/cuebox/listCueBoxEvents'
import ConcertsClient from './ConcertsClient'
import { listCueBoxEventInstances } from '@/lib/actions/cuebox/listCueBoxEventInstances'
import prisma from '@/prisma/client'
import { PageField } from '@/types/page.types'
import { JsonLd } from '@/lib/layout/JsonLd'
import { concertEventsJsonLd } from '@/lib/config/structured-data'
import { pageMetadata } from '@/lib/config/seo'
import { seasonRange } from '@/lib/utils/cuebox.utils'
import { getStudioDocument } from '@/lib/actions/page/getStudioDocument'
import { getLiveData } from '@/lib/actions/page/getLiveData'
import { StudioPage } from '@/components/studio/StudioPage'
import { concertsOnPage } from '@/lib/utils/concert-selection'
import { pageCopy } from '@/lib/page-content/copy'
import { pageContent } from '@/lib/constants/page-content/concerts'
import { ComingSoon } from './_components/ComingSoon'

export const dynamic = 'force-dynamic'

/** Visitors share one CueBox response for this long, so a sold out show shows within a minute. */
const CUEBOX_CACHE_SECONDS = 60

const SLUG = 'concerts'

const loadPage = cache(() =>
  Promise.all([
    getStudioDocument(SLUG),
    prisma.page.findUnique({ where: { slug: SLUG }, select: { mode: true, content: true } }).catch(() => null)
  ])
)

/** The search title follows the page's heading ("2026–27 Season Concerts"), so a new season needs no code change. */
export async function generateMetadata(): Promise<Metadata> {
  const [studio, page] = await loadPage()
  const header = studio?.doc.blocks.find((b) => b.type === 'pageHeader' && !b.hidden)
  const heading = String(header?.content.heading ?? '') || pageCopy(page?.content, pageContent).t('concerts_hero_title')
  const season = /\d{4}\s*[–-]\s*\d{2,4}/.exec(heading)?.[0]
  return pageMetadata({
    title: heading ? `${heading} and Tickets` : 'Concerts and Tickets',
    description: `See every ${season ? `${season} ` : ''}Pops Orchestra concert in Sarasota and Bradenton, with dates, venues and tickets.`,
    path: '/concerts'
  })
}

export default async function ConcertsPage() {
  const [studio, page] = await loadPage()

  // once the page is in Studio, Publish and Take offline decide whether it shows, not the switch in Settings;
  // a preview shows even while it's offline, so the season can be prepared in advance
  if (studio || page?.mode === 'BLOCKS') {
    if (!studio) return <ComingSoon content={page?.content} />
    const live = await getLiveData(studio.doc)
    const { events, instances } = concertsOnPage(studio.doc, live)
    return (
      <>
        {!studio.preview && <JsonLd data={concertEventsJsonLd(events, instances)} />}
        <StudioPage doc={studio.doc} slug={SLUG} preview={studio.preview} live={live} />
      </>
    )
  }

  const [concertsPageLive, eventsResult, instancesResult] = await Promise.all([
    prisma.siteSetting.findUnique({ where: { key: 'concertsPageLive' } }).catch(() => null),
    listCueBoxEvents({ cacheSeconds: CUEBOX_CACHE_SECONDS }).catch(() => null),
    listCueBoxEventInstances({ ...seasonRange(), cacheSeconds: CUEBOX_CACHE_SECONDS }).catch(() => null)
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
        concertsPageLive={!!concertsPageLive?.value}
        content={content}
      />
    </>
  )
}
