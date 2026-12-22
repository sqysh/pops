'use client'

import { motion } from 'framer-motion'
import { ArrowRight } from 'lucide-react'
import Link from 'next/link'
import Picture from '@/components/common/Picture'
import { LinkBody } from '@/components/common/LinkBody'
import { REVEAL_VIEWPORT, enter } from '@/lib/constants/motion'
import type { NewsItem } from './NewsList'

/** The Magazine layout's newest article, across the top: a large photo beside its date, title and summary. */
export function NewsLead({ article, readMore }: { article: NewsItem; readMore: string }) {
  return (
    <motion.article
      initial={{ y: 12 }}
      whileInView={{ y: 0 }}
      viewport={REVEAL_VIEWPORT}
      transition={enter()}
      className="mb-12 pb-12 border-b border-white/10"
    >
      <Link
        href={`/news/${article.id}`}
        className={`group grid grid-cols-1 ${article.imageUrl ? '990:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]' : 'max-w-3xl'} items-center gap-6 990:gap-10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blaze focus-visible:ring-offset-2 focus-visible:ring-offset-black`}
      >
        {/* without a photo the words take the whole width */}
        {article.imageUrl && (
          <div className="relative aspect-video overflow-hidden bg-white/5">
            <Picture
              src={article.imageUrl}
              alt=""
              priority
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
              width={1000}
              height={563}
            />
          </div>
        )}
        <div>
          <p className="mb-3 text-[10px] font-mono tracking-[0.2em] uppercase text-blaze-text">
            Latest ·{' '}
            <time className="text-white/60">
              {new Date(article.createdAt).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
            </time>
          </p>
          <h2 className="font-changa text-2xl 430:text-3xl 990:text-4xl text-white group-hover:text-blaze-text transition-colors leading-tight mb-4">
            {article.title}
          </h2>
          {article.excerpt && <p className="text-white/70 text-base leading-relaxed mb-6 line-clamp-4">{article.excerpt}</p>}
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
