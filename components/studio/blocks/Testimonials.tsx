'use client'

import { TestimonialsBlock } from '@/app/(public)/(home)/_components/TestimonialsBlock'
import type { BlockContent } from '@/lib/studio/define'
import type { testimonials } from '@/lib/studio/blocks'
import type { BlockProps } from '../types'

type Content = BlockContent<typeof testimonials>

/** The quotes typed into the block, in their order, one at a time as on the home page. Nothing shows until one has a quote. */
export function Testimonials({ block }: BlockProps) {
  const c = block.content as Content
  const quotes = c.items
    .filter((q) => q.quote.trim())
    .map(({ id, quote, name, role }) => ({ id, quote, author: name, title: role }))
  return <TestimonialsBlock testimonials={quotes} text={{ id: `${block.id}-heading`, eyebrow: c.eyebrow, heading: c.heading }} />
}
