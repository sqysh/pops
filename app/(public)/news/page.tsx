import PublicNewsClient from '@/app/(public)/news/PublicNewsClient'
import prisma from '@/prisma/client'
import { getPage } from '@/lib/actions/page/getPage'
import { getStudioDocument } from '@/lib/actions/page/getStudioDocument'
import { getLiveData } from '@/lib/actions/page/getLiveData'
import { StudioPage } from '@/components/studio/StudioPage'
import { pageMetadata } from '@/lib/config/seo'

export const metadata = pageMetadata({
  title: 'News',
  description: 'The latest news and announcements from The Pops Orchestra of Bradenton and Sarasota.',
  path: '/news'
})

export default async function NewsPage() {
  const studio = await getStudioDocument('news')
  if (studio) return <StudioPage doc={studio.doc} slug="news" preview={studio.preview} live={await getLiveData(studio.doc)} />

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
