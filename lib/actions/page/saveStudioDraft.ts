'use server'

import prisma from '@/prisma/client'
import { denied, requireStudio } from '@/lib/auth/guards'
import { parseDocument } from '@/lib/studio/document'

export type SaveStudioDraftResult =
  | { success: true; revision: number; savedAt: string }
  | { success: false; error: string; conflict?: { by: string | null; at: string | null } }

/**
 * Saves the Studio editor's draft of a page. The live page is not touched.
 *
 * `revision` is the draft revision the editor started from. If the stored draft
 * has moved on, someone else saved in between: nothing is written and the
 * editor is told who, so it can offer to load their version instead of
 * overwriting it.
 */
export async function saveStudioDraft(slug: string, doc: unknown, revision: number): Promise<SaveStudioDraftResult> {
  const gate = await requireStudio()
  if (gate.ok === false) return denied(gate)

  const parsed = parseDocument(doc)
  if (parsed.ok === false) {
    return {
      success: false,
      error: `This page couldn’t be saved because something in it isn’t allowed: ${parsed.issues.slice(0, 3).join('; ')}`
    }
  }
  if (!Number.isInteger(revision)) return { success: false, error: 'This page is out of date. Reload it and try again.' }

  const savedAt = new Date()
  const result = await prisma.page
    .updateMany({
      // only writes if nobody saved this draft since the editor last did
      where: { slug, draftRevision: revision },
      data: { draft: parsed.doc as object, draftRevision: { increment: 1 }, draftUpdatedAt: savedAt, draftUpdatedBy: gate.name }
    })
    .catch(() => null)
  if (!result) return { success: false, error: 'The page couldn’t be saved. Check your connection; Studio will keep trying.' }

  if (result.count === 0) {
    const row = await prisma.page
      .findUnique({ where: { slug }, select: { draftUpdatedBy: true, draftUpdatedAt: true } })
      .catch(() => null)
    if (!row) return { success: false, error: 'This page no longer exists.' }
    return {
      success: false,
      error: 'Someone else saved this page while you were editing.',
      conflict: { by: row.draftUpdatedBy, at: row.draftUpdatedAt?.toISOString() ?? null }
    }
  }

  return { success: true, revision: revision + 1, savedAt: savedAt.toISOString() }
}
