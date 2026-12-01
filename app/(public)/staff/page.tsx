import { getPage } from '@/app/lib/actions/page/getPage'
import { getTeamMemberByRole } from '@/app/lib/actions/team/getTeamMemberByRole'
import { StaffClient } from './StaffClient'
import { pageMetadata } from '@/app/lib/config/seo'

export const dynamic = 'force-dynamic'

export const metadata = pageMetadata({
  title: 'Staff',
  description: 'Meet the staff who run The Pops Orchestra of Bradenton and Sarasota.',
  path: '/staff'
})

export default async function StaffPage() {
  const [staff, page] = await Promise.all([getTeamMemberByRole('STAFF'), getPage('staff')])
  return <StaffClient staff={staff} content={page?.content} />
}
