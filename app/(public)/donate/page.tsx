import { getPage } from '@/app/lib/actions/page/getPage'
import DonateClient from './DonateClient'
import { pageMetadata } from '@/app/lib/config/seo'

export const metadata = pageMetadata({
  title: 'Donate',
  description: 'Support live music and music education in Sarasota and Bradenton with a donation to The Pops Orchestra.',
  path: '/donate'
})

export default async function DonatePage() {
  const page = await getPage('donate')
  return <DonateClient content={page?.content} />
}
