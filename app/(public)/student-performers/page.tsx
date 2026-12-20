import { pageMetadata } from '@/lib/config/seo'
import { StudioRoute } from '@/components/studio/StudioRoute'

export const metadata = pageMetadata({
  title: 'Student Performers',
  description: 'Learn about student performance opportunities with The Pops Orchestra of Bradenton and Sarasota.',
  path: '/student-performers'
})

export default function StudentPerformersPage() {
  return <StudioRoute slug="student-performers" />
}
