'use client'

import CompactPageHero from '@/app/(public)/_components/CompactPageHero'
import { pageCopy } from '@/app/lib/page-content/copy'
import { pageContent } from '@/app/lib/constants/page-content/venues'

import { VenueCard } from './_components/VenueCard'

export function VenuesClient({ venues, content }: { venues: any[]; content?: unknown }) {
  const { t } = pageCopy(content, pageContent)

  return (
    <main id="main-content">
      <CompactPageHero
        homeLabel={t('venues_hero_home_crumb')}
        breadcrumbLabel={t('venues_sr_breadcrumb')}
        breadcrumb={t('venues_hero_breadcrumb')}
        eyebrow={t('venues_hero_eyebrow')}
        heading={t('venues_hero_heading')}
        description={t('venues_hero_description')}
      />
      <div className="min-h-dvh bg-black text-white">
        <div className="max-w-6xl mx-auto px-4 760:px-6 990:px-8 py-12 760:py-20 990:py-32">
          <ul role="list" aria-label={t('venues_sr_list')} className="flex flex-col gap-10 760:gap-16 990:gap-24">
            {venues.map((venue, index) => (
              <VenueCard key={index} venue={venue} index={index} content={content} />
            ))}
          </ul>
        </div>
      </div>
    </main>
  )
}
