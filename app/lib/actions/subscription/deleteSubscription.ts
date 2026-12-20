'use server'

import { ActionResult } from '@/app/types/common.types'
import prisma from '@/prisma/client'
import { createLog } from '@/app/utils/logHelper'
import { requireAdmin, deniedResult } from '@/app/lib/auth/guards'
import { refreshPublicPages } from '@/app/lib/utils/refresh-public.utils'

export async function deleteSubscription(id: string): Promise<ActionResult> {
  const gate = await requireAdmin()
  if (gate.ok === false) return deniedResult(gate)

  const actor = gate.name

  if (!id) return { success: false, error: 'Missing subscription id' }

  try {
    await prisma.subscription.delete({ where: { id } })

    await createLog('INFO', 'Subscription deleted', { id, by: actor })

    refreshPublicPages()

    return { success: true }
  } catch (err) {
    await createLog('ERROR', 'deleteSubscription failed', { id, error: String(err) })
    return { success: false, error: 'Failed to delete subscription' }
  }
}
