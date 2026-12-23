'use server'

import prisma from '@/prisma/client'
import { requireStudio, denied } from '@/lib/auth/guards'
import { canTouchTeamMember } from '@/lib/auth/permissions'
import { refreshPublicPages } from '@/lib/utils/refresh-public.utils'
import { logActivity, staffActor } from '@/lib/utils/logActivity'

/** Deletes a person for good, from Studio's People editor. Only Studio's users may; admins can hide someone instead. */
export async function deletePerson(id: string) {
  const gate = await requireStudio()
  if (gate.ok === false) return denied(gate)

  if (!id) return { success: false, error: 'Team member ID is required' }
  const verdict = canTouchTeamMember(gate.role, id)
  if (verdict.allowed === false) return { success: false, error: verdict.reason }

  const teamMember = await prisma.teamMember.delete({ where: { id } }).catch(() => null)
  if (!teamMember) return { success: false, error: 'Failed to delete team member' }

  const name = `${teamMember.firstName} ${teamMember.lastName}`
  await logActivity(staffActor(gate), 'person.delete', `deleted "${name}" from People`, { teamMemberId: teamMember.id, name })

  refreshPublicPages()
  return { success: true }
}
