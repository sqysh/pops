'use client'

import { NewsList } from '@/app/(public)/news/_components/NewsList'
import { NewsBlock } from '@/app/(public)/(home)/_components/NewsBlock'
import type { BlockContent } from '@/lib/studio/define'
import type { news } from '@/lib/studio/blocks'
import type { BlockProps } from '../types'

type Content = BlockContent<typeof news>

/** Published articles from Studio's Posts. The grid is the news page itself: its heading, then every article (or a few) as cards. */
export function News({ block, live }: BlockProps) {
  const c = block.content as Content
  const all = live?.news ?? []
  const shown = c.count === 'all' ? all : all.slice(0, Number(c.count) || 3)

  // the home page's: the newest article large, the next two beside it
  if (block.variant.layout === 'featured')
    return (
      <NewsBlock
        news={shown}
        text={{ id: `${block.id}-heading`, eyebrow: c.eyebrow, heading: c.heading, all: c.all.label && c.all.href ? c.all : null, readMore: c.readMore }}
      />
    )

  return (
    <div className="min-h-screen bg-black text-white">
      <NewsList
        news={shown}
        layout={block.variant.layout === 'list' || block.variant.layout === 'magazine' ? block.variant.layout : 'grid'}
        text={{
          back: c.back.label && c.back.href ? c.back.label : '',
          backHref: c.back.href || '/',
          eyebrow: c.eyebrow,
          heading: c.heading,
          readMore: c.readMore || 'Read more',
          empty: c.empty || 'No news yet. Check back soon.'
        }}
      />
    </div>
  )
}
