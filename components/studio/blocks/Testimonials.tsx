'use client'

import { TestimonialsBlock } from '@/app/(public)/(home)/_components/TestimonialsBlock'
import type { BlockContent } from '@/lib/studio/define'
import type { testimonials } from '@/lib/studio/blocks'
import type { BlockProps } from '../types'

type Content = BlockContent<typeof testimonials>

/** Published testimonials from the admin, in their set order, one at a time as on the home page. Nothing shows while there are none. */
export function Testimonials({ block, live }: BlockProps) {
  const c = block.content as Content
  const all = live?.testimonials ?? []
  const shown = c.count === 'all' ? all : all.slice(0, Number(c.count) || all.length)
  return <TestimonialsBlock testimonials={shown} text={{ id: `${block.id}-heading`, eyebrow: c.eyebrow, heading: c.heading }} />
}
