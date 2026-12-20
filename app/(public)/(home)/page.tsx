import { HomeClient } from '@/app/(public)/(home)/HomeClient'
import { getHomePageData } from '@/lib/actions/getHomePageData'
import { getStudioDocument } from '@/lib/actions/page/getStudioDocument'
import { getLiveData } from '@/lib/actions/page/getLiveData'
import { StudioPage } from '@/components/studio/StudioPage'
import { JsonLd } from '@/lib/layout/JsonLd'
import { organizationJsonLd } from '@/lib/config/structured-data'
import { SITE_URL } from '@/lib/config/seo'

export const metadata = { alternates: { canonical: SITE_URL } }

export default async function HomePage() {
  const studio = await getStudioDocument('home')
  if (studio)
    return (
      <>
        <JsonLd data={organizationJsonLd} />
        <StudioPage doc={studio.doc} slug="home" preview={studio.preview} live={await getLiveData(studio.doc)} />
      </>
    )

  const data = await getHomePageData()

  return (
    <>
      <JsonLd data={organizationJsonLd} />
      <HomeClient {...data} />
    </>
  )
}
