'use server'

import prisma from '@/prisma/client'
import { denied, requireStudio } from '@/lib/auth/guards'
import { PAGE_CONTENT } from '@/lib/constants/page-content'
import { addressProblem } from '@/lib/studio/address'
import { emptyDocument, readDocument, type PageDocument } from '@/lib/studio/document'
import { THEMES, type ThemeKey } from '@/lib/studio/registry'
import { logActivity, staffActor } from '@/lib/utils/logActivity'

export interface CreateStudioPageInput {
  title: string
  /** The address under the site, without the slash: "summer-gala-2027". */
  address: string
  theme: ThemeKey
  /** Start from a copy of this page's latest version instead of a blank page. */
  copyFrom?: string | null
}

export type CreateStudioPageResult = { success: true; slug: string } | { success: false; error: string; field?: 'title' | 'address' }

const MAX_TITLE = 80

/**
 * Makes a new page in Studio, as a draft nobody else can see until it is
 * published. It starts blank or as a copy of another Studio page; a copy keeps
 * that page's look and blocks, but not its search title and description.
 */
export async function createStudioPage(input: CreateStudioPageInput): Promise<CreateStudioPageResult> {
  const gate = await requireStudio()
  if (gate.ok === false) return denied(gate)

  const title = (input?.title ?? '').trim()
  const address = (input?.address ?? '').trim()
  if (!title) return { success: false, error: 'Give the page a title.', field: 'title' }
  if (title.length > MAX_TITLE) return { success: false, error: `Keep the title to ${MAX_TITLE} characters or fewer.`, field: 'title' }

  // every existing page's name and address, and the names the site's own pages use
  const existing = await prisma.page.findMany({ select: { slug: true, path: true, trashedAt: true } }).catch(() => null)
  if (!existing) return { success: false, error: 'The page couldn’t be created. Check your connection and try again.' }
  const names = (p: (typeof existing)[number]): string[] => [p.slug, (p.path ?? '').replace(/^\//, '')]
  const taken = new Set([...existing.flatMap(names), ...PAGE_CONTENT.map((p) => p.slug)].filter(Boolean))
  const trashed = new Set<string>(existing.flatMap((p): string[] => (p.trashedAt ? names(p) : [])).filter(Boolean))
  const problem = addressProblem(address, taken, trashed)
  if (problem) return { success: false, error: problem, field: 'address' }

  let doc: PageDocument
  let note = 'Created'
  if (input.copyFrom) {
    const source = await prisma.page
      .findUnique({ where: { slug: input.copyFrom }, select: { title: true, draft: true, published: true, trashedAt: true } })
      .catch(() => null)
    const copied = source && !source.trashedAt ? readDocument(source.draft ?? source.published).doc : null
    if (!copied) return { success: false, error: 'The page to copy couldn’t be found. Choose another, or start blank.' }
    // the copy is a new page, so it shouldn't share the original's search listing
    doc = { ...copied, seo: { title: '', description: '', image: copied.seo.image } }
    note = `Copied from ${source?.title || input.copyFrom}`
  } else {
    if (!(input.theme in THEMES)) return { success: false, error: 'Choose how the page should look.' }
    doc = emptyDocument(input.theme)
  }

  const now = new Date()
  const created = await prisma.page
    .create({
      data: {
        slug: address,
        path: `/${address}`,
        title,
        content: [],
        createdBy: gate.userId,
        // a Studio page from the start; it stays offline until something is published
        mode: 'BLOCKS',
        draft: doc as object,
        draftRevision: 1,
        draftUpdatedAt: now,
        draftUpdatedBy: gate.name,
        versions: { create: { document: doc as object, note, createdBy: gate.name } }
      },
      select: { slug: true }
    })
    .catch(() => null)
  // most likely someone took the same address a moment ago
  if (!created) return { success: false, error: `/${address} was just taken. Choose another address.`, field: 'address' }

  await logActivity(staffActor(gate), 'page.create', `created the page /${address}`, { title, address, copyFrom: input.copyFrom ?? null })
  return { success: true, slug: created.slug }
}
