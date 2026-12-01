import { getPage } from '@/app/lib/actions/page/getPage'
import { SponsorshipOpportunitiesClient } from './SponsorshipOpportunitiesClient'
import { pageMetadata } from '@/app/lib/config/seo'

export const metadata = pageMetadata({
  title: 'Sponsorship Opportunities',
  description:
    'Sponsor a concert, a musician chair or an event with The Pops Orchestra and support live music in Sarasota and Bradenton.',
  path: '/sponsorship-opportunities'
})

export default async function SponsorshipOpportunitiesPage() {
  const data = await getPage('sponsorship-opportunities')
  return <SponsorshipOpportunitiesClient data={data} />
}
