import prisma from '@/prisma/client'
import { requireAdminPage } from '@/lib/auth/guards'
import { PAGE_CONTENT } from '@/lib/constants/page-content'
import { pageName, pagePath } from '@/lib/utils/page.utils'
import { StudioPagesClient, type StudioPageRow } from './StudioPagesClient'

/** Sign-in screens have an address but are site text, not pages to build, like the menu and footer. */
const SITE_TEXT = new Set(['login', 'auth-error'])

/** Who saved a draft, as stored, to how the list shows it. */
const editorName = (by: string | null) => (by === 'studio-migrate' ? 'Moved from Page Content' : by && `by ${by}`)

export default async function StudioPagesPage() {
  await requireAdminPage()

  const rows =
    (await prisma.page
      .findMany({
        select: {
          slug: true,
          path: true,
          title: true,
          mode: true,
          draft: true,
          published: true,
          draftUpdatedAt: true,
          draftUpdatedBy: true,
          updatedAt: true
        }
      })
      .catch(() => null)) ?? []
  const rowsBySlug = new Map<string, (typeof rows)[number]>(rows.map((row) => [row.slug, row]))

  // every page the website has, whether or not it has been moved into Studio yet;
  // site furniture such as the menu and footer has no address and is left out
  const slugs = new Set([...PAGE_CONTENT.map((defs) => defs.slug), ...rows.filter((r) => r.path).map((r) => r.slug)])

  const pages: StudioPageRow[] = [...slugs].flatMap((slug) => {
    const row = rowsBySlug.get(slug)
    const path = row?.path ?? pagePath(slug)
    if (!path || SITE_TEXT.has(slug)) return []

    const live = row?.mode === 'BLOCKS' && !!row.published
    const status: StudioPageRow['status'] = live ? 'published' : row?.draft ? 'draft' : 'old'
    // both are stored as jsonb, which keeps keys in one order, so equal documents serialize the same
    const changes = live && !!row.draft && JSON.stringify(row.draft) !== JSON.stringify(row.published)

    return {
      slug,
      title: row?.title || pageName(slug),
      path,
      status,
      changes,
      editedAt: (status === 'old' ? row?.updatedAt : row?.draftUpdatedAt)?.toISOString() ?? null,
      editedBy: status === 'old' ? null : editorName(row?.draftUpdatedBy ?? null)
    }
  })

  return <StudioPagesClient pages={pages} />
}
