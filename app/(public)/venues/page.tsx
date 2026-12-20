import { notFound } from 'next/navigation'
import { pageMetadata } from '@/lib/config/seo'
import { JsonLd } from '@/lib/layout/JsonLd'
import { venuesJsonLd } from '@/lib/config/structured-data'
import { getStudioDocument } from '@/lib/actions/page/getStudioDocument'
import { getLiveData } from '@/lib/actions/page/getLiveData'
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
  return (
    <>
      {live.venues && <JsonLd data={venuesJsonLd(live.venues)} />}
      <StudioPage doc={studio.doc} slug="venues" preview={studio.preview} live={live} />
    </>
  )
}
