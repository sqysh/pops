'use server'

import prisma from '@/prisma/client'
import { denied, requireStudio } from '@/lib/auth/guards'
import { readDocument, type PageDocument } from '@/lib/studio/document'

export interface StudioVersion {
  id: string
  /** What made it: "Published", "Created", "Copied from Donate", "Moved from Page Content". */
  note: string
  by: string | null
  at: string
}

export type StudioVersionsResult = { success: true; versions: StudioVersion[] } | { success: false; error: string }
export type StudioVersionResult = { success: true; doc: PageDocument; dropped: number } | { success: false; error: string }

/** A page's saved versions, newest first, for the editor's History panel (like WordPress Revisions). */
export async function getStudioVersions(slug: string): Promise<StudioVersionsResult> {
  const gate = await requireStudio()
  if (gate.ok === false) return denied(gate)

  const rows = await prisma.pageVersion
    .findMany({ where: { page: { slug } }, orderBy: { createdAt: 'desc' }, select: { id: true, note: true, createdBy: true, createdAt: true } })
    .catch(() => null)
  if (!rows) return { success: false, error: 'The history couldn’t be loaded. Check your connection and try again.' }
  return { success: true, versions: rows.map((r) => ({ id: r.id, note: r.note, by: r.createdBy, at: r.createdAt.toISOString() })) }
}

/** One saved version of a page, to preview in the editor and perhaps restore. */
export async function getStudioVersion(slug: string, id: string): Promise<StudioVersionResult> {
  const gate = await requireStudio()
  if (gate.ok === false) return denied(gate)

  const row = await prisma.pageVersion.findFirst({ where: { id, page: { slug } }, select: { document: true } }).catch(() => null)
  const { doc, dropped } = readDocument(row?.document)
  if (!doc) return { success: false, error: 'This version couldn’t be opened.' }
  return { success: true, doc, dropped: dropped.length }
}
