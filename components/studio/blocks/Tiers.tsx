'use client'

import { motion } from 'framer-motion'
import { REVEAL_VIEWPORT, enter } from '@/lib/constants/motion'
import { publicUrlProblem } from '@/lib/page-content/url'
import type { BlockContent } from '@/lib/studio/define'
import type { tiers } from '@/lib/studio/blocks'
import { NEW_TAB } from '../gala'
import { levelStatus } from '@/lib/studio/sponsors'
import { RichText } from '../RichText'
import { isExternal, type BlockProps } from '../types'
import { TierCards } from './TierCards'

type Content = BlockContent<typeof tiers>

const CARD = 'relative flex flex-col border border-gold/40 bg-white/5 px-6 py-8 text-center shadow-[0_0_25px_color-mix(in_srgb,var(--color-gold)_15%,transparent)]'

/** With a link the whole box is clickable: the name's link stretches over it, so a screen reader hears just the name. */
const CLICKABLE_CARD =
  'transition-colors hover:border-gold hover:bg-white/10 focus-within:border-gold focus-within:ring-2 focus-within:ring-gold-light focus-within:ring-offset-2 focus-within:ring-offset-black'

/** Sponsorship or underwriting levels. A box links to the sponsorship page until its level is full. */
export function Tiers({ block, doc }: BlockProps) {
  // the regular pages' style, a panel of cards
  if (block.variant.style === 'cards') return <TierCards block={block} doc={doc} />
  const c = block.content as Content
  const detailed = block.variant.style === 'detailed'
  // a missing or admin-only link leaves the boxes unclickable, as the original page did
  const url = c.href && !(isExternal(c.href) && publicUrlProblem(c.href)) ? c.href : ''
  const headingId = `${block.id}-heading`

  const name = (level: Content['levels'][number], open: boolean) =>
    open ? (
      <a href={url} {...(isExternal(url) ? { target: '_blank', rel: 'noopener noreferrer' } : {})} className="after:absolute after:inset-0 focus-visible:outline-none">
        {level.name}
        {isExternal(url) && <span className="sr-only"> {NEW_TAB}</span>}
      </a>
    ) : (
      level.name
    )

  return (
    <motion.section aria-labelledby={c.heading ? headingId : undefined} initial={{ y: 12 }} whileInView={{ y: 0 }} viewport={REVEAL_VIEWPORT} transition={enter()} className="relative">
      {detailed ? (
        <>
          {c.eyebrow && <p className="text-center text-sm uppercase tracking-[0.3em] text-gold mb-3">{c.eyebrow}</p>}
          {c.heading && (
            <h3 id={headingId} className="text-center font-changa text-3xl md:text-4xl font-bold text-gold mb-8">
              {c.heading}
            </h3>
          )}
          {c.intro.length > 0 && (
            <div className="max-w-3xl mx-auto text-center mb-8 space-y-4 text-gray-300 leading-relaxed text-base md:text-lg">
              <RichText doc={c.intro} />
            </div>
          )}
        </>
      ) : (
        <div className="max-w-3xl mx-auto text-center mb-8">
          {c.eyebrow && <p className="text-sm uppercase tracking-[0.3em] text-gold mb-3">{c.eyebrow}</p>}
          {c.heading && (
            <h3 id={headingId} className="font-changa text-3xl md:text-4xl font-bold text-gold mb-4">
              {c.heading}
            </h3>
          )}
          <div className="space-y-4 text-gray-300 leading-relaxed text-base md:text-lg">
            <RichText doc={c.intro} />
          </div>
        </div>
      )}

      <ul className={detailed ? 'grid gap-6 lg:grid-cols-3 mb-20' : 'grid gap-6 sm:grid-cols-2 lg:grid-cols-4'}>
        {c.levels.map((level) => {
          const { credit, soldOut, availability } = levelStatus(level, c.creditPrefix)
          const open = !!url && !soldOut
          return (
            <li key={level.id} className={`${CARD} ${open ? CLICKABLE_CARD : ''}`}>
              <h4 className={`font-changa ${detailed ? 'text-2xl' : 'text-xl'} font-bold text-white`}>{name(level, open)}</h4>
              <p className={`mt-2 ${detailed ? 'text-4xl' : 'text-3xl'} font-bold text-gold-light`}>{level.price}</p>
              {availability && <p className="mt-3 text-sm uppercase tracking-widest text-gray-300">{availability}</p>}
              {credit && <p className="mt-4 self-center border border-gold/60 bg-gold/10 px-4 py-1.5 text-sm font-semibold text-gold-light">{credit}</p>}
              {level.description && <p className="mt-5 text-gray-300 leading-relaxed">{level.description}</p>}
              {detailed && level.benefits.some((b) => b.trim()) && (
                <ul className="mt-6 space-y-2 text-left text-gray-200">
                  {level.benefits
                    .filter((b) => b.trim())
                    .map((benefit, i) =>
                      benefit.trim().endsWith(':') ? (
                        <li key={i} className="pt-2 text-xs uppercase tracking-widest text-gold-light">
                          {benefit.trim().slice(0, -1)}
                        </li>
                      ) : (
                        <li key={i} className="flex gap-3">
                          <span aria-hidden="true" className="text-gold">
                            ✦
                          </span>
                          {benefit}
                        </li>
                      )
                    )}
                </ul>
              )}
              {open && c.cardButton && (
                <span aria-hidden="true" className="mt-auto pt-6 font-changa text-sm uppercase tracking-widest text-gold-light">
                  {c.cardButton} →
                </span>
              )}
            </li>
          )
        })}
      </ul>
    </motion.section>
  )
}
