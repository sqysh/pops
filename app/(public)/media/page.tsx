import { pageMetadata } from '@/lib/config/seo'
import { StudioRoute } from '@/components/studio/StudioRoute'

export const metadata = pageMetadata({
  title: 'Media',
  description: 'Watch and listen to The Pops Orchestra of Bradenton and Sarasota.',
  path: '/media'
})

export default function MediaPage() {
  return <StudioRoute slug="media" />
}
