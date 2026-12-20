import { getPage } from '@/lib/actions/page/getPage'
import { getStudioDocument } from '@/lib/actions/page/getStudioDocument'
import { getLiveData } from '@/lib/actions/page/getLiveData'
import { StudioPage } from '@/components/studio/StudioPage'
import { NewsletterClient } from '@/app/(public)/subscribe/NewsletterClient'
import { pageMetadata } from '@/lib/config/seo'

export const metadata = pageMetadata({
  title: 'Subscribe to Our Newsletter',
  description: 'Sign up for Pops Orchestra concert news, announcements and special offers.',
  path: '/subscribe'
})

export default async function NewsletterPage() {
  const studio = await getStudioDocument('subscribe')
  if (studio) return <StudioPage doc={studio.doc} slug="subscribe" preview={studio.preview} live={await getLiveData(studio.doc)} />

  const data = await getPage('subscribe')
  return <NewsletterClient data={data} />
}
