import { notFound } from 'next/navigation'
import { pageMetadata } from '@/lib/config/seo'
import { JsonLd } from '@/lib/layout/JsonLd'
import { venuesJsonLd } from '@/lib/config/structured-data'
import { getStudioDocument } from '@/lib/actions/page/getStudioDocument'
import { getLiveData } from '@/lib/actions/page/getLiveData'
import type { BlockContent } from '@/lib/studio/define'
import type { venues as venuesBlock } from '@/lib/studio/blocks'
import { seatTotal, type SeatMapId } from './_components/venue-maps'
import { StudioPage } from '@/components/studio/StudioPage'

export const dynamic = 'force-dynamic'

export const metadata = pageMetadata({
  title: 'Concert Venues and Seating',
  description: 'Find where The Pops Orchestra performs in Sarasota and Bradenton, with seating charts for each venue.',
  path: '/venues'
})

export default async function VenuesPage() {
  const studio = await getStudioDocument('venues')
  if (!studio) notFound()
  const live = await getLiveData(studio.doc)
  // search engines get the venues typed into the page's Venues block
  const block = studio.doc.blocks.find((b) => b.type === 'venues' && !b.hidden)
  const venues = ((block?.content as BlockContent<typeof venuesBlock> | undefined)?.items ?? []).map((v) => ({
    name: v.name.trim(),
    address: v.address,
    city: v.city,
    capacity: String(seatTotal(v.seatMap === 'none' ? undefined : (v.seatMap as SeatMapId)) ?? v.capacity),
    imageUrl: v.image.src
  }))
  return (
    <>
      {venues.length > 0 && <JsonLd data={venuesJsonLd(venues)} />}
      <StudioPage doc={studio.doc} slug="venues" preview={studio.preview} live={live} />
    </>
  )
}
