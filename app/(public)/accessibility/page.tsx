import { pageMetadata } from '@/lib/config/seo'
import { StudioRoute } from '@/components/studio/StudioRoute'

export const metadata = pageMetadata({
  title: 'Accessibility',
  description: 'Our commitment to making our website and our concerts accessible to everyone.',
  path: '/accessibility'
})

export default function AccessibilityPage() {
  return <StudioRoute slug="accessibility" />
}
