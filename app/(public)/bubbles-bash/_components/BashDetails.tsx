'use client'

import { motion } from 'framer-motion'
import { REVEAL_VIEWPORT, enter } from '@/app/lib/constants/motion'
import { pageCopy } from '@/app/lib/page-content/copy'
import { pageContent } from '@/app/lib/constants/page-content/bubbles-bash'
import { BashBubbles } from './BashBubbles'
import { GOLD_TEXT } from './gold'

/** Event name, description, date, time and venue. */
export function BashDetails({ content }: { content: unknown }) {
  const { t, list } = pageCopy(content, pageContent)

  const title = t('bash_title')
  const date = t('bash_date')
  const time = t('bash_time')
  const venueName = t('bash_venue_name')
  const address = t('bash_venue_address')
  const description = list('bash_description')

  return (
    <section id="details" aria-labelledby="gala-details-heading" className="relative py-24 overflow-hidden scroll-mt-20">
      <BashBubbles />

      <div className="relative max-w-4xl mx-auto px-6 text-center">
        {/* Top flourish */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={REVEAL_VIEWPORT}
          transition={enter()}
          className="mb-8"
          aria-hidden="true"
        >
          <div className="w-32 h-0.5 mx-auto mb-4 bg-[linear-gradient(to_right,transparent,#d4af37,transparent)] shadow-[0_0_10px_rgba(212,175,55,0.5)]" />
          <svg className="w-12 h-12 mx-auto drop-shadow-[0_0_8px_rgba(212,175,55,0.6)]" fill="#d4af37" viewBox="0 0 24 24">
            <path d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z" />
          </svg>
        </motion.div>

        {/* Main Title */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={REVEAL_VIEWPORT}
          transition={enter()}
          className="mb-8"
        >
          <h2 id="gala-details-heading" className={`text-5xl md:text-6xl font-bold mb-3 font-changa ${GOLD_TEXT}`}>
            {title}
          </h2>
        </motion.div>

        {/* Event Description */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={REVEAL_VIEWPORT}
          transition={enter(0.05)}
          className="mb-12 space-y-4 text-gray-300 leading-relaxed text-base md:text-lg"
        >
          {description.map((paragraph, i) => (
            <p key={i}>{paragraph}</p>
          ))}
        </motion.div>

        <div
          aria-hidden="true"
          className="w-32 h-0.5 mx-auto mb-8 bg-[linear-gradient(to_right,transparent,#d4af37,transparent)] shadow-[0_0_10px_rgba(212,175,55,0.5)]"
        />

        {/* Date, Time, Location */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={REVEAL_VIEWPORT}
          transition={enter(0.1)}
          className="mb-12"
        >
          <address className="not-italic space-y-2">
            <p className="text-3xl md:text-4xl font-bold text-white mb-2 [text-shadow:0_2px_10px_rgba(255,255,255,0.1)]">
              {date}
            </p>
            <p className="text-2xl md:text-3xl font-semibold mb-4 bg-[linear-gradient(135deg,#d4af37,#f4d03f,#d4af37)] bg-clip-text text-transparent drop-shadow-[0_0_10px_rgba(212,175,55,0.4)]">
              {time}
            </p>
            <p className="text-xl font-bold text-white mb-1 [text-shadow:0_2px_10px_rgba(255,255,255,0.1)]">{venueName}</p>
            <p className="text-gray-400">
              <a
                href={`https://maps.google.com/?q=${encodeURIComponent(address)}`}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={t('bash_sr_map_link', { address })}
                className="hover:text-yellow-400 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yellow-400 focus-visible:ring-offset-2 focus-visible:ring-offset-black underline underline-offset-2"
              >
                {address}
              </a>
            </p>
          </address>
        </motion.div>

        {/* Bottom flourish */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={REVEAL_VIEWPORT}
          transition={enter()}
          className="mt-8"
          aria-hidden="true"
        >
          <svg className="w-12 h-12 mx-auto drop-shadow-[0_0_8px_rgba(212,175,55,0.6)]" fill="#d4af37" viewBox="0 0 24 24">
            <path d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z" />
          </svg>
          <div className="w-32 h-0.5 mx-auto mt-4 bg-[linear-gradient(to_right,transparent,#d4af37,transparent)] shadow-[0_0_10px_rgba(212,175,55,0.5)]" />
        </motion.div>
      </div>
    </section>
  )
}
