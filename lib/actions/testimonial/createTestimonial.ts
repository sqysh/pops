'use server'

import { createLog } from '@/lib/utils/logHelper'
import { getActor } from '../user/getActor'
import prisma from '@/prisma/client'
import { TestimonialInput } from '@/types/entities/testimonial'
import { buildLogMessage, getRequestContext } from '@/lib/utils/parseUserAgent'
import { requireStaff, denied } from '@/lib/auth/guards'
import { refreshPublicPages } from '@/lib/utils/refresh-public.utils'

export async function createTestimonial(data: TestimonialInput) {
  const gate = await requireStaff()
  if (gate.ok === false) return denied(gate)

  if (!data.quote) return { success: false, error: 'Quote is required' }
  if (!data.author) return { success: false, error: 'Author is required' }

  const [actor, context] = await Promise.all([getActor(), getRequestContext()])

  const testimonial = await prisma.testimonial
    .create({
      data: {
        quote: data.quote,
        author: data.author,
        title: data.title ?? '',
        isPublished: data.isPublished ?? false
      }
    })
    .catch(() => null)

  if (!testimonial) return { success: false, error: 'Failed to create testimonial' }

  await createLog('info', await buildLogMessage(`created testimonial by "${testimonial.author}"`, actor, context), {
    testimonialId: testimonial.id,
    author: testimonial.author,
    title: testimonial.title,
    isPublished: testimonial.isPublished,
    createdBy: actor,
    request: context
  }).catch(() => null)

  refreshPublicPages()

  return { success: true, data: testimonial }
}
