'use server'

import { z } from 'zod'
import prisma from '@/prisma/client'
import { createLog } from '@/lib/utils/logHelper'
import { getActor } from '../user/getActor'
import { buildLogMessage, getRequestContext } from '@/lib/utils/parseUserAgent'
import { requireWriter, denied } from '@/lib/auth/guards'
import { refreshPublicPages } from '@/lib/utils/refresh-public.utils'
import { richPlainText, richTextSchema } from '@/lib/studio/rich-text'
import { safeHref } from '@/lib/studio/links'
import { logActivity, staffActor } from '@/lib/utils/logActivity'

const postSchema = z.object({
  title: z.string().trim().min(1, 'Give the post a title.').max(200),
  excerpt: z.string().trim().max(400),
  // an article runs longer than a page block's text
  content: z.array(richTextSchema.element).max(400),
  image: z.object({ src: z.string().max(1000), alt: z.string().trim().max(200) }),
  externalLink: z
    .string()
    .trim()
    .max(500)
    .refine((v) => !v || safeHref(v), 'The outside link must start with https://.'),
  isPublished: z.boolean(),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Choose the post’s date.')
})

export type PostInput = z.input<typeof postSchema>

/** Creates a news post (no id) or saves one, from Studio's post editor. */
export async function savePost(id: string | null, input: PostInput) {
  const gate = await requireWriter()
  if (gate.ok === false) return denied(gate)

  const parsed = postSchema.safeParse(input)
  if (!parsed.success)
    return { success: false as const, error: parsed.error.issues[0]?.message ?? 'Something in the post isn’t right.' }
  const post = parsed.data

  const [actor, context] = await Promise.all([getActor(), getRequestContext()])
  const data = {
    title: post.title,
    excerpt: post.excerpt,
    content: post.content,
    // the plain text, for search engines' summaries and anything that reads the old field
    body: richPlainText(post.content),
    imageUrl: post.image.src,
    imageAlt: post.image.alt,
    externalLink: post.externalLink,
    isPublished: post.isPublished,
    // noon, so the date reads the same in every time zone
    createdAt: new Date(`${post.date}T12:00:00`)
  }

  const saved = await (id ? prisma.news.update({ where: { id }, data }) : prisma.news.create({ data })).catch(() => null)
  const verb = id ? 'updated' : 'created'
  if (!saved) {
    await createLog('error', await buildLogMessage(`failed to save news post "${post.title}"`, actor, context), {
      articleId: id,
      updatedBy: actor,
      request: context
    }).catch(() => null)
    return { success: false as const, error: 'The post couldn’t be saved. Try again.' }
  }

  await logActivity(staffActor(gate), id ? 'post.update' : 'post.create', `${verb} the post "${saved.title}"`, {
    articleId: saved.id,
    isPublished: saved.isPublished
  })

  refreshPublicPages()
  return { success: true as const, id: saved.id }
}
