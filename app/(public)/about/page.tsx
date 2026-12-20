import { getPage } from '@/lib/actions/page/getPage'
import { getStudioDocument } from '@/lib/actions/page/getStudioDocument'
import { StudioPage } from '@/components/studio/StudioPage'
import { AboutClient } from '@/app/(public)/about/AboutClient'
import { pageMetadata } from '@/lib/config/seo'
import { getLiveData } from '@/lib/actions/page/getLiveData'

export const metadata = pageMetadata({
  title: 'About Us',
  description:
    "Learn about The Pops Orchestra of Bradenton and Sarasota: our story, our musicians and our mission to bring live orchestral music to Florida's Cultural Coast.",
  path: '/about'
})

export default async function AboutPage() {
  const studio = await getStudioDocument('about')
  if (studio) return <StudioPage doc={studio.doc} slug="about" preview={studio.preview} live={await getLiveData(studio.doc)} />

  const data = await getPage('about')
  return <AboutClient data={data?.content} />
}
