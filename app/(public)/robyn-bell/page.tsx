import { getPage } from '@/app/lib/actions/page/getPage'
import { RobynBellClient } from './RobynBellClient'
import { pageMetadata } from '@/app/lib/config/seo'
import { JsonLd } from '@/app/lib/layout/JsonLd'
import { robynBellJsonLd } from '@/app/lib/config/structured-data'

export const metadata = pageMetadata({
  title: 'Robyn Bell, Conductor',
  description: 'Meet Dr. Robyn Bell, conductor of The Pops Orchestra of Bradenton and Sarasota.',
  path: '/robyn-bell'
})

export default async function RobynBellPage() {
  const data = await getPage('robyn-bell')
  return (
    <>
      <JsonLd data={robynBellJsonLd} />
      <RobynBellClient data={data} />
    </>
  )
}
