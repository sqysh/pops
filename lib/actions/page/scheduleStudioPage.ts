'use server'

import prisma from '@/prisma/client'
import { denied, requireStudio } from '@/lib/auth/guards'
import { PAGE_CONTENT } from '@/lib/constants/page-content'
import { takeDownOptions } from '@/lib/studio/publishing'
import { logActivity, staffActor } from '@/lib/utils/logActivity'

/** When a page goes live and goes offline by itself, as ISO times; null for neither. */
export interface StudioSchedule {
  publishAt: string | null
  offlineAt: string | null
}

export type ScheduleStudioPageResult = { success: true; schedule: StudioSchedule } | { success: false; error: string }

const YEAR = 366 * 24 * 60 * 60 * 1000

/** A time to set: null clears it, undefined leaves it as it is. */
function readTime(value: string | null | undefined, now: number): Date | null | undefined | 'bad' | 'past' | 'far' {
  if (value === undefined) return undefined
  if (value === null) return null
  const at = new Date(value)
  if (Number.isNaN(at.getTime())) return 'bad'
  if (at.getTime() < now + 60_000) return 'past'
  if (at.getTime() > now + YEAR) return 'far'
  return at
}

/**
 * Sets when a page goes live and when it goes offline by itself, like
 * WordPress's "Publish immediately → Schedule". A scheduled publish puts the
 * draft as it is then live (lib/studio/schedule.ts); pages the site always
 * needs can't be given an offline time.
 */
export async function scheduleStudioPage(
  slug: string,
  change: { publishAt?: string | null; offlineAt?: string | null }
): Promise<ScheduleStudioPageResult> {
  const gate = await requireStudio()
  if (gate.ok === false) return denied(gate)
  if (typeof slug !== 'string' || !change || typeof change !== 'object') return { success: false, error: 'That page no longer exists.' }

  const now = Date.now()
  const publishAt = readTime(change.publishAt, now)
  const offlineAt = readTime(change.offlineAt, now)
  for (const t of [publishAt, offlineAt]) {
    if (t === 'bad') return { success: false, error: 'That date or time couldn’t be read. Pick it again.' }
    if (t === 'past') return { success: false, error: 'Pick a time at least a minute from now.' }
    if (t === 'far') return { success: false, error: 'Pick a time within the next year.' }
  }

  const page = await prisma.page
    .findUnique({ where: { slug }, select: { path: true, trashedAt: true, publishAt: true, offlineAt: true } })
    .catch(() => null)
  if (!page?.path) return { success: false, error: 'This page no longer exists.' }
  if (page.trashedAt) return { success: false, error: 'This page is in the Trash. Restore it first.' }

  const builtIn = PAGE_CONTENT.some((p) => p.slug === slug)
  if (offlineAt && !takeDownOptions(slug, builtIn).offline) return { success: false, error: 'The website needs this page, so it can’t be taken offline.' }

  const nextPublish = publishAt === undefined ? page.publishAt : (publishAt as Date | null)
  const nextOffline = offlineAt === undefined ? page.offlineAt : (offlineAt as Date | null)
  if (nextPublish && nextOffline && nextOffline <= nextPublish) return { success: false, error: 'The page has to go live before it goes offline. Pick a later time to take it offline.' }

  const saved = await prisma.page
    .update({
      where: { slug },
      data: {
        ...(publishAt !== undefined && { publishAt: publishAt as Date | null, publishAtBy: publishAt ? gate.name : null }),
        ...(offlineAt !== undefined && { offlineAt: offlineAt as Date | null, offlineAtBy: offlineAt ? gate.name : null }),
        scheduleNote: null
      },
      select: { publishAt: true, offlineAt: true }
    })
    .catch(() => null)
  if (!saved) return { success: false, error: 'The schedule couldn’t be saved. Check your connection and try again.' }

  await logActivity(staffActor(gate), 'page.schedule', `set the schedule for ${page.path}`, {
    slug,
    publishAt: saved.publishAt?.toISOString() ?? null,
    offlineAt: saved.offlineAt?.toISOString() ?? null
  })
  return { success: true, schedule: { publishAt: saved.publishAt?.toISOString() ?? null, offlineAt: saved.offlineAt?.toISOString() ?? null } }
}
