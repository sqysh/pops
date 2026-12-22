import NewsDetailsClient from '@/app/(public)/news/[id]/NewsDetailsClient'
import prisma from '@/prisma/client'
import { getPage } from '@/lib/actions/page/getPage'
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { pageMetadata, summarize } from '@/lib/config/seo'
import { JsonLd } from '@/lib/layout/JsonLd'
import { newsArticleJsonLd } from '@/lib/config/structured-data'
import { richTextSchema } from '@/lib/studio/rich-text'

type Props = { params: Promise<{ id: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params
  const article = await prisma.news.findUnique({ where: { id } }).catch(() => null)
  if (!article?.isPublished) return {}

  return pageMetadata({
    title: article.title,
    description: summarize(article.excerpt || article.body || article.title),
    path: `/news/${id}`,
    image: article.imageUrl || undefined
  })
}

export default async function NewsDetailsPage({ params }: Props) {
  const { id } = await params
  const [article, page] = await Promise.all([
    prisma.news
      .findUnique({
        where: { id }
      })
      .catch(() => null),
    getPage('news')
  ])

  if (!article || !article.isPublished) notFound()
  const rich = richTextSchema.element.array().safeParse(article.content)

  return (
    <>
      <JsonLd data={newsArticleJsonLd({ ...article, excerpt: summarize(article.excerpt || article.body) })} />
      <NewsDetailsClient article={article} rich={rich.success && rich.data.length ? rich.data : null} content={page?.content} />
    </>
  )
}
