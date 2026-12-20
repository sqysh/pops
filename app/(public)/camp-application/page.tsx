import { pageMetadata } from '@/lib/config/seo'
import { StudioRoute } from '@/components/studio/StudioRoute'

export const dynamic = 'force-dynamic'

export const metadata = pageMetadata({
  title: 'Camping With The Pops Application',
  description: 'Apply for Camping With The Pops, a music camp for students from The Pops Orchestra of Bradenton and Sarasota.',
  path: '/camp-application'
})

/** Open while published in Studio; "page not found" while taken offline (applications closed). */
export default function CampApplicationPage() {
  return <StudioRoute slug="camp-application" />
}
