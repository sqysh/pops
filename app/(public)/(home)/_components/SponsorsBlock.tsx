'use client'

import { motion } from 'framer-motion'
import { REVEAL_VIEWPORT, enter } from '@/lib/constants/motion'
import Picture from '@/components/common/Picture'
import { pageCopy } from '@/lib/page-content/copy'
import { pageContent } from '@/lib/constants/page-content/home'

/** Wording in place of the home page's, from Studio. */
export interface SectionText {
  id: string
  eyebrow: string
  heading: string
  subheading?: string
  /** A link beside the heading to the full list, or null for none. */
  all?: { label: string; href: string } | null
  readMore?: string
}

/** The home page's sponsors: two lanes of logos sliding opposite ways, the main sponsors larger than the media ones. */
export const SponsorsBlock = ({ content, sponsors, text }: { content?: unknown; sponsors: any[]; text?: SectionText }) => {
  const { t } = pageCopy(content, pageContent)
  const headingId = text?.id ?? 'sponsors-heading'

  const parseAmount = (amount) => {
    if (!amount || amount === '') return 0
    return parseInt(amount.toString().replace(/[$,]/g, '')) || 0
  }

  const sortedSponsors = sponsors ? [...sponsors].sort((a, b) => parseAmount(b.amount) - parseAmount(a.amount)) : []

  // Two lanes moving opposite ways: the main sponsors on larger tiles, media sponsors on smaller ones.
  // Each lane repeats its logos COPIES times and slides by one copy, so even a wide screen never sees
  // the end of a lane; the speed is set in pixels per second so both lanes feel steady whatever their length.
  const COPIES = 4
  const isMedia = (sponsor) => /media/i.test(sponsor.level ?? '')
  const lanes = [
    {
      key: 'main',
      sponsors: sortedSponsors.filter((s) => !isMedia(s)),
      tile: 'w-36 h-20 430:w-44 430:h-24 p-4',
      width: 176,
      speed: 30,
      reverse: false
    },
    { key: 'media', sponsors: sortedSponsors.filter(isMedia), tile: 'w-28 h-16 p-3', width: 112, speed: 45, reverse: true }
  ].filter((lane) => lane.sponsors.length > 0)
  const shift = `-${100 / COPIES}%`

  return (
    <section aria-labelledby={headingId} className="relative py-20 990:py-32 bg-black overflow-hidden">
      <div
        className="absolute inset-0 bg-no-repeat bg-center bg-cover opacity-5"
        style={{ backgroundImage: `url('/images/bio-bg.webp')`, backgroundAttachment: 'fixed' }}
        aria-hidden="true"
      />
      <div className="absolute inset-0 bg-linear-to-b from-black via-transparent to-black" aria-hidden="true" />

      <div className="relative z-10">
        {/* Header */}
        <motion.div
          initial={{ y: 12 }}
          whileInView={{ y: 0 }}
          viewport={REVEAL_VIEWPORT}
          transition={enter()}
          className="flex flex-col items-center text-center mb-14 px-4"
        >
          {(text?.eyebrow ?? t('sponsors_eyebrow')) && (
            <p className="font-changa text-sm uppercase tracking-[0.3em] text-blaze-text mb-4">{text?.eyebrow ?? t('sponsors_eyebrow')}</p>
          )}
          <div className="flex items-center gap-3 430:gap-4 justify-center mb-4">
            <div className="w-8 430:w-16 h-px bg-blaze shrink-0" aria-hidden="true" />
            <h2 id={headingId} className="font-changa text-3xl 430:text-4xl 990:text-5xl text-white leading-none">
              {text?.heading ?? t('sponsors_heading')}
            </h2>
            <div className="w-8 430:w-16 h-px bg-blaze shrink-0" aria-hidden="true" />
          </div>
          <div className="w-16 h-px bg-blaze mx-auto mt-2 mb-6" aria-hidden="true" />
          {(text?.subheading ?? t('sponsors_subheading')) && (
            <p className="font-lato text-white/80 text-sm 430:text-base max-w-xl leading-relaxed">{text?.subheading ?? t('sponsors_subheading')}</p>
          )}
        </motion.div>

        {/* Ticker */}
        <div className="relative">
          {/* Edge fades */}
          <div
            className="absolute left-0 top-0 bottom-0 w-16 430:w-24 z-10 pointer-events-none"
            style={{ background: 'linear-gradient(to right, black, transparent)' }}
            aria-hidden="true"
          />
          <div
            className="absolute right-0 top-0 bottom-0 w-16 430:w-24 z-10 pointer-events-none"
            style={{ background: 'linear-gradient(to left, black, transparent)' }}
            aria-hidden="true"
          />

          <div className="flex flex-col gap-4 430:gap-5" aria-hidden="true">
            {lanes.map((lane) => (
              <div key={lane.key} className="overflow-hidden">
                <motion.div
                  className="flex gap-4 items-center"
                  animate={{ x: lane.reverse ? [shift, '0%'] : ['0%', shift] }}
                  transition={{
                    duration: (lane.sponsors.length * (lane.width + 16)) / lane.speed,
                    repeat: Infinity,
                    ease: 'linear',
                    repeatType: 'loop'
                  }}
                  style={{ width: 'max-content' }}
                >
                  {Array.from({ length: COPIES }, () => lane.sponsors)
                    .flat()
                    .map((sponsor, i) => (
                      <a
                        href={sponsor.externalLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        tabIndex={-1}
                        key={`${sponsor.id}-${i}`}
                        className={`shrink-0 ${lane.tile} bg-white/95 border border-white/10 flex items-center justify-center`}
                      >
                        <Picture
                          src={sponsor.filePath}
                          alt=""
                          width={lane.width}
                          height={Math.round((lane.width * 9) / 16)}
                          className="w-full h-full object-contain"
                          sizes={`${lane.width}px`}
                        />
                      </a>
                    ))}
                </motion.div>
              </div>
            ))}
          </div>
        </div>

        {/* Screen reader list */}
        <ul
          className="sr-only focus-within:not-sr-only focus-within:flex focus-within:flex-wrap focus-within:justify-center focus-within:gap-x-6 focus-within:gap-y-2 focus-within:mt-6 text-white/80"
          aria-label={t('sponsors_list_label')}
        >
          {sortedSponsors.map((sponsor) => (
            <li key={sponsor.id}>
              {sponsor.externalLink ? (
                <a
                  href={sponsor.externalLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blaze"
                >
                  {sponsor.name}
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              ) : (
                <span>{sponsor.name}</span>
              )}
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

export default SponsorsBlock
