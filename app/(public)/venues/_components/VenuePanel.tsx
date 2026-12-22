'use client'

import Picture from '@/components/common/Picture'
import type { LiveVenue } from '@/lib/studio/live'
import { pageCopy } from '@/lib/page-content/copy'
import { pageContent } from '@/lib/constants/page-content/venues'
import { VenueDetails } from './VenueDetails'
import { VenueSeatMap } from './VenueSeatMap'
import { VENUE_SEATMAP, seatTotal } from './venue-maps'

/**
 * One venue in the tabs: its name, then its seat map across the full width,
 * then its photo beside the details. On a phone they stack in that order.
 */
export function VenuePanel({ venue }: { venue: LiveVenue }) {
  const { t } = pageCopy(undefined, pageContent)
  const seatMapId = VENUE_SEATMAP[venue.name]
  // the seat maps match CueBox seat for seat, so they count more reliably than the capacity typed in the admin
  const seats = seatTotal(seatMapId) ?? venue.capacity

  return (
    <div className="flex flex-col gap-8 760:gap-10">
      <div>
        <h2 className="font-changa text-2xl 760:text-4xl text-white leading-tight text-balance">{venue.name}</h2>
        {seats && (
          <p className="mt-2 font-changa text-xs uppercase tracking-[0.25em] text-white/60 tabular-nums">
            {t('venues_capacity', { capacity: Number(seats).toLocaleString('en-US') })}
            {venue.city && <span aria-hidden="true"> · </span>}
            {venue.city}
          </p>
        )}
      </div>

      <VenueSeatMap seatMapId={seatMapId} venueId={venue.id} switchFloors />

      <div className="grid grid-cols-1 gap-6 990:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] 990:gap-8 items-start border-t border-white/10 pt-8 760:pt-10">
        {venue.imageUrl && (
          <div className="relative aspect-[4/3] overflow-hidden border border-white/10">
            <Picture
              src={venue.imageUrl}
              alt={t('venues_image_alt', { name: venue.name })}
              fill
              sizes="(max-width: 990px) 100vw, 33vw"
              className="object-cover"
            />
          </div>
        )}
        <VenueDetails venue={venue} />
      </div>
    </div>
  )
}
