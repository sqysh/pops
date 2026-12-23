'use server'

import prisma from '@/prisma/client'
import { revalidateTag } from 'next/cache'
import { denied, requireSuper } from '@/lib/auth/guards'
import { canDeleteUser } from '@/lib/auth/permissions'
import { logActivity, staffActor } from '@/lib/utils/logActivity'

export async function deleteUser(id: string) {
  const gate = await requireSuper()
  if (gate.ok === false) return denied(gate)

  if (!id) return { success: false, error: 'User ID is required' }

  const [target, superUserCount] = await Promise.all([
    prisma.user.findUnique({ where: { id }, select: { id: true, role: true } }).catch(() => null),
    prisma.user.count({ where: { role: 'SUPER_USER' } }).catch(() => 0)
  ])
  if (!target) return { success: false, error: 'User not found' }

  const verdict = canDeleteUser({ id: gate.userId, role: gate.role }, { id: target.id, role: target.role }, superUserCount)
  if (verdict.allowed === false) return { success: false, error: verdict.reason }

  const user = await prisma.user.delete({ where: { id } }).catch(() => null)

  if (!user) return { success: false, error: 'Failed to delete user' }

  await logActivity(staffActor(gate), 'user.delete', `deleted the account for ${user.email}`, {
    userId: user.id,
    name: `${user.firstName} ${user.lastName}`,
    email: user.email,
    role: user.role
  })

  revalidateTag('super-users', '')
  return { success: true }
}
