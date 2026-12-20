import { getPage } from '@/lib/actions/page/getPage'
import { getStudioDocument } from '@/lib/actions/page/getStudioDocument'
import { getLiveData } from '@/lib/actions/page/getLiveData'
import { StudioPage } from '@/components/studio/StudioPage'
import { getTeamMemberByRole } from '@/lib/actions/team/getTeamMemberByRole'
import { StaffClient } from './StaffClient'
import { pageMetadata } from '@/lib/config/seo'

export const dynamic = 'force-dynamic'

export const metadata = pageMetadata({
  title: 'Staff',
  description: 'Meet the staff who run The Pops Orchestra of Bradenton and Sarasota.',
  path: '/staff'
})

export default async function StaffPage() {
  const studio = await getStudioDocument('staff')
  if (studio) return <StudioPage doc={studio.doc} slug="staff" preview={studio.preview} live={await getLiveData(studio.doc)} />

  const [staff, page] = await Promise.all([getTeamMemberByRole('STAFF'), getPage('staff')])
  return <StaffClient staff={staff} content={page?.content} />
}
