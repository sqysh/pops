import { pageMetadata } from '@/lib/config/seo'
import { StudioRoute } from '@/components/studio/StudioRoute'

export const metadata = pageMetadata({
  title: 'Subscribe to Our Newsletter',
  description: 'Sign up for Pops Orchestra concert news, announcements and special offers.',
  path: '/subscribe'
})

export default function SubscribePage() {
  return <StudioRoute slug="subscribe" />
}
