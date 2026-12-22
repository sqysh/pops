'use server'

import prisma from '@/prisma/client'
import { getMailchimpMemberCount } from './mailchimp/getMailchimpMemberCount'
import { listCueBoxEvents } from './cuebox/listCueBoxEvents'
import { listCueBoxEventInstances } from './cuebox/listCueBoxEventInstances'
import { seasonRange } from '@/lib/utils/concerts.utils'
import { requireStaff } from '@/lib/auth/guards'

export async function getDashboardData() {
  const gate = await requireStaff()
  if (gate.ok === false) throw new Error(gate.error)

  const [
    concerts,
    instancesResult,
    pendingInquiriesCount,
    campApplicationsCount,
    news,
    mailchimpMemberCount,
    newApplicationsCount
  ] = await Promise.all([
    listCueBoxEvents().catch(() => ({ success: false as const, data: [] })),
    listCueBoxEventInstances(seasonRange()).catch(() => ({ success: false as const, data: [] })),
    prisma.question.count({ where: { hasResponded: false, isPotentialSpam: false } }).catch(() => 0),
    prisma.campApplication.count().catch(() => 0),
    prisma.news.findMany({ select: { isPublished: true } }).catch(() => []),
    getMailchimpMemberCount(),
    prisma.campApplication.count({ where: { isNew: true } })
  ])

  return {
    concerts: concerts.data,
    instances: instancesResult.data,
    pendingInquiriesCount,
    newApplicationsCount,
    campApplicationsCount,
    mailchimpCount: mailchimpMemberCount.count,
    newsCount: news.length,
    newsLiveCount: news.filter((n) => n.isPublished).length
  }
}
