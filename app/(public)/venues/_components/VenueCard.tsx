'use client'

import { motion } from 'framer-motion'
import Picture from '@/components/common/Picture'
import { REVEAL_VIEWPORT, enter } from '@/app/lib/constants/motion'
import { pageCopy } from '@/app/lib/page-content/copy'
import { pageContent } from '@/app/lib/constants/page-content/venues'
import { VenueDetails } from './VenueDetails'
import { VenueSeatMap } from './VenueSeatMap'

export type SeatMapId = 'riverview' | 'scf-neel' | 'sarasota-opera-house' | 'parrish'

export const VENUE_SEATMAP: Record<string, SeatMapId> = {
  'Riverview Performing Arts Center': 'riverview',
  'Neel Performing Arts Center': 'scf-neel',
  'Sarasota Opera House': 'sarasota-opera-house',
  'Parrish Community Performing Arts Center': 'parrish'
}

// ── Venue card ────────────────────────────────────────────────────────────────
export function VenueCard({ venue, index, content }: { venue: any; index: number; content?: unknown }) {
  const { t } = pageCopy(content, pageContent)
  const seatMapId = VENUE_SEATMAP[venue.name] as SeatMapId | undefined

  return (
    <li>
      <motion.article
        initial={{ y: 12 }}
        whileInView={{ y: 0 }}
        viewport={REVEAL_VIEWPORT}
        transition={enter()}
        aria-labelledby={`venue-heading-${seatMapId}`}
        className="border border-white/10"
      >
        {/* Image hero */}
        <div className="relative overflow-hidden h-48 430:h-64 760:h-96 990:h-125">
          <Picture
            src={venue.imageUrl}
            alt={t('venues_image_alt', { name: venue.name })}
            fill
            sizes="(max-width: 760px) 100vw, (max-width: 990px) 50vw, 33vw"
            className="object-cover"
            priority={index === 0}
          />
          <div className="absolute inset-0 bg-linear-to-t from-black via-black/30 to-transparent" />
          <div className="absolute bottom-0 left-0 right-0 p-4 430:p-6 990:p-10">
            {venue.capacity && (
              <div className="flex items-center gap-2 mb-2 760:mb-3">
                <div className="w-4 h-px bg-blaze" aria-hidden="true" />
                <span className="font-changa text-[10px] uppercase tracking-[0.3em] text-blaze-text">
                  {t('venues_capacity', { capacity: venue.capacity })}
                </span>
              </div>
            )}
            <h2
              id={`venue-heading-${seatMapId}`}
              className="font-changa text-2xl 430:text-3xl 760:text-4xl 990:text-5xl text-white leading-tight"
            >
              {venue.name}
            </h2>
          </div>
        </div>

        {/* Details */}
        <VenueDetails venue={venue} content={content} />

        {/* Seating chart */}
        <div className="p-4 430:p-6 760:p-8 990:p-12 border-t border-white/10">
          <div className="flex items-center gap-3 mb-6 760:mb-8">
            <div className="w-6 h-px bg-blaze" aria-hidden="true" />
            <h3 id={`seatmap-heading-${seatMapId}`} className="font-changa text-sm uppercase tracking-[0.3em] text-blaze-text">
              {t('venues_seating_heading')}
            </h3>
          </div>
          <VenueSeatMap seatMapId={seatMapId} venueId={venue.id} content={content} />
        </div>
      </motion.article>
    </li>
  )
}

// ── Page ──────────────────────────────────────────────────────────────────────
