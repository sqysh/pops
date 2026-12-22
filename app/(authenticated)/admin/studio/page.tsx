import prisma from '@/prisma/client'
import { requireStudioPage } from '@/lib/auth/guards'
import { PAGE_CONTENT } from '@/lib/constants/page-content'
import { SITE_URL } from '@/lib/config/seo'
import { THEMES, type ThemeKey } from '@/lib/studio/registry'
import { readDocument, sameDocument } from '@/lib/studio/document'
import { pageName, pagePath } from '@/lib/utils/page.utils'
import { StudioPagesClient, type CopySource, type StudioPageRow } from './StudioPagesClient'

/** Sign-in screens have an address but aren't pages to build; their wording is the code's. */
const SIGN_IN = new Set(['login', 'auth-error'])

/** Who saved a draft, as stored, to how the list shows it. */
const editorName = (by: string | null) => (by === 'studio-migrate' ? 'Moved from Page Content' : by && `by ${by}`)

export default async function StudioPagesPage() {
  const gate = await requireStudioPage()
  // gate.name falls back to the email when the account has no name; Sqysh greets only a real first name
  const firstName = gate.name.includes('@') ? null : gate.name.split(' ')[0] || null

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
          trashedAt: true,
          publishAt: true,
          offlineAt: true,
          trashedBy: true,
          updatedAt: true
        }
      })
      .catch(() => null)) ?? []
  const rowsBySlug = new Map<string, (typeof rows)[number]>(rows.map((row) => [row.slug, row]))

  // every page the website has, whether or not it has been moved into Studio yet;
  // site furniture such as the menu and footer has no address and is left out
  const builtIn = new Set(PAGE_CONTENT.map((defs) => defs.slug))
  const slugs = new Set([...builtIn, ...rows.filter((r) => r.path).map((r) => r.slug)])

  const pages: StudioPageRow[] = [...slugs].flatMap((slug) => {
    const row = rowsBySlug.get(slug)
    const path = row?.path ?? pagePath(slug)
    if (!path || SIGN_IN.has(slug)) return []

    const live = row?.mode === 'BLOCKS' && !!row.published
    const status: StudioPageRow['status'] = row?.trashedAt ? 'trash' : live ? 'published' : row?.draft ? 'draft' : 'old'
    // compared as the editor reads them, so blanks stored for fields a block gained later (a form's wording) aren't changes
    const changes = live && !!row.draft && !sameDocument(readDocument(row.draft).doc, readDocument(row.published).doc)

    return {
      slug,
      title: row?.title || pageName(slug),
      path,
      status,
      changes,
      builtIn: builtIn.has(slug),
      editedAt:
        (status === 'trash' ? row?.trashedAt : status === 'old' ? row?.updatedAt : row?.draftUpdatedAt)?.toISOString() ?? null,
      publishAt: status === 'trash' ? null : (row?.publishAt?.toISOString() ?? null),
      offlineAt: status === 'trash' ? null : (row?.offlineAt?.toISOString() ?? null),
      editedBy:
        status === 'trash'
          ? `Trashed by ${row?.trashedBy ?? 'someone'}`
          : status === 'old'
            ? null
            : editorName(row?.draftUpdatedBy ?? null)
    }
  })

  // what a new page can start as a copy of: any Studio page that isn't in the Trash
  const copySources: CopySource[] = rows.flatMap((row) => {
    const stored = (row.draft ?? row.published) as { theme?: string } | null
    if (!row.path || row.trashedAt || !stored) return []
    const theme = (stored.theme && stored.theme in THEMES ? stored.theme : 'pops') as ThemeKey
    return [{ slug: row.slug, title: row.title || pageName(row.slug), path: row.path, theme }]
  })

  // every name and address in use, so the new-page form can say at once when one is taken (and when by a page in the Trash)
  const names = (r: (typeof rows)[number]): string[] => [r.slug, (r.path ?? '').replace(/^\//, '')]
  const taken = [...new Set([...builtIn, ...rows.flatMap(names)].filter(Boolean))]
  const trashed = [...new Set<string>(rows.flatMap((r): string[] => (r.trashedAt ? names(r) : [])).filter(Boolean))]

  return (
    <StudioPagesClient
      pages={pages}
      copySources={copySources}
      taken={taken}
      trashed={trashed}
      siteHost={new URL(SITE_URL).host}
      firstName={firstName}
    />
  )
}
