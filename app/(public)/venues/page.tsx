import { getPage } from '@/app/lib/actions/page/getPage'
import { getVenues } from '@/app/lib/actions/venue/getVenues'
import { VenuesClient } from './VenuesClient'
import { pageMetadata } from '@/app/lib/config/seo'
import { JsonLd } from '@/app/lib/layout/JsonLd'
import { venuesJsonLd } from '@/app/lib/config/structured-data'

export const dynamic = 'force-dynamic'

export const metadata = pageMetadata({
  title: 'Concert Venues and Seating',
  description: 'Find where The Pops Orchestra performs in Sarasota and Bradenton, with seating charts for each venue.',
  path: '/venues'
})

export default async function VenuesLayout() {
  const [venues, page] = await Promise.all([getVenues(), getPage('venues')])
  return (
    <>
      <JsonLd data={venuesJsonLd(venues)} />
      <VenuesClient venues={venues} content={page?.content} />
    </>
  )
}
