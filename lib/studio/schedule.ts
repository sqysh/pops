import 'server-only'
import { revalidatePath } from 'next/cache'
import { Prisma } from '@prisma/client'
import prisma from '@/prisma/client'
import { PAGE_CONTENT } from '@/lib/constants/page-content'
import { blockingProblems, readDocument } from '@/lib/studio/document'
import { takeDownOptions } from '@/lib/studio/publishing'
import { createLog } from '@/lib/utils/logHelper'

/**
 * Puts pages live, and takes them offline, once the time set for it in
 * Studio has come. Vercel runs it every minute (app/api/studio/schedule),
 * so a change happens within about a minute of its time. Safe to run twice
 * at once: each change only happens while its time is still set.
 *
 * A scheduled publish puts the draft as it is then live. If the draft has
 * something to finish, it stays as it is, and the editor says why.
 */
export async function applyDueSchedules(now = new Date()) {
  const due = await prisma.page
    .findMany({
      where: { trashedAt: null, OR: [{ publishAt: { lte: now } }, { offlineAt: { lte: now } }] },
      select: { id: true, slug: true, path: true, draft: true, publishAt: true, publishAtBy: true, offlineAt: true, offlineAtBy: true }
    })
    .catch(() => [])
  if (!due.length) return 0

  let changed = 0
  for (const page of due) {
    if (page.publishAt && page.publishAt <= now) changed += await publishDue(page, now)
    if (page.offlineAt && page.offlineAt <= now) changed += await takeDownDue(page, now)
  }
  // the pages themselves, and the menus and sitemap that list live pages
  if (changed) revalidatePath('/', 'layout')
  return changed
}

type DuePage = { id: string; slug: string; path: string | null; draft: unknown; publishAt: Date | null; publishAtBy: string | null }

async function publishDue(page: DuePage, now: Date) {
  const { doc } = readDocument(page.draft)
  const problem = !doc ? 'the draft couldn’t be read' : blockingProblems(doc).length ? 'the page had something to finish' : null
  const at = page.publishAt!
  if (problem || !doc) {
    await prisma.page
      .updateMany({ where: { id: page.id, publishAt: at }, data: { publishAt: null, publishAtBy: null, scheduleNote: `It didn’t go live as planned because ${problem}. Finish it, then publish or schedule it again.` } })
      .catch(() => null)
    await createLog('error', `Scheduled publish skipped: ${page.path}`, { slug: page.slug, problem }).catch(() => null)
    return 0
  }

  const by = page.publishAtBy ? `${page.publishAtBy} (scheduled)` : 'Scheduled'
  const done = await prisma
    .$transaction(async (tx) => {
      // only while this time is still set, so two runs at once publish it once
      const result = await tx.page.updateMany({
        where: { id: page.id, publishAt: at, trashedAt: null },
        data: { published: doc as object, publishedAt: now, publishedBy: by, mode: 'BLOCKS', publishAt: null, publishAtBy: null, scheduleNote: null }
      })
      if (result.count === 0) return false
      await tx.pageVersion.create({ data: { pageId: page.id, document: doc as object, note: 'Published (scheduled)', createdBy: by } })
      return true
    })
    .catch(() => false)
  if (done) await createLog('info', `Studio page published on schedule: ${page.path}`, { slug: page.slug, by }).catch(() => null)
  return done ? 1 : 0
}

async function takeDownDue(page: { id: string; slug: string; path: string | null; offlineAt: Date | null; offlineAtBy: string | null }, now: Date) {
  const at = page.offlineAt!
  const builtIn = PAGE_CONTENT.some((p) => p.slug === page.slug)
  if (!takeDownOptions(page.slug, builtIn).offline) {
    await prisma.page.updateMany({ where: { id: page.id, offlineAt: at }, data: { offlineAt: null, offlineAtBy: null } }).catch(() => null)
    return 0
  }
  const result = await prisma.page
    .updateMany({
      where: { id: page.id, offlineAt: at },
      // DbNull empties the column; a plain null would store the JSON value null
      data: { published: Prisma.DbNull, publishedAt: null, publishedBy: null, offlineAt: null, offlineAtBy: null }
    })
    .catch(() => null)
  if (!result?.count) return 0
  await createLog('info', `Studio page taken offline on schedule: ${page.path}`, { slug: page.slug, by: page.offlineAtBy, at: now.toISOString() }).catch(() => null)
  return 1
}
