'use client'

import { motion } from 'framer-motion'
import { REVEAL_VIEWPORT, enter } from '@/lib/constants/motion'
import type { BlockContent } from '@/lib/studio/define'
import type { richText } from '@/lib/studio/blocks'
import { GOLD_BAR, GOLD_TEXT } from '../gala'
import { RichText } from '../RichText'
import type { BlockProps } from '../types'

type Content = BlockContent<typeof richText>

/** Paragraphs with an optional heading and line under it. */
export function TextBlock({ block }: BlockProps) {
  const c = block.content as Content
  const centered = block.variant.align === 'center'
  const lead = block.variant.style === 'lead'
  const headingId = `${block.id}-heading`

  return (
    <motion.section aria-labelledby={c.heading ? headingId : undefined} initial={{ y: 12 }} whileInView={{ y: 0 }} viewport={REVEAL_VIEWPORT} transition={enter()} className="mt-32 relative">
      <div className={`max-w-3xl mb-16 ${centered ? 'mx-auto text-center' : ''}`}>
        {c.heading && (
          <h2 id={headingId} className={`text-4xl md:text-5xl font-bold mb-4 font-changa ${GOLD_TEXT}`}>
            {c.heading}
          </h2>
        )}
        {c.subheading && <p className="text-xl md:text-2xl font-semibold text-white mb-6">{c.subheading}</p>}
        {(c.heading || c.subheading) && <div aria-hidden="true" className={`${GOLD_BAR} ${centered ? '' : 'mx-0'}`} />}
        <div className={`space-y-4 text-gray-300 leading-relaxed text-base md:text-lg ${block.variant.columns === 'two' ? 'md:columns-2 md:gap-12 text-left' : ''}`}>
          <RichText doc={c.body} paragraph={lead ? 'first:text-xl first:text-white' : undefined} />
        </div>
      </div>
    </motion.section>
  )
}
