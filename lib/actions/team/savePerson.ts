'use server'

import { z } from 'zod'
import prisma from '@/prisma/client'
import { createLog } from '@/lib/utils/logHelper'
import { getActor } from '../user/getActor'
import { buildLogMessage, getRequestContext } from '@/lib/utils/parseUserAgent'
import { requireWriter, denied } from '@/lib/auth/guards'
import { canTouchTeamMember } from '@/lib/auth/permissions'
import { refreshPublicPages } from '@/lib/utils/refresh-public.utils'
import { richPlainText, richTextSchema } from '@/lib/studio/rich-text'

const personSchema = z.object({
  firstName: z.string().trim().min(1, 'Add a first name.').max(60),
  lastName: z.string().trim().max(60),
  position: z.string().trim().max(120),
  role: z.enum(['BOARD_MEMBER', 'STAFF', 'MUSICIAN']),
  bio: z.array(richTextSchema.element).max(200),
  image: z.object({ src: z.string().max(1000), alt: z.string().trim().max(200) }),
  video: z.object({ src: z.string().max(1000), poster: z.string().max(1000) }),
  isPublished: z.boolean()
})

export type PersonInput = z.input<typeof personSchema>

const nameOf = (p: { firstName: string; lastName: string }) => `${p.firstName} ${p.lastName}`.trim()

/** Creates a person (no id) or saves one, from Studio's People editor. A new person, or one moved to another group, goes to the end of it. */
export async function savePerson(id: string | null, input: PersonInput) {
  const gate = await requireWriter()
  if (gate.ok === false) return denied(gate)
  if (id) {
    const verdict = canTouchTeamMember(gate.role, id)
    if (verdict.allowed === false) return { success: false as const, error: verdict.reason }
  }

  const parsed = personSchema.safeParse(input)
  if (!parsed.success)
    return { success: false as const, error: parsed.error.issues[0]?.message ?? 'Something about this person isn’t right.' }
  const person = parsed.data

  const [actor, context] = await Promise.all([getActor(), getRequestContext()])
  const before = id ? await prisma.teamMember.findUnique({ where: { id }, select: { role: true } }).catch(() => null) : null
  const last =
    before?.role === person.role
      ? null
      : await prisma.teamMember.aggregate({ where: { role: person.role }, _max: { displayOrder: true } }).catch(() => null)

  const data = {
    firstName: person.firstName,
    lastName: person.lastName,
    position: person.position,
    role: person.role,
    bioContent: person.bio,
    // the plain text, for search engines' summaries
    bio: richPlainText(person.bio),
    imageUrl: person.image.src,
    imageAlt: person.image.alt,
    videoUrl: person.video.src || null,
    isPublished: person.isPublished,
    ...(last ? { displayOrder: (last._max.displayOrder ?? 0) + 1 } : {})
  }

  const saved = await (
    id ? prisma.teamMember.update({ where: { id }, data }) : prisma.teamMember.create({ data: { ...data, imageFilename: '' } })
  ).catch(() => null)
  if (!saved) {
    await createLog('error', await buildLogMessage(`failed to save team member "${nameOf(person)}"`, actor, context), {
      teamMemberId: id,
      updatedBy: actor,
      request: context
    }).catch(() => null)
    return { success: false as const, error: 'This person couldn’t be saved. Try again.' }
  }

  await createLog(
    'info',
    await buildLogMessage(
      `${id ? 'updated' : 'created'} team member "${nameOf(saved)}" (${saved.role}) in Studio`,
      actor,
      context
    ),
    {
      teamMemberId: saved.id,
      role: saved.role,
      isPublished: saved.isPublished,
      updatedBy: actor,
      request: context
    }
  ).catch(() => null)

  refreshPublicPages()
  return { success: true as const, id: saved.id }
}
