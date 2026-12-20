import { pageMetadata } from '@/lib/config/seo'
import { StudioRoute } from '@/components/studio/StudioRoute'

export const dynamic = 'force-dynamic'

export const metadata = pageMetadata({
  title: 'Board Members',
  description: 'Meet the board members who guide The Pops Orchestra of Bradenton and Sarasota.',
  path: '/board-members'
})

export default function BoardMembersPage() {
  return <StudioRoute slug="board-members" />
}
