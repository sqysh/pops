import { HomeClient } from '@/app/(public)/(home)/HomeClient'
import { getHomePageData } from '@/app/lib/actions/getHomePageData'
import { JsonLd } from '@/app/lib/layout/JsonLd'
import { organizationJsonLd } from '@/app/lib/config/structured-data'
import { SITE_URL } from '@/app/lib/config/seo'

export const metadata = { alternates: { canonical: SITE_URL } }

export default async function HomePage() {
  const data = await getHomePageData()

  return (
    <>
      <JsonLd data={organizationJsonLd} />
      <HomeClient {...data} />
    </>
  )
}
