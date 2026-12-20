import { pageMetadata } from '@/lib/config/seo'
import { StudioRoute } from '@/components/studio/StudioRoute'

export const dynamic = 'force-dynamic'

export const metadata = pageMetadata({
  title: 'Our Musicians',
  description: 'Meet the professional musicians of The Pops Orchestra of Bradenton and Sarasota.',
  path: '/musicians'
})

export default function MusiciansPage() {
  return <StudioRoute slug="musicians" />
}
