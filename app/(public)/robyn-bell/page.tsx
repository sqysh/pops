import { pageMetadata } from '@/lib/config/seo'
import { JsonLd } from '@/lib/layout/JsonLd'
import { robynBellJsonLd } from '@/lib/config/structured-data'
import { StudioRoute } from '@/components/studio/StudioRoute'

export const metadata = pageMetadata({
  title: 'Robyn Bell, Conductor',
  description: 'Meet Dr. Robyn Bell, conductor of The Pops Orchestra of Bradenton and Sarasota.',
  path: '/robyn-bell'
})

export default function RobynBellPage() {
  return (
    <>
      <JsonLd data={robynBellJsonLd} />
      <StudioRoute slug="robyn-bell" />
    </>
  )
}
