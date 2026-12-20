import { pageMetadata } from '@/lib/config/seo'
import { StudioRoute } from '@/components/studio/StudioRoute'

export const dynamic = 'force-dynamic'

export const metadata = pageMetadata({
  title: 'Staff',
  description: 'Meet the staff who run The Pops Orchestra of Bradenton and Sarasota.',
  path: '/staff'
})

export default function StaffPage() {
  return <StudioRoute slug="staff" />
}
