'use server'

import prisma from '@/prisma/client'
import type { UserRole } from '@prisma/client'
import { denied, requireAdmin } from '@/lib/auth/guards'
import { canChangeRole, isRole } from '@/lib/auth/permissions'
import { logActivity, staffActor } from '@/lib/utils/logActivity'

export async function updateUserRole(userId: string, role: UserRole) {
  const gate = await requireAdmin()
  if (gate.ok === false) return denied(gate)

  if (!userId) return { success: false, error: 'User ID is required' }
  if (!role) return { success: false, error: 'Role is required' }
  if (!isRole(role)) return { success: false, error: 'That is not a valid role' }

  const target = await prisma.user.findUnique({ where: { id: userId }, select: { id: true, role: true } }).catch(() => null)
  if (!target) return { success: false, error: 'User not found' }

  const verdict = canChangeRole({ id: gate.userId, role: gate.role }, { id: target.id, role: target.role }, role)
  if (verdict.allowed === false) return { success: false, error: verdict.reason }

  const user = await prisma.user
    .update({
      where: { id: userId },
      data: { role }
    })
    .catch(() => null)

  if (!user) return { success: false, error: 'Failed to update user role' }

  await logActivity(staffActor(gate), 'user.role', `changed ${user.email}'s role to ${role}`, {
    userId: user.id,
    name: `${user.firstName} ${user.lastName}`,
    email: user.email,
    previousRole: target.role,
    newRole: role
  })

  return { success: true, data: user }
}
