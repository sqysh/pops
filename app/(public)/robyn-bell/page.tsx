import { getPage } from '@/lib/actions/page/getPage'
import { getStudioDocument } from '@/lib/actions/page/getStudioDocument'
import { StudioPage } from '@/components/studio/StudioPage'
import { RobynBellClient } from './RobynBellClient'
import { pageMetadata } from '@/lib/config/seo'
import { JsonLd } from '@/lib/layout/JsonLd'
import { robynBellJsonLd } from '@/lib/config/structured-data'
import { getLiveData } from '@/lib/actions/page/getLiveData'

export const metadata = pageMetadata({
  title: 'Robyn Bell, Conductor',
  description: 'Meet Dr. Robyn Bell, conductor of The Pops Orchestra of Bradenton and Sarasota.',
  path: '/robyn-bell'
})

export default async function RobynBellPage() {
  const studio = await getStudioDocument('robyn-bell')
  const data = studio ? null : await getPage('robyn-bell')
  return (
    <>
      <JsonLd data={robynBellJsonLd} />
      {studio ? <StudioPage doc={studio.doc} slug="robyn-bell" preview={studio.preview} live={await getLiveData(studio.doc)} /> : <RobynBellClient data={data} />}
    </>
  )
}
