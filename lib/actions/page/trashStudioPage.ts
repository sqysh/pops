'use server'

import { Prisma } from '@prisma/client'
import prisma from '@/prisma/client'
import { denied, requireStudio } from '@/lib/auth/guards'
import { PAGE_CONTENT } from '@/lib/constants/page-content'
import { createLog } from '@/lib/utils/logHelper'

export type StudioTrashResult = { success: true } | { success: false; error: string }

/** The site's own pages (the ones its code knows) are never trashed or deleted; only pages made in Studio are. */
const isBuiltIn = (slug: string) => PAGE_CONTENT.some((p) => p.slug === slug)

/**
 * Moves a page made in Studio to the Trash, like WordPress: it goes offline at
 * once and leaves the Pages list until it is restored or deleted for good.
 * Restoring brings it back as a draft, so nothing goes live by surprise.
 */
export async function trashStudioPage(slug: string): Promise<StudioTrashResult> {
  const gate = await requireStudio()
  if (gate.ok === false) return denied(gate)
  if (typeof slug !== 'string' || isBuiltIn(slug)) return { success: false, error: 'This page is part of the website and can’t be moved to the Trash.' }

  const result = await prisma.page
    .updateMany({
      where: { slug, path: { not: null }, trashedAt: null },
      // DbNull empties the column; a plain null would store the JSON value null, which still counts as published
      data: { trashedAt: new Date(), trashedBy: gate.name, published: Prisma.DbNull, publishedAt: null, publishedBy: null }
    })
    .catch(() => null)
  if (!result) return { success: false, error: 'The page couldn’t be moved to the Trash. Check your connection and try again.' }
  if (result.count === 0) return { success: false, error: 'That page is already in the Trash, or no longer exists.' }

  await createLog('info', `Studio page moved to the Trash: ${slug}`, { slug, by: gate.name }).catch(() => null)
  return { success: true }
}

/** Takes a page back out of the Trash, as a draft. */
export async function restoreStudioPage(slug: string): Promise<StudioTrashResult> {
  const gate = await requireStudio()
  if (gate.ok === false) return denied(gate)
  if (typeof slug !== 'string') return { success: false, error: 'That page no longer exists.' }

  const result = await prisma.page
    .updateMany({ where: { slug, trashedAt: { not: null } }, data: { trashedAt: null, trashedBy: null } })
    .catch(() => null)
  if (!result) return { success: false, error: 'The page couldn’t be restored. Check your connection and try again.' }
  if (result.count === 0) return { success: false, error: 'That page isn’t in the Trash any more.' }

  await createLog('info', `Studio page restored from the Trash: ${slug}`, { slug, by: gate.name }).catch(() => null)
  return { success: true }
}

/** Deletes a page in the Trash for good, with its history. Only pages already in the Trash can be deleted. */
export async function deleteStudioPage(slug: string): Promise<StudioTrashResult> {
  const gate = await requireStudio()
  if (gate.ok === false) return denied(gate)
  if (typeof slug !== 'string' || isBuiltIn(slug)) return { success: false, error: 'This page is part of the website and can’t be deleted.' }

  const result = await prisma.page.deleteMany({ where: { slug, trashedAt: { not: null } } }).catch(() => null)
  if (!result) return { success: false, error: 'The page couldn’t be deleted. Check your connection and try again.' }
  if (result.count === 0) return { success: false, error: 'Only pages in the Trash can be deleted.' }

  await createLog('info', `Studio page deleted for good: ${slug}`, { slug, by: gate.name }).catch(() => null)
  return { success: true }
}
