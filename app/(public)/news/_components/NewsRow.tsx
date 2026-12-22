'use client'

import { motion } from 'framer-motion'
import Link from 'next/link'
import Picture from '@/components/common/Picture'
import { REVEAL_VIEWPORT, enter, stagger } from '@/lib/constants/motion'
import type { NewsItem } from './NewsList'

const shortDate = (d: Date | string) =>
  new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })

/** One article a row, for the List layout: a small photo, then the date, title and two lines of summary. */
export function NewsRow({ article, index }: { article: NewsItem; index: number }) {
  return (
    <motion.li
      initial={{ y: 12 }}
      whileInView={{ y: 0 }}
      viewport={REVEAL_VIEWPORT}
      transition={enter(stagger(index))}
      className="border-b border-white/10"
    >
      <Link
        href={`/news/${article.id}`}
        className="group grid grid-cols-[6rem_minmax(0,1fr)] 760:grid-cols-[12rem_minmax(0,1fr)] items-start gap-4 760:gap-6 py-6 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blaze focus-visible:ring-offset-2 focus-visible:ring-offset-black"
      >
        <div className="relative aspect-video overflow-hidden bg-white/5">
          {article.imageUrl && (
            <Picture
              src={article.imageUrl}
              alt=""
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
              width={400}
              height={225}
            />
          )}
        </div>
        <div className="min-w-0">
          <time className="block mb-1.5 text-[10px] font-mono tracking-[0.2em] uppercase text-white/60">
            {shortDate(article.createdAt)}
          </time>
          <h2 className="font-changa text-lg 760:text-2xl text-white group-hover:text-blaze-text transition-colors leading-tight">
            {article.title}
          </h2>
          {/* on a wrapper, since hiding the paragraph itself would undo its two-line clamp */}
          {article.excerpt && (
            <div className="mt-2 hidden 430:block">
              <p className="text-white/60 text-sm leading-relaxed line-clamp-2">{article.excerpt}</p>
            </div>
          )}
        </div>
      </Link>
    </motion.li>
  )
}
