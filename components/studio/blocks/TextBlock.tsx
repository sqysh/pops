'use client'

import { motion } from 'framer-motion'
import { REVEAL_VIEWPORT, enter } from '@/lib/constants/motion'
import type { BlockContent } from '@/lib/studio/define'
import type { richText } from '@/lib/studio/blocks'
import { GOLD_BAR, GOLD_TEXT } from '../gala'
import { RichText } from '../RichText'
import type { BlockProps } from '../types'

type Content = BlockContent<typeof richText>

const BODY = 'font-lato text-white/70 text-base 760:text-lg leading-relaxed'
// bulleted lists read like the paragraphs around them, with the site's red bullets
const LIST = `${BODY} list-disc pl-6 space-y-1 marker:text-blaze`

/** Paragraphs with an optional heading and line under it, in the page theme's own style and column. */
export function TextBlock({ block, doc }: BlockProps) {
  const c = block.content as Content
  const centered = block.variant.align === 'center'
  const lead = block.variant.style === 'lead'
  const headingId = `${block.id}-heading`
  const twoColumns = block.variant.columns === 'two' ? '760:columns-2 760:gap-12 text-left' : ''

  // the site's regular pages: its own centered column, a white heading with the red rule (as on About)
  if (doc.theme !== 'gala')
    return (
      <motion.section
        aria-labelledby={c.heading ? headingId : undefined}
        initial={{ y: 12 }}
        whileInView={{ y: 0 }}
        viewport={REVEAL_VIEWPORT}
        transition={enter()}
        className="relative max-w-5xl mx-auto px-4 760:px-6 py-16 760:py-24"
      >
        <div className={`max-w-3xl ${centered ? 'mx-auto text-center' : ''}`}>
          {c.heading && (
            <h2 id={headingId} className="font-changa text-2xl 430:text-3xl text-white leading-tight mb-4">
              {c.heading}
            </h2>
          )}
          {c.subheading && <p className="font-lato text-lg 760:text-xl text-white/80 mb-4">{c.subheading}</p>}
          {(c.heading || c.subheading) && (
            <div aria-hidden="true" className={`w-8 h-px bg-blaze mb-6 ${centered ? 'mx-auto' : ''}`} />
          )}
          <div className={`space-y-4 ${twoColumns}`}>
            <RichText doc={c.body} paragraph={`${BODY} ${lead ? 'first:text-white first:text-lg 760:first:text-xl' : ''}`} list={LIST} />
          </div>
        </div>
      </motion.section>
    )

  // Bubbles Bash and other gala pages, inside the page's column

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
