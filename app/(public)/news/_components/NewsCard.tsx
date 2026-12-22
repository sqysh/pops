'use client'

import { motion } from 'framer-motion'
import { Calendar, ArrowRight } from 'lucide-react'
import Link from 'next/link'
import Picture from '@/components/common/Picture'
import { LinkBody } from '@/components/common/LinkBody'
import { REVEAL_VIEWPORT, enter, stagger } from '@/lib/constants/motion'
import type { NewsItem } from './NewsList'

/** One article as a card: photo, date, title, summary and a read-more line. */
export function NewsCard({ article, index, readMore }: { article: NewsItem; index: number; readMore: string }) {
  return (
    <motion.article initial={{ y: 12 }} whileInView={{ y: 0 }} viewport={REVEAL_VIEWPORT} transition={enter(stagger(index))}>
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

          {article.excerpt && <p className="text-white/60 text-sm leading-relaxed mb-4 line-clamp-3">{article.excerpt}</p>}

          <div className="flex items-center gap-2 text-blaze-text text-sm font-mono tracking-[0.15em] uppercase group-hover:gap-3 transition-all">
            <LinkBody
              iconAfter
              icon={<ArrowRight className="w-3 h-3" aria-hidden="true" />}
              spinnerClass="w-3 h-3"
              label={readMore}
            />
          </div>
        </div>
      </Link>
    </motion.article>
  )
}
