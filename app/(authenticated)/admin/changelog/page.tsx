import { ChangelogClient } from './ChangelogClient'
import { requireStaffPage } from '@/lib/auth/guards'

export default async function ChangeLogPage() {
  await requireStaffPage()

  return <ChangelogClient />
}
