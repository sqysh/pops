'use server'

import prisma from '@/prisma/client'
import { revalidateTag } from 'next/cache'
import { logActivity, staffActor } from '@/lib/utils/logActivity'
import { requireAdmin, denied } from '@/lib/auth/guards'

export async function deleteCampApplication(id: string) {
  const gate = await requireAdmin()
  if (gate.ok === false) return denied(gate)

  if (!id) return { success: false, error: 'Application ID is required' }

  const application = await prisma.campApplication
    .delete({
      where: { id },
      include: { Student: { select: { firstName: true, lastName: true } } }
    })
    .catch(() => null)

  if (!application) return { success: false, error: 'Failed to delete application' }

  const studentName = `${application.Student?.firstName ?? ''} ${application.Student?.lastName ?? ''}`.trim()
  await logActivity(staffActor(gate), 'camp.delete', `deleted the camp application from "${studentName}"`, {
    applicationId: application.id,
    studentName
  })

  revalidateTag('camp-applications', '')

  return { success: true }
}
