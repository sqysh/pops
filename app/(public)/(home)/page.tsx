import { JsonLd } from '@/lib/layout/JsonLd'
import { organizationJsonLd } from '@/lib/config/structured-data'
import { SITE_URL } from '@/lib/config/seo'
import { StudioRoute } from '@/components/studio/StudioRoute'

export const metadata = { alternates: { canonical: SITE_URL } }

export default function HomePage() {
  return (
    <>
      <JsonLd data={organizationJsonLd} />
      <StudioRoute slug="home" />
    </>
  )
}
