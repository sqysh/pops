import { getPage } from '@/app/lib/actions/page/getPage'
import { StudentPerformersClient } from '@/app/(public)/student-performers/StudentPerformersClient'
import { pageMetadata } from '@/app/lib/config/seo'

export const metadata = pageMetadata({
  title: 'Student Performers',
  description: 'Learn about student performance opportunities with The Pops Orchestra of Bradenton and Sarasota.',
  path: '/student-performers'
})

export default async function StudentPerformersPage() {
  const data = await getPage('student-performers')
  return <StudentPerformersClient data={data} />
}
