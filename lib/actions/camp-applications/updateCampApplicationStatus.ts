'use server'

import { createLog } from '@/lib/utils/logHelper'
import { logActivity, staffActor } from '@/lib/utils/logActivity'
import { buildLogMessage, getRequestContext } from '@/lib/utils/parseUserAgent'
import prisma from '@/prisma/client'
import { CampStatus } from '@prisma/client'
import { revalidateTag } from 'next/cache'
import { requireStaff, denied } from '@/lib/auth/guards'

export async function updateCampApplicationStatus(id: string, status: CampStatus) {
  const gate = await requireStaff()
  if (gate.ok === false) return denied(gate)

  const context = await getRequestContext()

  const application = await prisma.campApplication
    .update({
      where: { id },
      data: { campStatus: status },
      include: { Student: true }
    })
    .catch(() => null)

  if (!application) {
    await createLog('error', await buildLogMessage(`failed to update camp application status "${id}"`, 'admin', context), {
      id,
      status,
      error: 'Prisma update failed',
      request: context
    }).catch(() => null)

    return { success: false, error: 'Failed to update application status' }
  }

  const studentName = `${application.Student?.firstName} ${application.Student?.lastName}`
  await logActivity(staffActor(gate), 'camp.status', `marked the camp application from "${studentName}" as ${status}`, {
    id,
    status,
    studentName
  })

  revalidateTag('camp-applications', '')

  return { success: true, data: application }
}
