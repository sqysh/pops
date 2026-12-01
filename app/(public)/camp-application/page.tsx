import { getPage } from '@/app/lib/actions/page/getPage'
import CampApplicationClient from './CampApplicationClient'
import { pageMetadata } from '@/app/lib/config/seo'

export const metadata = pageMetadata({
  title: 'Camping With The Pops Application',
  description: 'Apply for Camping With The Pops, a music camp for students from The Pops Orchestra of Bradenton and Sarasota.',
  path: '/camp-application'
})

export default async function CampApplicationPage() {
  const data = await getPage('camp-application')
  return <CampApplicationClient data={data} />
}
