import { pageMetadata } from '@/lib/config/seo'
import { StudioRoute } from '@/components/studio/StudioRoute'

export const metadata = pageMetadata({
  title: 'Sponsorship Opportunities',
  description:
    'Sponsor a concert, a musician chair or an event with The Pops Orchestra and support live music in Sarasota and Bradenton.',
  path: '/sponsorship-opportunities'
})

export default function SponsorshipOpportunitiesPage() {
  return <StudioRoute slug="sponsorship-opportunities" />
}
