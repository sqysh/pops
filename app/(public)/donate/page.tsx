import { pageMetadata } from '@/lib/config/seo'
import { StudioRoute } from '@/components/studio/StudioRoute'

export const metadata = pageMetadata({
  title: 'Donate',
  description: 'Support live music and music education in Sarasota and Bradenton with a donation to The Pops Orchestra.',
  path: '/donate'
})

export default function DonatePage() {
  return <StudioRoute slug="donate" />
}
