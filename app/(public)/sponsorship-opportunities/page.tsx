import { getPage } from '@/lib/actions/page/getPage'
import { getStudioDocument } from '@/lib/actions/page/getStudioDocument'
import { StudioPage } from '@/components/studio/StudioPage'
import { SponsorshipOpportunitiesClient } from './SponsorshipOpportunitiesClient'
import { pageMetadata } from '@/lib/config/seo'
import { getLiveData } from '@/lib/actions/page/getLiveData'

export const metadata = pageMetadata({
  title: 'Sponsorship Opportunities',
  description:
    'Sponsor a concert, a musician chair or an event with The Pops Orchestra and support live music in Sarasota and Bradenton.',
  path: '/sponsorship-opportunities'
})

export default async function SponsorshipOpportunitiesPage() {
  const studio = await getStudioDocument('sponsorship-opportunities')
  if (studio) return <StudioPage doc={studio.doc} slug="sponsorship-opportunities" preview={studio.preview} live={await getLiveData(studio.doc)} />

  const data = await getPage('sponsorship-opportunities')
  return <SponsorshipOpportunitiesClient data={data} />
}
