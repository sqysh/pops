import { pageMetadata } from '@/lib/config/seo'
import { StudioRoute } from '@/components/studio/StudioRoute'

export const metadata = pageMetadata({
  title: 'Student Scholarships',
  description: 'Learn about music scholarships for students from The Pops Orchestra of Bradenton and Sarasota.',
  path: '/student-scholarships'
})

export default function StudentScholarshipsPage() {
  return <StudioRoute slug="student-scholarships" />
}
