import { getPage } from '@/app/lib/actions/page/getPage'
import { getTeamMemberByRole } from '@/app/lib/actions/team/getTeamMemberByRole'
import { MusiciansClient } from './MusiciansClient'
import { pageMetadata } from '@/app/lib/config/seo'

export const dynamic = 'force-dynamic'

export const metadata = pageMetadata({
  title: 'Our Musicians',
  description: 'Meet the professional musicians of The Pops Orchestra of Bradenton and Sarasota.',
  path: '/musicians'
})

export default async function MusiciansPage() {
  const [data, page] = await Promise.all([getTeamMemberByRole('MUSICIAN'), getPage('musicians')])
  return <MusiciansClient data={data} content={page?.content} />
}
