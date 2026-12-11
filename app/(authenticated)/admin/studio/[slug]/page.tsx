import { notFound, redirect } from 'next/navigation'
import prisma from '@/prisma/client'
import { requireAdminPage } from '@/lib/auth/guards'
import { PAGE_CONTENT } from '@/lib/constants/page-content'
import { readDocument } from '@/lib/studio/document'
import { pageName, pagePath } from '@/lib/utils/page.utils'
import { StudioEditorClient } from './StudioEditorClient'

export async function generateMetadata(props: { params: Promise<{ slug: string }> }) {
  const { slug } = await props.params
  return { title: `Editing ${pageName(slug)} · Studio` }
}

export default async function StudioEditorPage(props: { params: Promise<{ slug: string }> }) {
  await requireAdminPage()
  const { slug } = await props.params

  const [page, routed] = await Promise.all([
    prisma.page
      .findUnique({ where: { slug }, select: { title: true, path: true, draft: true, draftRevision: true } })
      .catch(() => null),
    prisma.page.findMany({ where: { path: { not: null } }, select: { path: true } }).catch(() => [])
  ])
  if (!page) notFound()
  // pages not moved into Studio yet are edited in Page Content
  if (!page.draft) redirect(`/admin/page-content-editor?slug=${encodeURIComponent(slug)}`)

  const { doc, dropped } = readDocument(page.draft)
  if (!doc) redirect('/admin/studio')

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
    />
  )
}
