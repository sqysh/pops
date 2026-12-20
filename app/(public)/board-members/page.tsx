import { getPage } from '@/lib/actions/page/getPage'
import { getStudioDocument } from '@/lib/actions/page/getStudioDocument'
import { getLiveData } from '@/lib/actions/page/getLiveData'
import { StudioPage } from '@/components/studio/StudioPage'
import { getTeamMemberByRole } from '@/lib/actions/team/getTeamMemberByRole'
import { BoardMembersClient } from './BoardMembersClient'
import { pageMetadata } from '@/lib/config/seo'

export const dynamic = 'force-dynamic'

export const metadata = pageMetadata({
  title: 'Board Members',
  description: 'Meet the board members who guide The Pops Orchestra of Bradenton and Sarasota.',
  path: '/board-members'
})

export default async function BoardMembersPage() {
  const studio = await getStudioDocument('board-members')
  if (studio) return <StudioPage doc={studio.doc} slug="board-members" preview={studio.preview} live={await getLiveData(studio.doc)} />

  const [data, page] = await Promise.all([getTeamMemberByRole('BOARD_MEMBER'), getPage('board-members')])
  return <BoardMembersClient data={data} content={page?.content} />
}
