import { getPage } from '@/app/lib/actions/page/getPage'
import { AboutClient } from '@/app/(public)/about/AboutClient'
import { pageMetadata } from '@/app/lib/config/seo'

export const metadata = pageMetadata({
  title: 'About Us',
  description:
    "Learn about The Pops Orchestra of Bradenton and Sarasota: our story, our musicians and our mission to bring live orchestral music to Florida's Cultural Coast.",
  path: '/about'
})

export default async function AboutPage() {
  const data = await getPage('about')
  return <AboutClient data={data?.content} />
}
