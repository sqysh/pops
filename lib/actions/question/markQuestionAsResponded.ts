'use server'

import prisma from '@/prisma/client'
import { revalidateTag } from 'next/cache'
import { requireStaff, denied } from '@/lib/auth/guards'
import { logActivity, staffActor } from '@/lib/utils/logActivity'

export async function markQuestionAsResponded(id: string) {
  const gate = await requireStaff()
  if (gate.ok === false) return denied(gate)

  if (!id) return { success: false, error: 'Question ID is required' }

  const question = await prisma.question
    .update({
      where: { id },
      data: { hasResponded: true }
    })
    .catch(() => null)

  if (!question) return { success: false, error: 'Failed to update question' }

  await logActivity(staffActor(gate), 'question.responded', `marked the inquiry from "${question.name}" as responded`, {
    questionId: question.id,
    name: question.name,
    email: question.email
  })

  revalidateTag('dashboard', 'default')

  return { success: true, data: question }
}
