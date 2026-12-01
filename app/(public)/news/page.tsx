import PublicNewsClient from '@/app/(public)/news/PublicNewsClient'
import prisma from '@/prisma/client'
import { getPage } from '@/app/lib/actions/page/getPage'
import { pageMetadata } from '@/app/lib/config/seo'

export const metadata = pageMetadata({
  title: 'News',
  description: 'The latest news and announcements from The Pops Orchestra of Bradenton and Sarasota.',
  path: '/news'
})

export default async function NewsPage() {
  const [news, page] = await Promise.all([
    prisma.news
      .findMany({
        where: { isPublished: true },
        orderBy: { createdAt: 'desc' }
      })
      .catch(() => []),
    getPage('news')
  ])
  return <PublicNewsClient news={news} content={page?.content} />
}
