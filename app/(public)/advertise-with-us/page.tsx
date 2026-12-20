import { getPage } from '@/lib/actions/page/getPage'
import { getStudioDocument } from '@/lib/actions/page/getStudioDocument'
import { StudioPage } from '@/components/studio/StudioPage'
import { AdvertiseWithUsClient } from '@/app/(public)/advertise-with-us/AdvertiseWithUsClient'
import { pageMetadata } from '@/lib/config/seo'
import { getLiveData } from '@/lib/actions/page/getLiveData'

export const metadata = pageMetadata({
  title: 'Advertise With Us',
  description: 'Advertise your business with The Pops Orchestra and reach concertgoers across Sarasota and Bradenton.',
  path: '/advertise-with-us'
})

export default async function AdvertiseWithUsPage() {
  const studio = await getStudioDocument('advertise-with-us')
  if (studio) return <StudioPage doc={studio.doc} slug="advertise-with-us" preview={studio.preview} live={await getLiveData(studio.doc)} />

  const data = await getPage('advertise-with-us')
  return <AdvertiseWithUsClient data={data?.content} />
}
