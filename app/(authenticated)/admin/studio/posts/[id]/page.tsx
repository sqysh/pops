import { notFound } from 'next/navigation'
import prisma from '@/prisma/client'
import { requireWriterPage } from '@/lib/auth/guards'
import { canUseStudio } from '@/lib/constants/studio-access'
import { richFromParagraphs, richTextSchema } from '@/lib/studio/rich-text'
import { PostEditorClient, type PostDraft } from './PostEditorClient'

type Props = { params: Promise<{ id: string }> }

const today = () => new Date().toISOString().slice(0, 10)

/** Studio's editor for one news post, or a new one at /admin/studio/posts/new. */
export default async function StudioPostPage({ params }: Props) {
  const gate = await requireWriterPage()
  const { id } = await params

  let post: PostDraft
  if (id === 'new') {
    post = {
      title: '',
      excerpt: '',
      content: [],
      image: { src: '', alt: '' },
      externalLink: '',
      isPublished: false,
      date: today()
    }
  } else {
    const row = await prisma.news.findUnique({ where: { id } }).catch(() => null)
    if (!row) notFound()
    // posts written before Studio have plain text, one paragraph a line, as the article page drew them
    const rich = richTextSchema.element.array().safeParse(row.content)
    post = {
      title: row.title,
      excerpt: row.excerpt,
      content: rich.success && rich.data.length ? rich.data : richFromParagraphs(row.body.split('\n')),
      image: { src: row.imageUrl, alt: row.imageAlt },
      externalLink: row.externalLink ?? '',
      isPublished: row.isPublished,
      date: row.createdAt.toISOString().slice(0, 10)
    }
  }

  return <PostEditorClient id={id === 'new' ? null : id} initial={post} canDelete={canUseStudio(gate.role)} />
}
