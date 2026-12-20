import { pageMetadata } from '@/lib/config/seo'
import { StudioRoute } from '@/components/studio/StudioRoute'

export const metadata = pageMetadata({
  title: 'News',
  description: 'The latest news and announcements from The Pops Orchestra of Bradenton and Sarasota.',
  path: '/news'
})

export default function NewsPage() {
  return <StudioRoute slug="news" />
}
