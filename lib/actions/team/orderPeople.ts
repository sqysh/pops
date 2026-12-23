'use server'

import { z } from 'zod'
import prisma from '@/prisma/client'
import { requireWriter, denied } from '@/lib/auth/guards'
import { refreshPublicPages } from '@/lib/utils/refresh-public.utils'
import { logActivity, staffActor } from '@/lib/utils/logActivity'

const orderSchema = z.object({
  role: z.enum(['BOARD_MEMBER', 'STAFF', 'MUSICIAN']),
  ids: z.array(z.string().min(1)).min(1).max(500)
})

/** Saves one group's order, from People in Studio: the ids as they now run, first to last. */
export async function orderPeople(role: string, ids: string[]) {
  const gate = await requireWriter()
  if (gate.ok === false) return denied(gate)

  const parsed = orderSchema.safeParse({ role, ids })
  if (!parsed.success) return { success: false as const, error: 'That order couldn’t be read. Reload and try again.' }

  // only people already in this group are moved
  const inGroup = await prisma.teamMember.findMany({ where: { role: parsed.data.role }, select: { id: true } }).catch(() => null)
  const known = new Set(inGroup?.map((m) => m.id))
  if (!inGroup || parsed.data.ids.some((id) => !known.has(id)))
    return { success: false as const, error: 'The list changed. Reload and try again.' }

  const saved = await prisma
    .$transaction(parsed.data.ids.map((id, i) => prisma.teamMember.update({ where: { id }, data: { displayOrder: i + 1 } })))
    .catch(() => null)
  if (!saved) return { success: false as const, error: 'The new order couldn’t be saved. Try again.' }

  await logActivity(staffActor(gate), 'person.order', `reordered the ${parsed.data.role} list in People`, {
    role: parsed.data.role,
    count: saved.length
  })

  refreshPublicPages()
  return { success: true as const }
}
