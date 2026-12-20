import { notFound } from 'next/navigation'
import { pageMetadata } from '@/lib/config/seo'
import { JsonLd } from '@/lib/layout/JsonLd'
import { concertEventsJsonLd } from '@/lib/config/structured-data'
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
  if (!studio) notFound()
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
