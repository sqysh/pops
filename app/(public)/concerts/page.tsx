import type { Metadata } from 'next'
import { cache } from 'react'
import prisma from '@/prisma/client'
import { JsonLd } from '@/lib/layout/JsonLd'
import { concertEventsJsonLd } from '@/lib/config/structured-data'
import { pageMetadata } from '@/lib/config/seo'
import { getStudioDocument } from '@/lib/actions/page/getStudioDocument'
import { getLiveData } from '@/lib/actions/page/getLiveData'
import { StudioPage } from '@/components/studio/StudioPage'
import { concertsOnPage } from '@/lib/utils/concert-selection'
import { ComingSoon } from './_components/ComingSoon'

export const dynamic = 'force-dynamic'

const SLUG = 'concerts'

const loadPage = cache(() =>
  Promise.all([getStudioDocument(SLUG), prisma.page.findUnique({ where: { slug: SLUG }, select: { content: true } }).catch(() => null)])
)

/** The search title follows the page's heading ("2026–27 Season Concerts"), so a new season needs no code change. */
export async function generateMetadata(): Promise<Metadata> {
  const [studio] = await loadPage()
  const header = studio?.doc.blocks.find((b) => b.type === 'pageHeader' && !b.hidden)
  const heading = String(header?.content.heading ?? '')
  const season = /\d{4}\s*[–-]\s*\d{2,4}/.exec(heading)?.[0]
  return pageMetadata({
    title: heading ? `${heading} and Tickets` : 'Concerts and Tickets',
    description: `See every ${season ? `${season} ` : ''}Pops Orchestra concert in Sarasota and Bradenton, with dates, venues and tickets.`,
    path: '/concerts'
  })
}

/**
 * Shown while published in Studio (a preview shows even while it's offline, so
 * the season can be prepared in advance); taken offline, it says the season is
 * coming soon, in the wording Studio → Site text keeps for that screen.
 */
export default async function ConcertsPage() {
  const [studio, page] = await loadPage()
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
