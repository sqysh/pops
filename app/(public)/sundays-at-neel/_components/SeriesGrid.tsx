'use client'

import { motion } from 'framer-motion'
import { Calendar, ExternalLink, MapPin } from 'lucide-react'
import Picture from '@/components/common/Picture'
import { REVEAL_VIEWPORT, enter, stagger } from '@/lib/constants/motion'
import { CueBoxEvent, CueBoxEventInstance } from '@/types/cuebox.types'
import { formatDateLong, formatTime } from '@/lib/utils/date.utils'
import { pageCopy } from '@/lib/page-content/copy'
import { pageContent } from '@/lib/constants/page-content/sundays-at-neel'

export const SERIES_BUTTON =
  'inline-flex items-center gap-2.5 w-fit mt-auto px-6 py-3 bg-blaze hover:bg-blazehover text-white font-changa text-sm uppercase tracking-widest transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-black'

interface Props {
  /** One card per concert, with the performance it shows. */
  cards: { concert: CueBoxEvent; inst: CueBoxEventInstance }[]
  /** The Sundays@Neel page's wording; Studio's Concerts block leaves it out and passes its own button and empty line. */
  content?: unknown
  button?: string
  empty?: string
}

/** The Sundays@Neel concerts: square artwork, the date and venue, a few lines about the show, and its ticket button. */
export function SeriesGrid({ cards, content, button, empty }: Props) {
  const { t } = pageCopy(content, pageContent)

  if (cards.length === 0)
    return (
      <p className="font-lato text-base text-white/60 leading-relaxed max-w-lg whitespace-pre-line">
        {empty ?? t('sundays_empty_message')}
      </p>
    )

  return (
    <ul
      role="list"
      className="grid grid-cols-1 760:grid-cols-2 990:grid-cols-3 gap-8 990:gap-10 760:grid-rows-[auto_auto_auto_1fr]"
    >
      {cards.map(({ concert, inst }, i) => (
        <motion.li
          key={concert.id}
          initial={{ y: 12 }}
          whileInView={{ y: 0 }}
          viewport={REVEAL_VIEWPORT}
          transition={enter(stagger(i))}
          className="flex flex-col gap-4 760:grid 760:grid-rows-subgrid 760:row-span-4"
        >
          {/* square box, contain: CueBox artwork is square and carries
              the title and series lockup at the very top and bottom */}
          <div className="relative aspect-square overflow-hidden bg-white/5">
            {concert.publicImageUrl && (
              <Picture
                src={concert.publicImageUrl}
                alt={concert.name}
                fill
                priority={i === 0}
                className="object-contain object-center"
                sizes="(max-width: 760px) 100vw, (max-width: 990px) 50vw, 33vw"
              />
            )}
          </div>

          <h3 className="font-changa font-black text-2xl 990:text-3xl text-white leading-tight self-start">{concert.name}</h3>

          <div className="flex flex-col gap-2 self-start">
            <div className="flex items-start gap-2.5">
              <Calendar className="w-3.5 h-3.5 text-blaze shrink-0 mt-1" aria-hidden="true" />
              <span className="font-lato text-sm text-white/80 leading-relaxed">
                {formatDateLong(inst.startsAt)}
                <span className="text-white/50"> · {formatTime(inst.startsAt)}</span>
              </span>
            </div>
            {inst.venue?.name && (
              <div className="flex items-start gap-2.5">
                <MapPin className="w-3.5 h-3.5 text-blaze shrink-0 mt-1" aria-hidden="true" />
                <span className="font-lato text-sm text-white/50">{inst.venue.name}</span>
              </div>
            )}
          </div>

          {/* always rendered so every card keeps the same four rows and
              the grid can align them across the row */}
          <div className="flex flex-col justify-between gap-6">
            {concert.descriptionPlaintext && (
              <p className="font-lato text-sm text-white/60 leading-relaxed line-clamp-4">{concert.descriptionPlaintext}</p>
            )}
            {inst.status === 'ON_SALE' && inst.publicTicketsUrl && (
              <a
                href={inst.publicTicketsUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={t('sundays_sr_buy_tickets', { name: concert.name, date: formatDateLong(inst.startsAt) })}
                className={SERIES_BUTTON}
              >
                {button ?? t('sundays_tickets_button')}
                <ExternalLink className="w-4 h-4 shrink-0" aria-hidden="true" />
              </a>
            )}
          </div>
        </motion.li>
      ))}
    </ul>
  )
}

/** The small red heading over each part of the page, after a short red rule. */
export function SeriesHeading({
  id,
  children,
  className = 'mb-10 760:mb-12'
}: {
  id: string
  children: string
  className?: string
}) {
  return (
    <div className={`flex items-center gap-3 ${className}`}>
      <div className="w-6 h-px bg-blaze shrink-0" aria-hidden="true" />
      <h2 id={id} className="font-changa text-sm uppercase tracking-[0.3em] text-blaze-text">
        {children}
      </h2>
    </div>
  )
}
