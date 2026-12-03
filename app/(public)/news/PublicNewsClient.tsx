'use client'

import { motion } from 'framer-motion'
import { Calendar, ArrowRight } from 'lucide-react'
import type { News } from '@prisma/client'
import Picture from '@/components/common/Picture'
import { REVEAL_VIEWPORT, enter, stagger } from '@/app/lib/constants/motion'
import Link from 'next/link'
import { LinkBody } from '@/components/common/LinkBody'
import { pageCopy } from '@/app/lib/page-content/copy'
import { pageContent } from '@/app/lib/constants/page-content/news'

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
      <div className="max-w-6xl mx-auto px-4 py-20">
        {/* Back Button */}
        <Link
          href="/"
          className="mb-8 text-sm font-mono tracking-[0.2em] uppercase text-white/60 hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-blaze"
        >
          {t('news_list_back_label')}
        </Link>

        {/* Page Header */}
        <header className="w-full text-center flex flex-col items-center pb-20 border-b border-white/10">
          <p className="font-changa text-sm uppercase tracking-[0.3em] text-blaze-text mb-4">{t('news_list_eyebrow')}</p>
          <div className="flex items-center gap-3 430:gap-4 justify-center mb-4">
            <div className="w-8 430:w-16 h-px bg-blaze shrink-0" aria-hidden="true" />
            <h1 className="text-4xl 430:text-5xl sm:text-6xl font-changa text-white leading-none">{t('news_list_heading')}</h1>
            <div className="w-8 430:w-16 h-px bg-blaze shrink-0" aria-hidden="true" />
          </div>
        </header>

        {/* Grid */}
        <div className="grid grid-cols-1 760:grid-cols-2 990:grid-cols-3 gap-8 pt-12">
          {news.map((article, index) => (
            <motion.article
              key={article.id}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={REVEAL_VIEWPORT}
              transition={enter(stagger(index))}
            >
              <Link
                href={`/news/${article.id}`}
                className="group block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blaze focus-visible:ring-offset-2 focus-visible:ring-offset-black"
              >
                {/* Image */}
                {article.imageUrl && (
                  <div className="relative aspect-video overflow-hidden mb-4 bg-white/5">
                    <Picture
                      src={article.imageUrl}
                      alt={article.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                      width={600}
                      height={400}
                    />
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors duration-300" />
                  </div>
                )}

                {/* Content */}
                <div>
                  <div className="flex items-center gap-2 mb-3">
                    <Calendar className="w-3 h-3 text-blaze-text" aria-hidden="true" />
                    <time className="text-[10px] font-mono tracking-[0.2em] uppercase text-white/60">
                      {new Date(article.createdAt).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric'
                      })}
                    </time>
                  </div>

                  <h2 className="font-changa text-xl 430:text-2xl text-white group-hover:text-blaze-text transition-colors mb-2 leading-tight">
                    {article.title}
                  </h2>

                  {article.excerpt && (
                    <p className="text-white/60 text-sm leading-relaxed mb-4 line-clamp-3">{article.excerpt}</p>
                  )}

                  <div className="flex items-center gap-2 text-blaze-text text-sm font-mono tracking-[0.15em] uppercase group-hover:gap-3 transition-all">
                    <LinkBody
                      iconAfter
                      icon={<ArrowRight className="w-3 h-3" aria-hidden="true" />}
                      spinnerClass="w-3 h-3"
                      label={t('news_list_read_more')}
                    />
                  </div>
                </div>
              </Link>
            </motion.article>
          ))}
        </div>
      </div>
    </main>
  )
}
