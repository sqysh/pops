'use server'

import prisma from '@/prisma/client'
import { revalidatePath } from 'next/cache'
import { requireAdmin } from '../../auth/guards'
import { createLog } from '@/lib/utils/logHelper'
import { logActivity, staffActor } from '@/lib/utils/logActivity'

export async function deleteQuestion(id: string) {
  const gate = await requireAdmin()
  if (gate.ok === false) return { success: false, error: gate.error }

  try {
    const question = await prisma.question.delete({ where: { id } })

    await logActivity(staffActor(gate), 'question.delete', `deleted the inquiry from "${question.name}"`, {
      questionId: id,
      name: question.name,
      email: question.email
    })

    revalidatePath('/admin/questions')
    revalidatePath('/admin/dashboard')

    return { success: true, data: { id } }
  } catch (error) {
    await createLog('error', 'Failed to delete inquiry', { questionId: id, error: String(error) })
    return { success: false, error: 'Could not delete this inquiry. Please try again.' }
  }
}
