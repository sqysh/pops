'use server'

import prisma from '@/prisma/client'
import { createLog } from '@/lib/utils/logHelper'
import { getActor } from '../user/getActor'
import { buildLogMessage, getRequestContext } from '@/lib/utils/parseUserAgent'
import { revalidateTag } from 'next/cache'
import { denied, requireSuper } from '@/lib/auth/guards'
import { refreshPublicPages } from '@/lib/utils/refresh-public.utils'

export async function deleteVenue(id: string) {
  const gate = await requireSuper()
  if (gate.ok === false) return denied(gate)

  if (!id) return { success: false, error: 'Venue ID is required' }

  const [actor, context] = await Promise.all([getActor(), getRequestContext()])

  const venue = await prisma.venue.delete({ where: { id } }).catch(() => null)

  if (!venue) return { success: false, error: 'Failed to delete venue' }

  await createLog('info', await buildLogMessage(`deleted venue "${venue.name}"`, actor, context), {
    venueId: venue.id,
    name: venue.name,
    city: venue.city,
    address: venue.address,
    deletedBy: actor,
    request: context
  }).catch(() => null)

  revalidateTag('super-venues', '')
  refreshPublicPages()
  return { success: true }
}
