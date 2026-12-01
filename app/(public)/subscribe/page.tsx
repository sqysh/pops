import { getPage } from '@/app/lib/actions/page/getPage'
import { NewsletterClient } from '@/app/(public)/subscribe/NewsletterClient'
import { pageMetadata } from '@/app/lib/config/seo'

export const metadata = pageMetadata({
  title: 'Subscribe to Our Newsletter',
  description: 'Sign up for Pops Orchestra concert news, announcements and special offers.',
  path: '/subscribe'
})

export default async function NewsletterPage() {
  const data = await getPage('subscribe')
  return <NewsletterClient data={data} />
}
