import { getPage } from '@/lib/actions/page/getPage'
import { getStudioDocument } from '@/lib/actions/page/getStudioDocument'
import { getLiveData } from '@/lib/actions/page/getLiveData'
import { StudioPage } from '@/components/studio/StudioPage'
import { getTeamMemberByRole } from '@/lib/actions/team/getTeamMemberByRole'
import { MusiciansClient } from './MusiciansClient'
import { pageMetadata } from '@/lib/config/seo'

export const dynamic = 'force-dynamic'

export const metadata = pageMetadata({
  title: 'Our Musicians',
  description: 'Meet the professional musicians of The Pops Orchestra of Bradenton and Sarasota.',
  path: '/musicians'
})

export default async function MusiciansPage() {
  const studio = await getStudioDocument('musicians')
  if (studio) return <StudioPage doc={studio.doc} slug="musicians" preview={studio.preview} live={await getLiveData(studio.doc)} />

  const [data, page] = await Promise.all([getTeamMemberByRole('MUSICIAN'), getPage('musicians')])
  return <MusiciansClient data={data} content={page?.content} />
}
