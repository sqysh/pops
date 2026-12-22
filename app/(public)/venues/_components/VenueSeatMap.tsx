'use client'

import { useState } from 'react'
import { pageCopy } from '@/lib/page-content/copy'
import { pageContent } from '@/lib/constants/page-content/venues'
import { SeatMap } from './seat-map/SeatMap'
import { VENUE_MAPS, type SeatMapId } from './venue-maps'

function SeatSectionHeading({ id, children }: { id: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-3 760:gap-4 mb-4 760:mb-6">
      <div className="flex-1 h-px bg-white/10" />
      <h4 id={id} className="font-changa text-sm uppercase tracking-[0.3em] text-blaze-text shrink-0">
        {children}
      </h4>
      <div className="flex-1 h-px bg-white/10" />
    </div>
  )
}

// ── Venue seat map ────────────────────────────────────────────────────────────
/**
 * A venue's seating: every floor's map one after another, or, with `switchFloors`,
 * one floor at a time with buttons to change floor.
 */
export function VenueSeatMap({
  seatMapId,
  venueId,
  content,
  switchFloors
}: {
  seatMapId?: SeatMapId
  venueId: string
  content?: unknown
  switchFloors?: boolean
}) {
  const { t } = pageCopy(content, pageContent)
  const maps = seatMapId ? VENUE_MAPS[seatMapId] : undefined
  const [floor, setFloor] = useState(0)
  if (!maps) return null

  if (switchFloors) {
    const { key, heading, map } = maps[Math.min(floor, maps.length - 1)]
    const id = `${venueId}-${key}`
    return (
      <div className="flex flex-col gap-4">
        {maps.length > 1 && (
          <div role="group" aria-label={t('venues_floor_label')} className="flex flex-wrap gap-2">
            {maps.map((m, i) => (
              <button
                key={m.key}
                type="button"
                aria-pressed={i === floor}
                onClick={() => setFloor(i)}
                className={`font-changa text-xs uppercase tracking-[0.15em] px-4 py-2.5 border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white ${
                  i === floor
                    ? 'border-blaze bg-blaze/15 text-white'
                    : 'border-white/15 text-white/60 hover:text-white hover:border-white/40'
                }`}
              >
                {t(m.heading)}
              </button>
            ))}
          </div>
        )}
        {/* the floor's name labels the map (under the venue's name, so one level below it); with several floors the buttons above already show it */}
        <h3 id={id} className={maps.length > 1 ? 'sr-only' : 'font-changa text-xs uppercase tracking-[0.25em] text-blaze-text'}>
          {t(heading)}
        </h3>
        <SeatMap key={key} map={map} labelledBy={id} content={content} />
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-8 760:gap-10">
      {maps.map(({ key, heading, map }) => {
        const id = `${venueId}-${key}`
        return (
          <div key={key} role="group" aria-labelledby={id}>
            <SeatSectionHeading id={id}>{t(heading)}</SeatSectionHeading>
            <SeatMap map={map} labelledBy={id} content={content} />
          </div>
        )
      })}
    </div>
  )
}
