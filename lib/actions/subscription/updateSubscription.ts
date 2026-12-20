'use server'

import { ISubscription, ISubscriptionInput } from '@/types/entities/subscription.types'
import { serialize, validate } from '../../utils/subscription.utils'
import prisma from '@/prisma/client'
import { createLog } from '@/lib/utils/logHelper'
import { ActionResult } from '@/types/common.types'
import { requireStaff, deniedResult } from '@/lib/auth/guards'
import { refreshPublicPages } from '@/lib/utils/refresh-public.utils'

export async function updateSubscription(id: string, input: ISubscriptionInput): Promise<ActionResult<ISubscription>> {
  const gate = await requireStaff()
  if (gate.ok === false) return deniedResult(gate)

  const actor = gate.name

  if (!id) return { success: false, error: 'Missing subscription id' }

  const validationError = validate(input)
  if (validationError) return { success: false, error: validationError }

  // Drop empty tier rows so blanks don't render on the public page
  const pricingTiers = input.pricingTiers
    .map((t) => ({ label: t.label.trim(), price: t.price.trim() }))
    .filter((t) => t.label || t.price)

  try {
    const updated = await prisma.subscription.update({
      where: { id },
      data: {
        name: input.name.trim(),
        type: input.type,
        status: input.status,
        isVisible: input.isVisible,
        publicUrl: input.publicUrl.trim(),
        cueboxEditUrl: input.cueboxEditUrl.trim(),
        tagline: input.tagline.trim() || null,
        description: input.description.trim() || null,
        pricingTiers
      }
    })

    await createLog('INFO', 'Subscription updated', {
      id: updated.id,
      name: updated.name,
      by: actor
    })

    refreshPublicPages()

    return { success: true, data: serialize(updated) }
  } catch (err) {
    await createLog('ERROR', 'updateSubscription failed', { id, error: String(err) })
    return { success: false, error: 'Failed to update subscription' }
  }
}
