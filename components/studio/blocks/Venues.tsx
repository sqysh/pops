'use client'

import { VenueCard } from '@/app/(public)/venues/_components/VenueCard'
import { SectionLabel } from '@/app/(public)/_components/SectionLabel'
import { pageCopy } from '@/lib/page-content/copy'
import { pageContent } from '@/lib/constants/page-content/venues'
import type { BlockContent } from '@/lib/studio/define'
import type { venues } from '@/lib/studio/blocks'
import type { BlockProps } from '../types'

type Content = BlockContent<typeof venues>

/** The venues from the admin's Venues page, as the venues page shows them: a large photo, the details, and the seating chart. */
export function Venues({ block, live }: BlockProps) {
  const c = block.content as Content
  const { t } = pageCopy(undefined, pageContent)

  return (
    <div className="min-h-dvh bg-black text-white">
      <div className="max-w-6xl mx-auto px-4 760:px-6 990:px-8 py-12 760:py-20 990:py-32">
        {(c.heading || c.intro) && (
          <div className="mb-10 760:mb-16">
            {c.heading && <SectionLabel className="mb-4">{c.heading}</SectionLabel>}
            {c.intro && <p className="max-w-2xl font-lato text-sm 430:text-base text-white/70 leading-relaxed">{c.intro}</p>}
          </div>
        )}
        <ul role="list" aria-label={c.heading || t('venues_sr_list')} className="flex flex-col gap-10 760:gap-16 990:gap-24">
          {(live?.venues ?? []).map((venue, index) => (
            <VenueCard key={venue.id} venue={venue} index={index} />
          ))}
        </ul>
      </div>
    </div>
  )
}
