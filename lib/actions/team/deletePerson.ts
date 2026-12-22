'use server'

import { buildLogMessage, getRequestContext } from '@/lib/utils/parseUserAgent'
import { getActor } from '../user/getActor'
import prisma from '@/prisma/client'
import { createLog } from '@/lib/utils/logHelper'
import { requireStudio, denied } from '@/lib/auth/guards'
import { canTouchTeamMember } from '@/lib/auth/permissions'
import { refreshPublicPages } from '@/lib/utils/refresh-public.utils'

/** Deletes a person for good, from Studio's People editor. Only Studio's users may; admins can hide someone instead. */
export async function deletePerson(id: string) {
  const gate = await requireStudio()
  if (gate.ok === false) return denied(gate)

  if (!id) return { success: false, error: 'Team member ID is required' }
  const verdict = canTouchTeamMember(gate.role, id)
  if (verdict.allowed === false) return { success: false, error: verdict.reason }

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

  refreshPublicPages()
  return { success: true }
}
