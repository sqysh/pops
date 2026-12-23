import { requireSuperPage } from '@/lib/auth/guards'
import { getDatabaseHealth } from '@/lib/actions/super/getDatabaseHealth'
import prisma from '@/prisma/client'
import SuperClient from '@/app/(authenticated)/admin/super/SuperClient'
import { ACTIVITY_WHERE, toActivity } from './activity/_lib/activity'

export default async function SuperPage() {
  await requireSuperPage()

  const [dbHealth, recent] = await Promise.all([
    getDatabaseHealth(),
    prisma.log.findMany({ where: ACTIVITY_WHERE, orderBy: { createdAt: 'desc' }, take: 8 }).catch(() => [])
  ])

  return <SuperClient dbHealth={dbHealth} recentActivity={recent.map(toActivity)} />
}
