import LogsClient from '@/app/(authenticated)/admin/super/logs/LogsClient'
import { requireSuperPage } from '@/lib/auth/guards'
import prisma from '@/prisma/client'

export default async function SuperLogsPage() {
  await requireSuperPage()

  const logs = await prisma.log
    .findMany({
      orderBy: { createdAt: 'desc' },
      take: 500
    })
    .catch(() => [])

  return <LogsClient logs={logs} />
}
