'use server'

import { buildLogMessage, getRequestContext } from '@/app/utils/parseUserAgent'
import { getActor } from '../user/getActor'
import prisma from '@/prisma/client'
import { createLog } from '@/app/utils/logHelper'
import { revalidateTag } from 'next/cache'
import { requireSuper, denied } from '@/app/lib/auth/guards'
import { refreshPublicPages } from '@/app/lib/utils/refresh-public.utils'

export async function deleteTeamMember(id: string) {
  const gate = await requireSuper()
  if (gate.ok === false) return denied(gate)

  if (!id) return { success: false, error: 'Team member ID is required' }

  const [actor, context] = await Promise.all([getActor(), getRequestContext()])

  const teamMember = await prisma.teamMember.delete({ where: { id } }).catch(() => null)
  if (!teamMember) return { success: false, error: 'Failed to delete team member' }

  await createLog(
    'info',
    await buildLogMessage(`deleted team member "${teamMember.firstName} ${teamMember.lastName}"`, actor, context),
    {
      teamMemberId: teamMember.id,
      name: `${teamMember.firstName} ${teamMember.lastName}`,
      deletedBy: actor,
      request: context
    }
  ).catch(() => null)

  revalidateTag('super-team-members', '')
  refreshPublicPages()
  return { success: true }
}
