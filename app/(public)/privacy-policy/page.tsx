import { pageMetadata } from '@/lib/config/seo'
import { StudioRoute } from '@/components/studio/StudioRoute'

export const metadata = pageMetadata({
  title: 'Privacy Policy',
  description: 'How The Pops Orchestra collects, uses and protects your information.',
  path: '/privacy-policy'
})

export default function PrivacyPolicyPage() {
  return <StudioRoute slug="privacy-policy" />
}
