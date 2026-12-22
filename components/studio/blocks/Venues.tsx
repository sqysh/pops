'use client'

import { VenueCard } from '@/app/(public)/venues/_components/VenueCard'
import { VenueTabs } from '@/app/(public)/venues/_components/VenueTabs'
import type { SeatMapId, Venue } from '@/app/(public)/venues/_components/venue-maps'
import { SectionLabel } from '@/app/(public)/_components/SectionLabel'
import { pageCopy } from '@/lib/page-content/copy'
import { pageContent } from '@/lib/constants/page-content/venues'
import type { BlockContent } from '@/lib/studio/define'
import type { venues } from '@/lib/studio/blocks'
import type { BlockProps } from '../types'

type Content = BlockContent<typeof venues>

/**
 * The venues typed into the block, in order, once each has a name. Venue tabs show one venue at a time,
 * its photo and details beside its seat map; one after another stacks every
 * venue with a large photo above its details and maps.
 */
export function Venues({ block }: BlockProps) {
  const c = block.content as Content
  const { t } = pageCopy(undefined, pageContent)
  const venues: Venue[] = c.items
    .filter((v) => v.name.trim())
    .map(({ seatMap, ...v }) => ({ ...v, seatMap: seatMap === 'none' ? undefined : (seatMap as SeatMapId) }))

  return (
    <div className="min-h-dvh bg-black text-white">
      <div className="max-w-6xl mx-auto px-4 760:px-6 990:px-8 py-12 760:py-16 990:py-20">
        {(c.heading || c.intro) && (
          <div className="mb-10 760:mb-16">
            {c.heading && <SectionLabel className="mb-4">{c.heading}</SectionLabel>}
            {c.intro && <p className="max-w-2xl font-lato text-sm 430:text-base text-white/70 leading-relaxed">{c.intro}</p>}
          </div>
        )}
        {block.variant.layout === 'rows' ? (
          <ul role="list" aria-label={c.heading || t('venues_sr_list')} className="flex flex-col gap-10 760:gap-16 990:gap-24">
            {venues.map((venue, index) => (
              <VenueCard key={venue.id} venue={venue} index={index} />
            ))}
          </ul>
        ) : (
          <VenueTabs venues={venues} label={c.heading || t('venues_sr_list')} />
        )}
      </div>
    </div>
  )
}
