'use client'

import type { News } from '@prisma/client'
import { pageCopy } from '@/lib/page-content/copy'
import { pageContent } from '@/lib/constants/page-content/news'
import { NewsList } from './_components/NewsList'

export default function PublicNewsClient({ news, content }: { news: News[]; content: unknown }) {
  const { t } = pageCopy(content, pageContent)

  if (!news.length) {
    return (
      <main id="main-content" className="min-h-screen bg-black text-white flex items-center justify-center px-4">
        <div className="text-center">
          <p className="text-sm font-mono tracking-[0.2em] uppercase text-white/60">{t('news_list_empty')}</p>
        </div>
      </main>
    )
  }

  return (
    <main id="main-content" className="min-h-screen bg-black text-white">
      <NewsList
        news={news}
        text={{
          back: t('news_list_back_label'),
          backHref: '/',
          eyebrow: t('news_list_eyebrow'),
          heading: t('news_list_heading'),
          readMore: t('news_list_read_more'),
          empty: t('news_list_empty')
        }}
      />
    </main>
  )
}
