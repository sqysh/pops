import { getPage } from '@/app/lib/actions/page/getPage'
import { AdvertiseWithUsClient } from '@/app/(public)/advertise-with-us/AdvertiseWithUsClient'
import { pageMetadata } from '@/app/lib/config/seo'

export const metadata = pageMetadata({
  title: 'Advertise With Us',
  description: 'Advertise your business with The Pops Orchestra and reach concertgoers across Sarasota and Bradenton.',
  path: '/advertise-with-us'
})

export default async function AdvertiseWithUsPage() {
  const data = await getPage('advertise-with-us')
  return <AdvertiseWithUsClient data={data?.content} />
}
