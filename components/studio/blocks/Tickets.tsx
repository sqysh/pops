'use client'

import { motion } from 'framer-motion'
import { REVEAL_VIEWPORT, enter } from '@/lib/constants/motion'
import { publicUrlProblem } from '@/lib/page-content/url'
import type { BlockContent } from '@/lib/studio/define'
import type { tickets } from '@/lib/studio/blocks'
import { Ambient } from '../decor/Ambient'
import { GOLD_BAR, GOLD_BUTTON, GOLD_TEXT, NEW_TAB } from '../gala'
import { isExternal, type BlockProps } from '../types'

type Content = BlockContent<typeof tickets>

const STATUS: Record<string, string> = { few: 'Few left', soldout: 'Sold out' }

/** Ticket prices, a line of small print and the buy button. */
export function Tickets({ block }: BlockProps) {
  const c = block.content as Content
  const href = c.button.href
  // a missing or admin-only link hides the button, as the original page did
  const buyable = c.button.label && href && !(isExternal(href) && publicUrlProblem(href))
  const headingId = `${block.id}-heading`

  return (
    <motion.section aria-labelledby={headingId} initial={{ y: 12 }} whileInView={{ y: 0 }} viewport={REVEAL_VIEWPORT} transition={enter()} className="mt-32 relative">
      <div className="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden="true">
        <div className="absolute top-10 left-[8%] w-20 h-20 rounded-full opacity-30 bg-[radial-gradient(circle_at_30%_30%,color-mix(in_srgb,var(--color-gold-light)_40%,transparent),color-mix(in_srgb,var(--color-gold)_30%,transparent))] shadow-[0_0_30px_color-mix(in_srgb,var(--color-gold)_30%,transparent)] [--dx:10px] [--dy:-15px] [--dur:9s] animate-bash-float motion-reduce:animate-none" />
        <div className="absolute bottom-20 right-[10%] w-24 h-24 rounded-full opacity-25 bg-[radial-gradient(circle_at_30%_30%,color-mix(in_srgb,var(--color-gold-deep)_40%,transparent),rgba(255,255,255,0.2))] shadow-[0_0_35px_color-mix(in_srgb,var(--color-gold-deep)_30%,transparent)] [--dx:-15px] [--dy:20px] [--dur:11s] animate-bash-float motion-reduce:animate-none" />
      </div>
      <Ambient kind={block.decor.ambient} />

      <div className="text-center mb-16 relative">
        <motion.div initial={{ y: 12 }} whileInView={{ y: 0 }} viewport={REVEAL_VIEWPORT} transition={enter()}>
          <h2 id={headingId} className={`text-4xl md:text-5xl font-bold mb-6 font-changa ${GOLD_TEXT}`}>
            {c.heading}
          </h2>
          <div aria-hidden="true" className={GOLD_BAR} />
          {c.intro && <p className="max-w-2xl mx-auto mb-10 text-gray-300 leading-relaxed text-base md:text-lg">{c.intro}</p>}

          <ul className="max-w-2xl mx-auto grid gap-6 sm:grid-cols-2 mb-8">
            {c.tiers.map((tier) => (
              <li key={tier.id} className=" border border-gold/40 bg-white/5 px-6 py-8 shadow-[0_0_25px_color-mix(in_srgb,var(--color-gold)_15%,transparent)]">
                <p className="text-gray-300 italic text-lg mb-2">{tier.name}</p>
                <p className={`text-4xl font-bold text-white ${tier.status === 'soldout' ? 'line-through opacity-50' : ''}`}>{tier.price}</p>
                {STATUS[tier.status] && <p className="mt-3 text-sm uppercase tracking-widest text-gold-light">{STATUS[tier.status]}</p>}
                {tier.note && <p className="mt-3 text-sm text-gray-400 leading-relaxed">{tier.note}</p>}
              </li>
            ))}
          </ul>

          {c.fine && <p className="text-gold font-semibold mb-8">{c.fine}</p>}

          {buyable && (
            <a href={href} {...(isExternal(href) ? { target: '_blank', rel: 'noopener noreferrer' } : {})} className={`${GOLD_BUTTON} px-8 py-4`}>
              {c.button.label}
              {isExternal(href) && <span className="sr-only"> {NEW_TAB}</span>}
            </a>
          )}
        </motion.div>
      </div>
    </motion.section>
  )
}
