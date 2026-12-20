'use server'

import { revalidatePath } from 'next/cache'
import { Prisma } from '@prisma/client'
import prisma from '@/prisma/client'
import { denied, requireStudio } from '@/lib/auth/guards'
import { PAGE_CONTENT } from '@/lib/constants/page-content'
import { blockingProblems, parseDocument, type Problem } from '@/lib/studio/document'
import { takeDownOptions } from '@/lib/studio/publishing'
import { createLog } from '@/lib/utils/logHelper'

export type PublishStudioPageResult =
  | { success: true; revision: number; savedAt: string }
  | { success: false; error: string; problems?: Problem[]; conflict?: { by: string | null; at: string | null } }

export type TakeDownResult = { success: true } | { success: false; error: string }

const isBuiltIn = (slug: string) => PAGE_CONTENT.some((p) => p.slug === slug)

/**
 * Puts a page live, like Publish (or Update) in WordPress. The editor sends
 * the page exactly as it shows it, and that is saved as the draft and made
 * the live page in one step, so what goes live is what was on screen. A page
 * that isn't finished (see publishProblems) is refused with the reasons.
 *
 * As with saving, `revision` is the draft revision the editor started from;
 * if someone else saved since, nothing is written and the editor is told who.
 * Each publish is kept in the page's history.
 */
export async function publishStudioPage(slug: string, doc: unknown, revision: number): Promise<PublishStudioPageResult> {
  const gate = await requireStudio()
  if (gate.ok === false) return denied(gate)

  const parsed = parseDocument(doc)
  if (parsed.ok === false) {
    return { success: false, error: `This page couldn’t be published because something in it isn’t allowed: ${parsed.issues.slice(0, 3).join('; ')}` }
  }
  const problems = blockingProblems(parsed.doc)
  if (problems.length) return { success: false, error: 'Finish the page before publishing it.', problems }
  if (!Number.isInteger(revision)) return { success: false, error: 'This page is out of date. Reload it and try again.' }

  const page = await prisma.page.findUnique({ where: { slug }, select: { id: true, path: true, trashedAt: true, mode: true } }).catch(() => null)
  if (!page?.path) return { success: false, error: 'This page no longer exists.' }
  if (page.trashedAt) return { success: false, error: 'This page is in the Trash. Restore it before publishing.' }

  const now = new Date()
  const written = await prisma
    .$transaction(async (tx) => {
      const result = await tx.page.updateMany({
        // only writes if nobody saved this draft since the editor last did
        where: { slug, draftRevision: revision, trashedAt: null },
        data: {
          draft: parsed.doc as object,
          draftRevision: { increment: 1 },
          draftUpdatedAt: now,
          draftUpdatedBy: gate.name,
          published: parsed.doc as object,
          publishedAt: now,
          publishedBy: gate.name,
          // one of the site's own pages now shows its Studio version instead of the old one
          mode: 'BLOCKS',
          // published by hand, so a time set to publish it later no longer applies
          publishAt: null,
          publishAtBy: null,
          scheduleNote: null
        }
      })
      if (result.count === 0) return false
      await tx.pageVersion.create({ data: { pageId: page.id, document: parsed.doc as object, note: 'Published', createdBy: gate.name } })
      return true
    })
    .catch(() => null)
  if (written === null) return { success: false, error: 'The page couldn’t be published. Check your connection and try again.' }

  if (!written) {
    const row = await prisma.page.findUnique({ where: { slug }, select: { draftUpdatedBy: true, draftUpdatedAt: true } }).catch(() => null)
    return {
      success: false,
      error: 'Someone else saved this page while you were editing.',
      conflict: { by: row?.draftUpdatedBy ?? null, at: row?.draftUpdatedAt?.toISOString() ?? null }
    }
  }

  // the page itself, and the menus and sitemap that list live pages
  revalidatePath('/', 'layout')
  const first = page.mode === 'LEGACY' ? ' (replacing the old page)' : ''
  await createLog('info', `Studio page published: ${page.path}${first}`, { slug, by: gate.name }).catch(() => null)
  return { success: true, revision: revision + 1, savedAt: now.toISOString() }
}

/**
 * Takes a live page offline without losing its draft: a page made in Studio,
 * or one of the site's own that comes and goes (Bubbles Bash, Concerts, the
 * camp application). The site needs its other pages, so they stay up. See takeDownOptions.
 */
export async function takeStudioPageDown(slug: string): Promise<TakeDownResult> {
  const gate = await requireStudio()
  if (gate.ok === false) return denied(gate)
  if (typeof slug !== 'string') return { success: false, error: 'That page no longer exists.' }

  if (!takeDownOptions(slug, isBuiltIn(slug)).offline) return { success: false, error: 'The website needs this page, so it can’t go offline.' }

  const result = await prisma.page
    .updateMany({
      where: { slug, mode: 'BLOCKS', published: { not: Prisma.DbNull } },
      // DbNull empties the column; a plain null would store the JSON value null
      // taken offline by hand, so a time set to take it offline later no longer applies
      data: { published: Prisma.DbNull, publishedAt: null, publishedBy: null, offlineAt: null, offlineAtBy: null }
    })
    .catch(() => null)
  if (!result) return { success: false, error: 'The page couldn’t be changed. Check your connection and try again.' }
  if (result.count === 0) return { success: false, error: 'This page is already offline.' }

  revalidatePath('/', 'layout')
  await createLog('info', `Studio page taken offline: ${slug}`, { slug, by: gate.name }).catch(() => null)
  return { success: true }
}
