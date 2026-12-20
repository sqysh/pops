import { notFound, redirect } from 'next/navigation'
import prisma from '@/prisma/client'
import { requireStudioPage } from '@/lib/auth/guards'
import { PAGE_CONTENT } from '@/lib/constants/page-content'
import { readDocument } from '@/lib/studio/document'
import { takeDownOptions } from '@/lib/studio/publishing'
import { pageName, pagePath } from '@/lib/utils/page.utils'
import { StudioEditorClient } from './StudioEditorClient'
import { loadSiteParts } from './_components/site/loadSiteParts'

export async function generateMetadata(props: { params: Promise<{ slug: string }> }) {
  const { slug } = await props.params
  return { title: `Editing ${pageName(slug)} · Studio` }
}

export default async function StudioEditorPage(props: { params: Promise<{ slug: string }> }) {
  await requireStudioPage()
  const { slug } = await props.params

  const [page, routed, site] = await Promise.all([
    prisma.page
      .findUnique({
        where: { slug },
        select: { title: true, path: true, draft: true, draftRevision: true, trashedAt: true, mode: true, published: true, publishAt: true, offlineAt: true, scheduleNote: true }
      })
      .catch(() => null),
    prisma.page.findMany({ where: { path: { not: null } }, select: { path: true } }).catch(() => []),
    // the site header and footer, edited here when selected
    loadSiteParts()
  ])
  if (!page) notFound()
  // like WordPress, a page in the Trash is restored before it can be edited
  if (page.trashedAt) redirect('/admin/studio')
  // a page with no Studio draft (one the site has retired) has nothing to edit
  if (!page.draft) redirect('/admin/studio')

  const { doc, dropped } = readDocument(page.draft)
  if (!doc) redirect('/admin/studio')

  const builtIn = PAGE_CONTENT.some((p) => p.slug === slug)
  const inStudio = page.mode === 'BLOCKS'
  const published = inStudio && page.published ? readDocument(page.published).doc : null

  // suggested in link fields
  const sitePaths = [...new Set([...PAGE_CONTENT.map((p) => pagePath(p.slug)), ...routed.map((r) => r.path)])]
    .filter((p): p is string => !!p)
    .sort()

  return (
    <StudioEditorClient
      slug={slug}
      title={page.title || pageName(slug)}
      path={page.path ?? pagePath(slug) ?? `/${slug}`}
      doc={doc}
      revision={page.draftRevision}
      sitePaths={sitePaths}
      dropped={dropped}
      published={published}
      builtIn={builtIn}
      takeDown={takeDownOptions(slug, builtIn)}
      site={site}
      schedule={{ publishAt: page.publishAt?.toISOString() ?? null, offlineAt: page.offlineAt?.toISOString() ?? null }}
      scheduleNote={page.scheduleNote}
    />
  )
}
