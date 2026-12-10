import { getPage } from '@/lib/actions/page/getPage'
import { StudentScholarshipsClient } from '@/app/(public)/student-scholarships/StudentScholarshipsClient'
import { pageMetadata } from '@/lib/config/seo'

export const metadata = pageMetadata({
  title: 'Student Scholarships',
  description: 'Learn about music scholarships for students from The Pops Orchestra of Bradenton and Sarasota.',
  path: '/student-scholarships'
})

export default async function StudentScholarshipsPage() {
  const data = await getPage('student-scholarships')
  return <StudentScholarshipsClient data={data} />
}
