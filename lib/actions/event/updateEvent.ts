'use server'

import { EventInput } from '@/types/entities/event'
import { getActor } from '../user/getActor'
import prisma from '@/prisma/client'
import { createLog } from '@/lib/utils/logHelper'
import { buildLogMessage, getRequestContext } from '@/lib/utils/parseUserAgent'
import { revalidateTag } from 'next/cache'
import { requireStaff, denied } from '@/lib/auth/guards'
import { refreshPublicPages } from '@/lib/utils/refresh-public.utils'

export async function updateEvent(id: string, data: EventInput) {
  const gate = await requireStaff()
  if (gate.ok === false) return denied(gate)

  if (!id) return { success: false, error: 'Event ID is required' }
  if (!data.title) return { success: false, error: 'Title is required' }
  if (!data.date) return { success: false, error: 'Date is required' }

  const [actor, context] = await Promise.all([getActor(), getRequestContext()])

  const event = await prisma.event
    .update({
      where: { id },
      data: {
        title: data.title,
        date: new Date(data.date),
        location: data.location ?? '',
        description: data.description ?? '',
        status: data.status ?? 'DRAFT'
      }
    })
    .catch(() => null)

  if (!event) return { success: false, error: 'Failed to update event' }

  await createLog('info', await buildLogMessage(`updated event "${event.title}"`, actor, context), {
    eventId: event.id,
    title: event.title,
    date: event.date,
    location: event.location,
    status: event.status,
    updatedBy: actor,
    request: context
  }).catch(() => null)

  revalidateTag('dashboard', 'default')
  refreshPublicPages()

  return { success: true, data: event }
}
