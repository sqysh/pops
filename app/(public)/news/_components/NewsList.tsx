'use client'

import Link from 'next/link'
import type { News } from '@prisma/client'
import { NewsCard } from './NewsCard'
import { NewsLead } from './NewsLead'
import { NewsRow } from './NewsRow'

export interface NewsListText {
  back: string
  backHref: string
  eyebrow: string
  heading: string
  readMore: string
  /** Shown in place of the grid when there are no articles. */
  empty: string
}

export type NewsItem = Pick<News, 'id' | 'title' | 'excerpt' | 'imageUrl'> & { createdAt: Date | string }

interface Props {
  news: NewsItem[]
  text: NewsListText
  /** Cards in a grid; one article a row; or the newest large above a grid of the rest. */
  layout?: 'grid' | 'list' | 'magazine'
}

/** The news page's list: a back link, the heading between red rules, and the published articles in the chosen layout. */
export function NewsList({ news, text, layout = 'grid' }: Props) {
  return (
    <div className="max-w-6xl mx-auto px-4 py-20">
      {/* Back Button */}
      {text.back && (
        <Link
          href={text.backHref}
          className="mb-8 text-sm font-mono tracking-[0.2em] uppercase text-white/60 hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-blaze"
        >
          {text.back}
        </Link>
      )}

      {/* Page Header */}
      <header className="w-full text-center flex flex-col items-center pb-20 border-b border-white/10">
        {text.eyebrow && <p className="font-changa text-sm uppercase tracking-[0.3em] text-blaze-text mb-4">{text.eyebrow}</p>}
        <div className="flex items-center gap-3 430:gap-4 justify-center mb-4">
          <div className="w-8 430:w-16 h-px bg-blaze shrink-0" aria-hidden="true" />
          <h1 className="text-4xl 430:text-5xl sm:text-6xl font-changa text-white leading-none">{text.heading}</h1>
          <div className="w-8 430:w-16 h-px bg-blaze shrink-0" aria-hidden="true" />
        </div>
      </header>

      {/* Grid, or a line saying there's nothing yet */}
      {news.length === 0 ? (
        <p className="pt-12 text-center text-sm font-mono tracking-[0.2em] uppercase text-white/60">{text.empty}</p>
      ) : (
        <div className="pt-12">
          {layout === 'list' ? (
            <ul role="list" className="flex flex-col">
              {news.map((article, index) => (
                <NewsRow key={article.id} article={article} index={index} />
              ))}
            </ul>
          ) : (
            <>
              {/* the magazine's newest article runs large above the rest */}
              {layout === 'magazine' && <NewsLead article={news[0]} readMore={text.readMore} />}
              <div className="grid grid-cols-1 760:grid-cols-2 990:grid-cols-3 gap-8">
                {(layout === 'magazine' ? news.slice(1) : news).map((article, index) => (
                  <NewsCard key={article.id} article={article} index={index} readMore={text.readMore} />
                ))}
              </div>
            </>
          )}
        </div>
      )}
    </div>
  )
}
