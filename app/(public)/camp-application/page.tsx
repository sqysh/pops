import { getPage } from '@/lib/actions/page/getPage'
import { getStudioDocument } from '@/lib/actions/page/getStudioDocument'
import { getLiveData } from '@/lib/actions/page/getLiveData'
import { StudioPage } from '@/components/studio/StudioPage'
import CampApplicationClient from './CampApplicationClient'
import { pageMetadata } from '@/lib/config/seo'

export const metadata = pageMetadata({
  title: 'Camping With The Pops Application',
  description: 'Apply for Camping With The Pops, a music camp for students from The Pops Orchestra of Bradenton and Sarasota.',
  path: '/camp-application'
})

export default async function CampApplicationPage() {
  const studio = await getStudioDocument('camp-application')
  if (studio) return <StudioPage doc={studio.doc} slug="camp-application" preview={studio.preview} live={await getLiveData(studio.doc)} />

  const data = await getPage('camp-application')
  return <CampApplicationClient data={data} />
}
