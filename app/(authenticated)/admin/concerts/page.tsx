import { listCueBoxEventInstances } from '@/lib/actions/cuebox/listCueBoxEventInstances'
import { listCueBoxEvents } from '@/lib/actions/cuebox/listCueBoxEvents'
import { seasonRange } from '@/lib/utils/concerts.utils'
import { AdminConcertsClient } from './AdminConcertsClient'
import { requireStaffPage } from '@/lib/auth/guards'

export default async function AdminConcertsPage() {
  await requireStaffPage()

  const [concerts, instances] = await Promise.all([
    listCueBoxEvents().catch(() => ({ success: false as const, data: [] })),
    listCueBoxEventInstances(seasonRange()).catch(() => ({ success: false as const, data: [] }))
  ])
  return <AdminConcertsClient concerts={concerts.data} instances={instances.data} />
}
