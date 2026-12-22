'use server'

import { buildLogMessage, getRequestContext } from '@/lib/utils/parseUserAgent'
import { getActor } from '../user/getActor'
import prisma from '@/prisma/client'
import { createLog } from '@/lib/utils/logHelper'
import { denied, requireStudio } from '@/lib/auth/guards'
import { refreshPublicPages } from '@/lib/utils/refresh-public.utils'

/** Deletes a news post for good, from Studio's post editor. Only Studio's users may; admins can unpublish instead. */
export async function deletePost(id: string) {
  const gate = await requireStudio()
  if (gate.ok === false) return denied(gate)

  if (!id) return { success: false, error: 'Article ID is required' }

  const [actor, context] = await Promise.all([getActor(), getRequestContext()])

  const article = await prisma.news
    .delete({
      where: { id }
    })
    .catch(() => null)

  if (!article) {
    await createLog('error', await buildLogMessage(`failed to delete news article "${id}"`, actor, context), {
      articleId: id,
      updatedBy: actor,
      request: context
    }).catch(() => null)

    return { success: false, error: 'Failed to delete article' }
  }

  await createLog('info', await buildLogMessage(`deleted news article "${article.title}"`, actor, context), {
    articleId: id,
    title: article.title,
    updatedBy: actor,
    request: context
  }).catch(() => null)

  refreshPublicPages()
  return { success: true }
}
