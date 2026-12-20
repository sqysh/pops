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
import { readDocument } from '@/lib/studio/document'

export const dynamic = 'force-dynamic'

const SLUG = 'concerts'

const loadPage = cache(() =>
  Promise.all([
    getStudioDocument(SLUG),
    prisma.page.findUnique({ where: { slug: SLUG }, select: { draft: true } }).catch(() => null)
  ])
)

/** The offline screen's wording, from the Concerts block in the page's draft (a blank line keeps the usual wording). */
function offlineWording(draft: unknown) {
  const block = (draft ? readDocument(draft).doc : null)?.blocks.find((b) => b.type === 'concerts' && b.variant.layout === 'rows')
  const c = block?.content ?? {}
  return [
    { id: 'concerts_soon_eyebrow', value: c.soonEyebrow },
    { id: 'concerts_soon_heading', value: c.soonHeading },
    { id: 'concerts_soon_message', value: c.soonMessage },
    { id: 'concerts_soon_button', value: c.soonButton }
  ].filter((f) => typeof f.value === 'string' && f.value.trim())
}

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
 * coming soon, in the wording set on the page's Concerts block.
 */
export default async function ConcertsPage() {
  const [studio, page] = await loadPage()
  if (!studio) return <ComingSoon content={offlineWording(page?.draft)} />

  const live = await getLiveData(studio.doc)
  const { events, instances } = concertsOnPage(studio.doc, live)
  return (
    <>
      {!studio.preview && <JsonLd data={concertEventsJsonLd(events, instances)} />}
      <StudioPage doc={studio.doc} slug={SLUG} preview={studio.preview} live={live} />
    </>
  )
}
