import { getPage } from '@/lib/actions/page/getPage'
import { getStudioDocument } from '@/lib/actions/page/getStudioDocument'
import { StudioPage } from '@/components/studio/StudioPage'
import DonateClient from './DonateClient'
import { pageMetadata } from '@/lib/config/seo'
import { getLiveData } from '@/lib/actions/page/getLiveData'

export const metadata = pageMetadata({
  title: 'Donate',
  description: 'Support live music and music education in Sarasota and Bradenton with a donation to The Pops Orchestra.',
  path: '/donate'
})

export default async function DonatePage() {
  const studio = await getStudioDocument('donate')
  if (studio) return <StudioPage doc={studio.doc} slug="donate" preview={studio.preview} live={await getLiveData(studio.doc)} />

  const page = await getPage('donate')
  return <DonateClient content={page?.content} />
}
