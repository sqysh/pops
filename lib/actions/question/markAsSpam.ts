'use server'

import { createLog } from '@/lib/utils/logHelper'
import { buildLogMessage, getRequestContext } from '@/lib/utils/parseUserAgent'
import prisma from '@/prisma/client'
import { revalidateTag } from 'next/cache'
import { requireStaff, denied } from '@/lib/auth/guards'
import { logActivity, staffActor } from '@/lib/utils/logActivity'

export async function markAsSpam(id: string) {
  const gate = await requireStaff()
  if (gate.ok === false) return denied(gate)

  const context = await getRequestContext()

  const question = await prisma.question
    .update({
      where: { id },
      data: { isSpam: true, hasResponded: true }
    })
    .catch(() => null)

  if (!question) {
    await createLog('error', await buildLogMessage(`failed to mark question "${id}" as spam`, 'admin', context), {
      id,
      error: 'Prisma update failed',
      request: context
    }).catch(() => null)

    return { success: false, error: 'Failed to mark as spam' }
  }

  await logActivity(staffActor(gate), 'question.spam', `marked the inquiry from "${question.name}" as spam`, {
    id,
    email: question.email
  })

  revalidateTag('questions', '')

  return { success: true }
}
