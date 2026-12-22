import 'server-only'
import { draftMode } from 'next/headers'
import { Prisma } from '@prisma/client'
import prisma from '@/prisma/client'
import { readDocument, type PageDocument } from '@/lib/studio/document'
import { withoutPrivate } from '@/lib/studio/fields'
import { BLOCKS } from '@/lib/studio/registry'
import { createLog } from '@/lib/utils/logHelper'

/**
 * The Studio document a page should show, or null to keep rendering the page's
 * own code. In Draft Mode (turned on by an admin through /api/studio/preview)
 * that is the draft; otherwise it is the published document, and only once the
 * page has been switched to Studio (mode BLOCKS). Pages in the Trash are never shown.
 */
export async function getStudioDocument(
  slug: string
): Promise<{ doc: PageDocument; preview: boolean; path: string | null; title: string } | null> {
  const { isEnabled: preview } = await draftMode()
  const page = await prisma.page
    .findUnique({ where: { slug }, select: { mode: true, draft: true, published: true, path: true, title: true, trashedAt: true } })
    .catch(() => null)
  // a page in the Trash is offline, even to a preview
  if (!page || page.trashedAt) return null

  const stored = preview && page.draft ? page.draft : page.mode === 'BLOCKS' ? page.published : null
  if (!stored) return null

  const { doc, dropped } = readDocument(stored)
  if (dropped.length) await createLog('error', 'Studio blocks left out of a page', { slug, dropped }).catch(() => null)
  if (!doc) return null
  // private fields, like a sponsor's gift, are the client's records: they never reach the browser
  const blocks = doc.blocks.map((b) => (BLOCKS[b.type] ? { ...b, content: withoutPrivate(BLOCKS[b.type].fields, b.content) } : b))
  return { doc: { ...doc, blocks }, preview: preview && !!page.draft, path: page.path, title: page.title }
}

/**
 * The addresses Studio is drawing for this request: pages switched over to
 * Studio, plus pages with a draft while previewing. Studio pages always get the
 * site's header and footer, so the layout shows them for these addresses too.
 */
export async function getStudioPaths(): Promise<string[]> {
  const { isEnabled: preview } = await draftMode()
  const rows = await prisma.page
    .findMany({
      where: {
        path: { not: null },
        trashedAt: null,
        OR: [{ mode: 'BLOCKS', published: { not: Prisma.DbNull } }, ...(preview ? [{ draft: { not: Prisma.DbNull } }] : [])]
      },
      select: { path: true }
    })
    .catch(() => [])
  return rows.map((r) => r.path).filter((p): p is string => !!p)
}
