import { getPage } from '@/app/lib/actions/page/getPage'
import { getTeamMemberByRole } from '@/app/lib/actions/team/getTeamMemberByRole'
import { BoardMembersClient } from './BoardMembersClient'
import { pageMetadata } from '@/app/lib/config/seo'

export const dynamic = 'force-dynamic'

export const metadata = pageMetadata({
  title: 'Board Members',
  description: 'Meet the board members who guide The Pops Orchestra of Bradenton and Sarasota.',
  path: '/board-members'
})

export default async function BoardMembersPage() {
  const [data, page] = await Promise.all([getTeamMemberByRole('BOARD_MEMBER'), getPage('board-members')])
  return <BoardMembersClient data={data} content={page?.content} />
}
