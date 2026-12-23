import ActivityClient from '@/app/(authenticated)/admin/super/activity/ActivityClient'
import { requireSuperPage } from '@/lib/auth/guards'
import prisma from '@/prisma/client'
import { ACTIVITY_WHERE, toActivity } from './_lib/activity'

export default async function SuperActivityPage() {
  await requireSuperPage()

  const logs = await prisma.log
    .findMany({
      where: ACTIVITY_WHERE,
      orderBy: { createdAt: 'desc' },
      take: 1000
    })
    .catch(() => [])

  return <ActivityClient entries={logs.map(toActivity)} />
}
