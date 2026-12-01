import { getPage } from '@/app/lib/actions/page/getPage'
import { RobynBellClient } from './RobynBellClient'
import { pageMetadata } from '@/app/lib/config/seo'

export const metadata = pageMetadata({
  title: 'Robyn Bell, Conductor',
  description: 'Meet Dr. Robyn Bell, conductor of The Pops Orchestra of Bradenton and Sarasota.',
  path: '/robyn-bell'
})

export default async function RobynBellPage() {
  const data = await getPage('robyn-bell')
  return <RobynBellClient data={data} />
}
