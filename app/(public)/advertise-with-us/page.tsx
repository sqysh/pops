import { pageMetadata } from '@/lib/config/seo'
import { StudioRoute } from '@/components/studio/StudioRoute'

export const metadata = pageMetadata({
  title: 'Advertise With Us',
  description: 'Advertise your business with The Pops Orchestra and reach concertgoers across Sarasota and Bradenton.',
  path: '/advertise-with-us'
})

export default function AdvertiseWithUsPage() {
  return <StudioRoute slug="advertise-with-us" />
}
