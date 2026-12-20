import { getPage } from '@/lib/actions/page/getPage'
import { getStudioDocument } from '@/lib/actions/page/getStudioDocument'
import { StudioPage } from '@/components/studio/StudioPage'
import { StudentPerformersClient } from '@/app/(public)/student-performers/StudentPerformersClient'
import { pageMetadata } from '@/lib/config/seo'
import { getLiveData } from '@/lib/actions/page/getLiveData'

export const metadata = pageMetadata({
  title: 'Student Performers',
  description: 'Learn about student performance opportunities with The Pops Orchestra of Bradenton and Sarasota.',
  path: '/student-performers'
})

export default async function StudentPerformersPage() {
  const studio = await getStudioDocument('student-performers')
  if (studio) return <StudioPage doc={studio.doc} slug="student-performers" preview={studio.preview} live={await getLiveData(studio.doc)} />

  const data = await getPage('student-performers')
  return <StudentPerformersClient data={data} />
}
