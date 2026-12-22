import prisma from '@/prisma/client'
import { requireWriterPage } from '@/lib/auth/guards'
import { canUseStudio } from '@/lib/constants/studio-access'
import { PostsClient, type PostRow } from './PostsClient'

/** Studio's Posts screen: the news articles, like WordPress's Posts list. */
export default async function StudioPostsPage() {
  const gate = await requireWriterPage()

  const posts =
    (await prisma.news
      .findMany({
        orderBy: { createdAt: 'desc' },
        select: { id: true, title: true, isPublished: true, createdAt: true, updatedAt: true }
      })
      .catch(() => null)) ?? []

  const rows: PostRow[] = posts.map((p) => ({
    id: p.id,
    title: p.title,
    status: p.isPublished ? 'published' : 'draft',
    date: p.createdAt.toISOString(),
    editedAt: p.updatedAt.toISOString()
  }))

  return <PostsClient posts={rows} studio={canUseStudio(gate.role)} />
}
