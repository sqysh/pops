'use server'

import { buildLogMessage, getRequestContext } from '@/lib/utils/parseUserAgent'
import { getActor } from '../user/getActor'
import prisma from '@/prisma/client'
import { createLog } from '@/lib/utils/logHelper'
import { revalidateTag } from 'next/cache'
import { requireStaff, denied } from '@/lib/auth/guards'

export async function markQuestionAsResponded(id: string) {
  const gate = await requireStaff()
  if (gate.ok === false) return denied(gate)

  if (!id) return { success: false, error: 'Question ID is required' }

  const [actor, context] = await Promise.all([getActor(), getRequestContext()])

  const question = await prisma.question
    .update({
      where: { id },
      data: { hasResponded: true }
    })
    .catch(() => null)

  if (!question) return { success: false, error: 'Failed to update question' }

  await createLog('info', await buildLogMessage(`marked inquiry from "${question.name}" as responded`, actor, context), {
    questionId: question.id,
    name: question.name,
    email: question.email,
    updatedBy: actor,
    request: context
  }).catch(() => null)

  revalidateTag('dashboard', 'default')

  return { success: true, data: question }
}
