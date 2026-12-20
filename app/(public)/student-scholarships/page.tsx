import { getPage } from '@/lib/actions/page/getPage'
import { getStudioDocument } from '@/lib/actions/page/getStudioDocument'
import { StudioPage } from '@/components/studio/StudioPage'
import { StudentScholarshipsClient } from '@/app/(public)/student-scholarships/StudentScholarshipsClient'
import { pageMetadata } from '@/lib/config/seo'
import { getLiveData } from '@/lib/actions/page/getLiveData'

export const metadata = pageMetadata({
  title: 'Student Scholarships',
  description: 'Learn about music scholarships for students from The Pops Orchestra of Bradenton and Sarasota.',
  path: '/student-scholarships'
})

export default async function StudentScholarshipsPage() {
  const studio = await getStudioDocument('student-scholarships')
  if (studio) return <StudioPage doc={studio.doc} slug="student-scholarships" preview={studio.preview} live={await getLiveData(studio.doc)} />

  const data = await getPage('student-scholarships')
  return <StudentScholarshipsClient data={data} />
}
