'use client'

import { motion } from 'framer-motion'
import { REVEAL_VIEWPORT, enter } from '@/lib/constants/motion'
import type { BlockContent } from '@/lib/studio/define'
import type { eventDetails } from '@/lib/studio/blocks'
import { longDate, timeRange } from '@/lib/studio/format'
import { mapsHref } from '@/lib/studio/links'
import { Ambient } from '../decor/Ambient'
import { GOLD_RULE, GOLD_TEXT } from '../gala'
import { RichText } from '../RichText'
import type { BlockProps } from '../types'

type Content = BlockContent<typeof eventDetails>

const STAR = 'M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z'
const DIAMOND = 'M12 3L21 12L12 21L3 12Z'

/** The gold rule and ornament above or below the invitation (the block's Flourish touch). */
function Flourish({ kind, rule }: { kind: string; rule: 'before' | 'after' }) {
  const glyph = (
    <svg className="w-12 h-12 mx-auto drop-shadow-[0_0_8px_color-mix(in_srgb,var(--color-gold)_60%,transparent)]" fill="var(--color-gold)" viewBox="0 0 24 24">
      <path d={kind === 'star' ? STAR : DIAMOND} />
    </svg>
  )
  return (
    <motion.div initial={{ scale: 0.9 }} whileInView={{ scale: 1 }} viewport={REVEAL_VIEWPORT} transition={enter()} className={rule === 'before' ? 'mb-8' : 'mt-8'} aria-hidden="true">
      {rule === 'before' && <div className={`${GOLD_RULE} mb-4`} />}
      {glyph}
      {rule === 'after' && <div className={`${GOLD_RULE} mt-4`} />}
    </motion.div>
  )
}

/** The event's name, description, date, time and venue, set like an invitation. */
export function EventDetails({ block }: BlockProps) {
  const c = block.content as Content
  const date = longDate(c.date)
  const time = timeRange(c.start, c.end)
  const flourish = block.decor.flourish
  const showLinks = block.variant.links !== 'hide'
  const headingId = `${block.id}-heading`

  return (
    <section aria-labelledby={headingId} className="relative py-24 overflow-hidden">
      <Ambient kind={block.decor.ambient} />

      <div className="relative max-w-4xl mx-auto px-6 text-center">
        {flourish && flourish.place !== 'bottom' && <Flourish kind={flourish.kind} rule="before" />}

        <motion.div initial={{ y: 12 }} whileInView={{ y: 0 }} viewport={REVEAL_VIEWPORT} transition={enter()} className="mb-8">
          {c.eyebrow && <p className="mb-3 text-sm uppercase tracking-[0.3em] text-gold">{c.eyebrow}</p>}
          <h2 id={headingId} className={`text-5xl md:text-6xl font-bold mb-3 font-changa ${GOLD_TEXT}`}>
            {c.heading}
          </h2>
        </motion.div>

        <motion.div
          initial={{ y: 12 }}
          whileInView={{ y: 0 }}
          viewport={REVEAL_VIEWPORT}
          transition={enter(0.05)}
          className="mb-12 space-y-4 text-gray-300 leading-relaxed text-base md:text-lg"
        >
          <RichText doc={c.body} />
        </motion.div>

        <div aria-hidden="true" className={`${GOLD_RULE} mb-8`} />

        <motion.div initial={{ y: 12 }} whileInView={{ y: 0 }} viewport={REVEAL_VIEWPORT} transition={enter(0.1)} className="mb-12">
          <address className="not-italic space-y-2">
            {date && <p className="text-3xl md:text-4xl font-bold text-white mb-2 [text-shadow:0_2px_10px_rgba(255,255,255,0.1)]">{date}</p>}
            {time && (
              <p className="text-2xl md:text-3xl font-semibold mb-4 bg-[linear-gradient(135deg,var(--color-gold),var(--color-gold-light),var(--color-gold))] bg-clip-text text-transparent drop-shadow-[0_0_10px_color-mix(in_srgb,var(--color-gold)_40%,transparent)]">
                {time}
              </p>
            )}
            {c.venue && <p className="text-xl font-bold text-white mb-1 [text-shadow:0_2px_10px_rgba(255,255,255,0.1)]">{c.venue}</p>}
            {c.address && (
              <p className="text-gray-400">
                <a
                  href={mapsHref(c.address)}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${c.address} — open in Google Maps (opens in new tab)`}
                  className="hover:text-gold-light transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-light focus-visible:ring-offset-2 focus-visible:ring-offset-black underline underline-offset-2"
                >
                  {c.address}
                </a>
              </p>
            )}
            {c.note && <p className="pt-2 text-sm uppercase tracking-[0.2em] text-gray-300">{c.note}</p>}
          </address>
          {showLinks && c.address && (
            <p className="mt-6">
              <a href={mapsHref(c.address)} target="_blank" rel="noopener noreferrer" className="text-gold-light underline underline-offset-4">
                Get directions<span className="sr-only"> (opens in new tab)</span>
              </a>
            </p>
          )}
        </motion.div>

        {flourish && flourish.place !== 'top' && <Flourish kind={flourish.kind} rule="after" />}
      </div>
    </section>
  )
}
